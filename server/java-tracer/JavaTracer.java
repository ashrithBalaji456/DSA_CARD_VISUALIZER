import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;
import com.sun.source.tree.*;
import com.sun.source.util.JavacTask;
import com.sun.source.util.TreeScanner;

import javax.tools.*;
import java.io.*;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;

/**
 * Pure-JDK Java Compiler + JDI Debugger Trace Engine.
 * Supports Java 8, 11, 17, 21, and 22 with AST version auto-detection,
 * compile error diagnostics, runtime exception capture, call/recursion tree
 * events, full heap object graph serialization, and logical memory metrics.
 */
public class JavaTracer {

    private static final int MAX_STEPS = 1500;
    private static final int MAX_DEPTH_GRAPH = 6;
    private static final int MAX_COLLECTION_ITEMS = 80;
    private static final long TIMEOUT_MS = 10000L;

    public static void main(String[] args) throws Exception {
        if (args.length >= 1 && "--daemon".equals(args[0])) {
            BufferedReader reader = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
            PrintWriter writer = new PrintWriter(new OutputStreamWriter(System.out, StandardCharsets.UTF_8), true);
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) continue;
                writer.println(handleRawRequest(line));
                writer.flush();
            }
            return;
        }

        String requestJson;
        if (args.length >= 1 && !args[0].equals("-")) {
            requestJson = Files.readString(Path.of(args[0]), StandardCharsets.UTF_8);
        } else {
            requestJson = new String(System.in.readAllBytes(), StandardCharsets.UTF_8);
        }
        System.out.println(handleRawRequest(requestJson));
    }

    private static String handleRawRequest(String requestJson) {
        Map<String, String> req = parseSimpleJsonObject(requestJson);
        String code = req.getOrDefault("code", "");
        String requestedVersion = req.getOrDefault("javaVersion", "auto");
        String testArgs = req.getOrDefault("testArgs", "");
        int maxSteps = MAX_STEPS;
        try {
            if (req.containsKey("maxSteps")) {
                maxSteps = Math.max(50, Math.min(3000, Integer.parseInt(req.get("maxSteps").trim())));
            }
        } catch (NumberFormatException ignored) {
        }
        return executeTrace(code, requestedVersion, testArgs, maxSteps);
    }

    // -------------------------------------------------------------------------
    // 1. Entry Point: Version Detect -> Normalize -> Compile -> JDI Trace
    // -------------------------------------------------------------------------
    private static String executeTrace(String rawCode, String requestedVersion, String testArgs, int maxSteps) {
        long tStart = System.currentTimeMillis();
        if (rawCode == null || rawCode.trim().isEmpty()) {
            return errorResponse("input", "No Java code provided.", "auto", "22", Collections.emptyList());
        }

        VersionInfo vInfo = detectJavaVersion(rawCode);
        String targetRelease = "auto".equalsIgnoreCase(requestedVersion) || requestedVersion.isEmpty()
                ? vInfo.detectedRelease
                : requestedVersion;

        CodeWrapInfo wrapInfo = prepareSource(rawCode, testArgs);
        Path tempDir = null;
        try {
            tempDir = Files.createTempDirectory("dsa_atlas_trace_");
            Path userFile = tempDir.resolve(wrapInfo.primaryFileName);
            Files.writeString(userFile, wrapInfo.userSource, StandardCharsets.UTF_8);

            List<Path> filesToCompile = new ArrayList<>();
            filesToCompile.add(userFile);
            if (wrapInfo.harnessSource != null) {
                Path harnessFile = tempDir.resolve("__VisualizerMain__.java");
                Files.writeString(harnessFile, wrapInfo.harnessSource, StandardCharsets.UTF_8);
                filesToCompile.add(harnessFile);
            }

            CompileResult compile = compileSources(tempDir, filesToCompile, targetRelease);
            if (!compile.ok && "auto".equalsIgnoreCase(requestedVersion) && !targetRelease.equals("22")) {
                // Retry compilation on JDK 22 in case a newer API was used that regex didn't catch
                CompileResult retry = compileSources(tempDir, filesToCompile, "22");
                if (retry.ok) {
                    compile = retry;
                    targetRelease = "22";
                }
            }

            if (!compile.ok) {
                Map<String, Object> out = new LinkedHashMap<>();
                out.put("ok", false);
                out.put("stage", "compile");
                out.put("detectedJavaVersion", vInfo.detectedRelease);
                out.put("versionReason", vInfo.reason);
                out.put("compileRelease", targetRelease);
                out.put("errors", compile.errors);
                out.put("durationMs", System.currentTimeMillis() - tStart);
                return toJson(out);
            }

            // Detect entry class if we compiled directly
            String mainClassName = wrapInfo.mainClassName;
            if (mainClassName == null) {
                mainClassName = findCompiledMainClass(tempDir);
            }
            if (mainClassName == null) {
                List<Map<String, Object>> errs = new ArrayList<>();
                Map<String, Object> e = new LinkedHashMap<>();
                e.put("line", 1);
                e.put("column", 1);
                e.put("kind", "ERROR");
                e.put("message", "No main(String[] args) method or callable Solution method was found.");
                errs.add(e);
                return errorResponse("compile", "Entry point not found.", vInfo.detectedRelease, targetRelease, errs);
            }

            List<String> sourceLines = Arrays.asList(wrapInfo.userSource.split("\\R", -1));
            TraceResult trace = runWithJdi(tempDir, mainClassName, wrapInfo.userClassNames, sourceLines, maxSteps);

            Map<String, Object> out = new LinkedHashMap<>();
            out.put("ok", true);
            out.put("stage", trace.crash != null ? "runtime_error" : "complete");
            out.put("detectedJavaVersion", vInfo.detectedRelease);
            out.put("versionReason", vInfo.reason);
            out.put("compileRelease", targetRelease);
            out.put("entryClass", mainClassName);
            out.put("wrappedSnippet", wrapInfo.harnessSource != null);
            out.put("wrapperNote", wrapInfo.wrapperNote);
            out.put("sourceLines", sourceLines);
            out.put("steps", trace.steps);
            out.put("calls", trace.calls);
            out.put("stdout", trace.stdout);
            out.put("stderr", trace.stderr);
            out.put("truncated", trace.truncated);
            out.put("timedOut", trace.timedOut);
            out.put("crash", trace.crash);
            out.put("summary", trace.summary);
            out.put("durationMs", System.currentTimeMillis() - tStart);
            return toJson(out);

        } catch (Exception ex) {
            return errorResponse("internal", ex.getClass().getSimpleName() + ": " + ex.getMessage(),
                    vInfo.detectedRelease, targetRelease, Collections.emptyList());
        } finally {
            if (tempDir != null) {
                deleteDirectory(tempDir);
            }
        }
    }

    // -------------------------------------------------------------------------
    // 2. AST + Feature Java Version Detector
    // -------------------------------------------------------------------------
    private static class VersionInfo {
        String detectedRelease = "8";
        String reason = "Standard Java 8+ syntax";
    }

    private static VersionInfo detectJavaVersion(String code) {
        VersionInfo info = new VersionInfo();
        int minVer = 8;
        List<String> features = new ArrayList<>();

        // Lexical / API / syntax indicators before full AST parse
        if (code.contains("\"\"\"")) {
            minVer = Math.max(minVer, 17);
            features.add("Text Blocks (15+)");
        }
        if (Pattern.compile("\\brecord\\s+[A-Za-z_][A-Za-z0-9_]*\\s*\\(").matcher(code).find()) {
            minVer = Math.max(minVer, 17);
            features.add("Records (16+)");
        }
        if (Pattern.compile("\\b(sealed|non-sealed)\\s+(class|interface)\\b").matcher(code).find()) {
            minVer = Math.max(minVer, 17);
            features.add("Sealed Types (17+)");
        }
        if (Pattern.compile("\\b(List|Set|Map)\\.of\\(").matcher(code).find()) {
            minVer = Math.max(minVer, 11);
            features.add("Collection.of (9+)");
        }
        if (Pattern.compile("\\bvar\\s+[A-Za-z_][A-Za-z0-9_]*\\s*=").matcher(code).find()) {
            minVer = Math.max(minVer, 11);
            features.add("var Local Inference (10+)");
        }
        if (Pattern.compile("\\.(reversed|getFirst|getLast|removeFirst|removeLast)\\(\\)").matcher(code).find()) {
            minVer = Math.max(minVer, 21);
            features.add("Sequenced Collections (21+)");
        }
        if (Pattern.compile("\\bswitch\\s*\\([^)]*\\)\\s*\\{[^}]*->").matcher(code).find()
                || Pattern.compile("\\byield\\s+").matcher(code).find()) {
            minVer = Math.max(minVer, 17);
            features.add("Switch Expressions (14+)");
        }
        if (Pattern.compile("\\bcase\\s+[A-Z][A-Za-z0-9_<>\\[\\]]*\\s+[a-z_][A-Za-z0-9_]*\\s*(?:when|->|:)").matcher(code).find()) {
            minVer = Math.max(minVer, 21);
            features.add("Pattern Matching Switch (21+)");
        }

        // Parse with JDK JavacTask AST scanner for accurate constructs
        try {
            JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
            if (compiler != null) {
                JavaFileObject fo = new SimpleJavaFileObject(URI.create("string:///Detect.java"), JavaFileObject.Kind.SOURCE) {
                    @Override
                    public CharSequence getCharContent(boolean ignoreEncodingErrors) {
                        return code;
                    }
                };
                DiagnosticCollector<JavaFileObject> diag = new DiagnosticCollector<>();
                JavacTask task = (JavacTask) compiler.getTask(null, null, diag,
                        Arrays.asList("--release", "22", "-proc:none"), null, List.of(fo));
                Iterable<? extends CompilationUnitTree> units = task.parse();
                final int[] astMax = { minVer };
                for (CompilationUnitTree cu : units) {
                    new TreeScanner<Void, Void>() {
                        @Override
                        public Void visitSwitchExpression(SwitchExpressionTree node, Void p) {
                            astMax[0] = Math.max(astMax[0], 17);
                            return super.visitSwitchExpression(node, p);
                        }

                        @Override
                        public Void visitInstanceOf(InstanceOfTree node, Void p) {
                            if (node.getPattern() != null) {
                                astMax[0] = Math.max(astMax[0], 17);
                                if (!features.contains("Pattern Matching instanceof (16+)")) {
                                    features.add("Pattern Matching instanceof (16+)");
                                }
                            }
                            return super.visitInstanceOf(node, p);
                        }
                    }.scan(cu, null);
                }
                minVer = Math.max(minVer, astMax[0]);
            }
        } catch (Throwable ignored) {
        }

        info.detectedRelease = String.valueOf(minVer);
        info.reason = features.isEmpty() ? "Compatible with Java 8+" : String.join(", ", features);
        return info;
    }

    // -------------------------------------------------------------------------
    // 3. Source Normalizer (Main vs LeetCode Solution Snippet + Test Inputs)
    // -------------------------------------------------------------------------
    private static class CodeWrapInfo {
        String primaryFileName = "Main.java";
        String userSource;
        String harnessSource;
        String mainClassName;
        String wrapperNote = "";
        Set<String> userClassNames = new LinkedHashSet<>();
    }

    private static CodeWrapInfo prepareSource(String rawCode, String testArgsRaw) {
        CodeWrapInfo res = new CodeWrapInfo();
        String code = rawCode.replace("\r\n", "\n");

        // Strip package declaration so temp directory default package compiles cleanly
        code = Pattern.compile("^\\s*package\\s+[a-zA-Z0-9_.]+\\s*;\\s*$", Pattern.MULTILINE)
                .matcher(code).replaceAll("// [package stripped for sandbox]");

        // Collect declared class/record/interface names
        Matcher classMatcher = Pattern.compile("\\b(?:public\\s+|final\\s+|abstract\\s+|sealed\\s+)*(?:class|record|enum)\\s+([A-Za-z_][A-Za-z0-9_]*)").matcher(code);
        String publicClass = null;
        String firstClass = null;
        while (classMatcher.find()) {
            String fullMatch = classMatcher.group(0);
            String name = classMatcher.group(1);
            res.userClassNames.add(name);
            if (firstClass == null) firstClass = name;
            if (fullMatch.contains("public ")) publicClass = name;
        }

        boolean hasStaticMain = Pattern.compile("public\\s+static\\s+void\\s+main\\s*\\(\\s*String").matcher(code).find();

        // Check for Java 21+ compact main without enclosing class: void main() { ... }
        if (firstClass == null && Pattern.compile("\\bvoid\\s+main\\s*\\(").matcher(code).find()) {
            res.primaryFileName = "Main.java";
            res.userSource = "import java.util.*;\npublic class Main {\n" + code + "\n}";
            res.userClassNames.add("Main");
            boolean takesArgs = Pattern.compile("\\bvoid\\s+main\\s*\\(\\s*String").matcher(code).find();
            if (!takesArgs) {
                res.harnessSource = "public class __VisualizerMain__ {\n    public static void main(String[] args) throws Exception {\n        new Main().main();\n    }\n}\n";
                res.mainClassName = "__VisualizerMain__";
                res.wrapperNote = "Wrapped Java 21+ compact void main() method";
            } else {
                res.mainClassName = "Main";
            }
            return res;
        }

        String targetFileClass = publicClass != null ? publicClass : (firstClass != null ? firstClass : "Main");
        res.primaryFileName = targetFileClass + ".java";
        res.userSource = code;

        if (hasStaticMain) {
            // Find which class contains main(String...
            res.mainClassName = findMainClassInSource(code, targetFileClass);
            return res;
        }

        // No main() found -> Check if it's a Solution-style class snippet and wrap it!
        String invokeTargetClass = res.userClassNames.contains("Solution") ? "Solution" : targetFileClass;
        MethodSig sig = findPrimaryMethod(code, invokeTargetClass);
        if (sig != null) {
            List<String> parsedArgs = splitTopLevelArgs(testArgsRaw);
            StringBuilder callArgs = new StringBuilder();
            StringBuilder setupLines = new StringBuilder();
            for (int i = 0; i < sig.paramTypes.size(); i++) {
                String pType = sig.paramTypes.get(i).trim();
                String rawVal = i < parsedArgs.size() ? parsedArgs.get(i).trim() : defaultLiteralFor(pType);
                String javaExpr = normalizeArgExpr(pType, rawVal);
                String varName = "__arg" + i;
                setupLines.append("        ").append(pType).append(" ").append(varName).append(" = ").append(javaExpr).append(";\n");
                if (i > 0) callArgs.append(", ");
                callArgs.append(varName);
            }

            String invokeStmt = sig.isStatic
                    ? invokeTargetClass + "." + sig.name + "(" + callArgs + ")"
                    : "new " + invokeTargetClass + "()." + sig.name + "(" + callArgs + ")";

            String printBlock;
            if ("void".equals(sig.returnType)) {
                printBlock = "        " + invokeStmt + ";\n        System.out.println(\"[void return]\");\n";
            } else if (sig.returnType.endsWith("[][]")) {
                printBlock = "        " + sig.returnType + " __res = " + invokeStmt + ";\n        System.out.println(Arrays.deepToString(__res));\n";
            } else if (sig.returnType.equals("int[]") || sig.returnType.equals("long[]")
                    || sig.returnType.equals("double[]") || sig.returnType.equals("float[]")
                    || sig.returnType.equals("boolean[]") || sig.returnType.equals("char[]")
                    || sig.returnType.equals("short[]") || sig.returnType.equals("byte[]")) {
                printBlock = "        " + sig.returnType + " __res = " + invokeStmt + ";\n        System.out.println(Arrays.toString(__res));\n";
            } else if (sig.returnType.endsWith("[]")) {
                printBlock = "        " + sig.returnType + " __res = " + invokeStmt + ";\n        System.out.println(Arrays.deepToString(__res));\n";
            } else {
                printBlock = "        " + sig.returnType + " __res = " + invokeStmt + ";\n        System.out.println(String.valueOf(__res));\n";
            }

            res.harnessSource = "import java.util.*;\n\npublic class __VisualizerMain__ {\n    public static void main(String[] args) throws Exception {\n"
                    + setupLines
                    + printBlock
                    + "    }\n}\n";
            res.mainClassName = "__VisualizerMain__";
            res.wrapperNote = "Auto-invoked " + invokeTargetClass + "." + sig.name + "(...) with "
                    + (parsedArgs.isEmpty() ? "default test inputs" : "your custom test inputs");
        } else {
            res.mainClassName = null;
        }
        return res;
    }

    private static String findMainClassInSource(String code, String fallback) {
        try {
            JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
            if (compiler != null) {
                JavaFileObject fo = new SimpleJavaFileObject(URI.create("string:///MainDetect.java"), JavaFileObject.Kind.SOURCE) {
                    @Override
                    public CharSequence getCharContent(boolean ignoreEncodingErrors) {
                        return code;
                    }
                };
                DiagnosticCollector<JavaFileObject> diag = new DiagnosticCollector<>();
                JavacTask task = (JavacTask) compiler.getTask(null, null, diag,
                        Arrays.asList("--release", "22", "-proc:none"), null, List.of(fo));
                Iterable<? extends CompilationUnitTree> units = task.parse();
                final Deque<String> stack = new ArrayDeque<>();
                final String[] found = { null };
                for (CompilationUnitTree cu : units) {
                    new TreeScanner<Void, Void>() {
                        @Override
                        public Void visitClass(ClassTree node, Void p) {
                            String name = node.getSimpleName().toString();
                            if (!name.isEmpty()) stack.addLast(name);
                            super.visitClass(node, p);
                            if (!name.isEmpty()) stack.removeLast();
                            return null;
                        }

                        @Override
                        public Void visitMethod(MethodTree node, Void p) {
                            if (found[0] == null && node.getName().contentEquals("main") && !stack.isEmpty()) {
                                Set<javax.lang.model.element.Modifier> mods = node.getModifiers().getFlags();
                                if (mods.contains(javax.lang.model.element.Modifier.STATIC)) {
                                    found[0] = String.join("$", stack);
                                }
                            }
                            return super.visitMethod(node, p);
                        }
                    }.scan(cu, null);
                }
                if (found[0] != null) return found[0];
            }
        } catch (Throwable ignored) {
        }
        return fallback;
    }

    private static class MethodSig {
        String name;
        String returnType;
        boolean isStatic;
        List<String> paramTypes = new ArrayList<>();
    }

    private static MethodSig findPrimaryMethod(String code, String targetClass) {
        try {
            JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
            if (compiler != null) {
                JavaFileObject fo = new SimpleJavaFileObject(URI.create("string:///SigDetect.java"), JavaFileObject.Kind.SOURCE) {
                    @Override
                    public CharSequence getCharContent(boolean ignoreEncodingErrors) {
                        return code;
                    }
                };
                DiagnosticCollector<JavaFileObject> diag = new DiagnosticCollector<>();
                JavacTask task = (JavacTask) compiler.getTask(null, null, diag,
                        Arrays.asList("--release", "22", "-proc:none"), null, List.of(fo));
                Iterable<? extends CompilationUnitTree> units = task.parse();
                final List<MethodSig> publicMethods = new ArrayList<>();
                final List<MethodSig> anyMethods = new ArrayList<>();
                for (CompilationUnitTree cu : units) {
                    new TreeScanner<Void, Void>() {
                        String curClass = null;

                        @Override
                        public Void visitClass(ClassTree node, Void p) {
                            String prev = curClass;
                            curClass = node.getSimpleName().toString();
                            super.visitClass(node, p);
                            curClass = prev;
                            return null;
                        }

                        @Override
                        public Void visitMethod(MethodTree node, Void p) {
                            if (targetClass.equals(curClass) && node.getReturnType() != null) {
                                String mName = node.getName().toString();
                                if (!mName.equals("<init>") && !mName.equals("main")) {
                                    MethodSig sig = new MethodSig();
                                    sig.name = mName;
                                    sig.returnType = node.getReturnType().toString();
                                    Set<javax.lang.model.element.Modifier> mods = node.getModifiers().getFlags();
                                    sig.isStatic = mods.contains(javax.lang.model.element.Modifier.STATIC);
                                    for (VariableTree vt : node.getParameters()) {
                                        sig.paramTypes.add(vt.getType().toString());
                                    }
                                    if (mods.contains(javax.lang.model.element.Modifier.PUBLIC)) {
                                        publicMethods.add(sig);
                                    } else {
                                        anyMethods.add(sig);
                                    }
                                }
                            }
                            return null;
                        }
                    }.scan(cu, null);
                }
                if (!publicMethods.isEmpty()) return publicMethods.get(0);
                if (!anyMethods.isEmpty()) return anyMethods.get(0);
            }
        } catch (Throwable ignored) {
        }
        return null;
    }

    private static List<String> splitTopLevelArgs(String s) {
        List<String> out = new ArrayList<>();
        if (s == null || s.trim().isEmpty()) return out;
        int depth = 0;
        boolean inStr = false;
        char quote = 0;
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (inStr) {
                cur.append(c);
                if (c == '\\' && i + 1 < s.length()) {
                    cur.append(s.charAt(++i));
                } else if (c == quote) {
                    inStr = false;
                }
                continue;
            }
            if (c == '"' || c == '\'') {
                inStr = true;
                quote = c;
                cur.append(c);
            } else if (c == '[' || c == '(' || c == '{' || c == '<') {
                depth++;
                cur.append(c);
            } else if (c == ']' || c == ')' || c == '}' || c == '>') {
                depth = Math.max(0, depth - 1);
                cur.append(c);
            } else if (c == ',' && depth == 0) {
                String tok = cur.toString().trim();
                if (!tok.isEmpty()) out.add(tok);
                cur.setLength(0);
            } else {
                cur.append(c);
            }
        }
        String last = cur.toString().trim();
        if (!last.isEmpty()) out.add(last);
        return out;
    }

    private static String normalizeArgExpr(String pType, String val) {
        // Strip leading "paramName = " if user wrote e.g. nums = [2, 7, 11, 15]
        val = val.replaceFirst("^[A-Za-z_][A-Za-z0-9_]*\\s*=\\s*", "").trim();
        if (pType.endsWith("[][]") && val.startsWith("[")) {
            return "new " + pType + " " + val.replace('[', '{').replace(']', '}');
        }
        if (pType.endsWith("[]") && val.startsWith("[")) {
            return "new " + pType + " " + val.replace('[', '{').replace(']', '}');
        }
        if (pType.startsWith("List<Integer>") && val.startsWith("[")) {
            return "new ArrayList<>(Arrays.asList(" + val.substring(1, val.length() - 1) + "))";
        }
        if (pType.startsWith("List<String>") && val.startsWith("[")) {
            return "new ArrayList<>(Arrays.asList(" + val.substring(1, val.length() - 1) + "))";
        }
        return val;
    }

    private static String defaultLiteralFor(String pType) {
        return switch (pType) {
            case "int" -> "5";
            case "long" -> "5L";
            case "double", "float" -> "5.0";
            case "boolean" -> "true";
            case "char" -> "'a'";
            case "String" -> "\"abcabcbb\"";
            case "int[]" -> "new int[]{4, 2, 7, 1, 5}";
            case "long[]" -> "new long[]{4L, 2L, 7L, 1L, 5L}";
            case "double[]" -> "new double[]{1.0, 2.0, 3.0}";
            case "boolean[]" -> "new boolean[]{true, false, true}";
            case "char[]" -> "new char[]{'a', 'b', 'c'}";
            case "String[]" -> "new String[]{\"a\", \"b\", \"c\"}";
            case "int[][]" -> "new int[][]{{1, 2, 3}, {4, 5, 6}}";
            case "List<Integer>" -> "new ArrayList<>(Arrays.asList(4, 2, 7, 1, 5))";
            default -> "null";
        };
    }

    // -------------------------------------------------------------------------
    // 4. Java Compiler with DiagnosticCollector
    // -------------------------------------------------------------------------
    private static class CompileResult {
        boolean ok;
        List<Map<String, Object>> errors = new ArrayList<>();
    }

    private static CompileResult compileSources(Path dir, List<Path> files, String release) throws IOException {
        JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
        CompileResult res = new CompileResult();
        if (compiler == null) {
            res.ok = false;
            Map<String, Object> err = new LinkedHashMap<>();
            err.put("line", 1);
            err.put("column", 1);
            err.put("kind", "ERROR");
            err.put("message", "System JavaCompiler not available (JDK required, not JRE).");
            res.errors.add(err);
            return res;
        }

        DiagnosticCollector<JavaFileObject> diagnostics = new DiagnosticCollector<>();
        try (StandardJavaFileManager fm = compiler.getStandardFileManager(diagnostics, null, StandardCharsets.UTF_8)) {
            Iterable<? extends JavaFileObject> cu = fm.getJavaFileObjectsFromPaths(files);
            List<String> opts = new ArrayList<>(Arrays.asList("-g", "-d", dir.toString()));
            if (release != null && !release.isEmpty() && !release.equals("auto")) {
                opts.add("--release");
                opts.add(release);
            }
            JavaCompiler.CompilationTask task = compiler.getTask(null, fm, diagnostics, opts, null, cu);
            res.ok = Boolean.TRUE.equals(task.call());
            for (Diagnostic<? extends JavaFileObject> d : diagnostics.getDiagnostics()) {
                if (d.getKind() == Diagnostic.Kind.ERROR || d.getKind() == Diagnostic.Kind.MANDATORY_WARNING) {
                    Map<String, Object> err = new LinkedHashMap<>();
                    String srcName = d.getSource() != null ? Path.of(d.getSource().toUri()).getFileName().toString() : "Solution.java";
                    err.put("file", srcName);
                    err.put("line", srcName.equals("__VisualizerMain__.java") ? 1L : d.getLineNumber());
                    err.put("column", d.getColumnNumber());
                    err.put("kind", d.getKind().toString());
                    err.put("message", d.getMessage(Locale.ENGLISH));
                    res.errors.add(err);
                }
            }
        }
        return res;
    }

    private static String findCompiledMainClass(Path tempDir) throws IOException {
        try (var stream = Files.list(tempDir)) {
            for (Path p : stream.toList()) {
                String fn = p.getFileName().toString();
                if (fn.endsWith(".class") && !fn.contains("$")) {
                    return fn.substring(0, fn.length() - 6);
                }
            }
        }
        return null;
    }

    // -------------------------------------------------------------------------
    // 5. Out-of-Process JDI Tracer + Call Tree + Heap Graph + Memory Stats
    // -------------------------------------------------------------------------
    private static class TraceResult {
        List<Map<String, Object>> steps = new ArrayList<>();
        List<Map<String, Object>> calls = new ArrayList<>();
        String stdout = "";
        String stderr = "";
        boolean truncated = false;
        boolean timedOut = false;
        Map<String, Object> crash = null;
        Map<String, Object> summary = new LinkedHashMap<>();
    }

    private static class ActiveCall {
        int callId;
        Integer parentCallId;
        int listIndex;
        String methodName;
        String className;
        String argsSummary;
        int enteredStep;
    }

    private static ListeningConnector findSocketListenConnector() {
        for (ListeningConnector lc : Bootstrap.virtualMachineManager().listeningConnectors()) {
            if ("com.sun.jdi.SocketListen".equals(lc.name())
                    || (lc.transport() != null && "dt_socket".equals(lc.transport().name()))) {
                return lc;
            }
        }
        return null;
    }

    private static TraceResult runWithJdi(
            Path cpDir,
            String mainClass,
            Set<String> userClassNames,
            List<String> sourceLines,
            int maxSteps) throws Exception {

        TraceResult result = new TraceResult();
        ListeningConnector listener = findSocketListenConnector();
        if (listener == null) {
            throw new IllegalStateException("SocketListen JDI connector unavailable.");
        }

        Process proc = null;
        VirtualMachine vm = null;
        StringBuilder stdoutBuf = new StringBuilder();
        StringBuilder stderrBuf = new StringBuilder();
        ExecutorService ioPool = null;
        Future<?> outFut = null;
        Future<?> errFut = null;

        Exception lastConnectErr = null;
        for (int attempt = 1; attempt <= 2; attempt++) {
            Map<String, Connector.Argument> listenArgs = listener.defaultArguments();
            if (listenArgs.containsKey("localAddress")) {
                listenArgs.get("localAddress").setValue("127.0.0.1");
            }
            if (listenArgs.containsKey("timeout")) {
                listenArgs.get("timeout").setValue("10000");
            }

            String listenAddress = listener.startListening(listenArgs);
            int colonIdx = listenAddress.lastIndexOf(':');
            String portStr = colonIdx >= 0 ? listenAddress.substring(colonIdx + 1).trim() : listenAddress.trim();
            String connectAddr = "127.0.0.1:" + portStr;

            stdoutBuf.setLength(0);
            stderrBuf.setLength(0);
            ioPool = Executors.newFixedThreadPool(2);
            proc = null;
            vm = null;

            try {
                String javaBin = Path.of(System.getProperty("java.home"), "bin", "java").toString();
                List<String> cmd = Arrays.asList(
                        javaBin,
                        "-Djava.net.preferIPv4Stack=true",
                        "-XX:+UseSerialGC",
                        "-XX:+TieredCompilation",
                        "-XX:TieredStopAtLevel=1",
                        "-Xms8m",
                        "-Xmx48m",
                        "-agentlib:jdwp=transport=dt_socket,server=n,address=" + connectAddr + ",suspend=y",
                        "-cp",
                        cpDir.toAbsolutePath().toString(),
                        mainClass
                );
                ProcessBuilder pb = new ProcessBuilder(cmd);
                pb.directory(cpDir.toFile());
                // Prevent container/host JAVA_TOOL_OPTIONS or _JAVA_OPTIONS from injecting stray stdout or conflicting flags
                pb.environment().remove("JAVA_TOOL_OPTIONS");
                pb.environment().remove("_JAVA_OPTIONS");
                pb.environment().remove("JDK_JAVA_OPTIONS");
                proc = pb.start();
                final Process pRef = proc;
                outFut = ioPool.submit(() -> readStream(pRef.getInputStream(), stdoutBuf));
                errFut = ioPool.submit(() -> readStream(pRef.getErrorStream(), stderrBuf));

                vm = listener.accept(listenArgs);
                lastConnectErr = null;
                break;
            } catch (Exception ex) {
                lastConnectErr = ex;
                try { if (proc != null) proc.destroyForcibly(); } catch (Exception ignored) {}
                try { if (errFut != null) errFut.get(300, TimeUnit.MILLISECONDS); } catch (Exception ignored) {}
                ioPool.shutdownNow();
                if (attempt == 2) {
                    String extra = stderrBuf.toString().trim();
                    if (!extra.isEmpty()) {
                        throw new IOException(ex.getMessage() + " | VM stderr: " + extra, ex);
                    }
                    throw ex;
                }
                try { Thread.sleep(60); } catch (InterruptedException ignored) {}
            } finally {
                try { listener.stopListening(listenArgs); } catch (Exception ignored) {}
            }
        }
        if (vm == null && lastConnectErr != null) {
            throw lastConnectErr;
        }

        EventRequestManager erm = vm.eventRequestManager();

        MethodEntryRequest mer = erm.createMethodEntryRequest();
        addSystemExcludes(mer);
        mer.enable();

        MethodExitRequest mxr = erm.createMethodExitRequest();
        addSystemExcludes(mxr);
        mxr.enable();

        ExceptionRequest exr = erm.createExceptionRequest(null, false, true);
        exr.enable();

        StepRequest stepReq = null;
        Deque<ActiveCall> callStack = new ArrayDeque<>();
        Map<String, Map<String, Object>> seenMemoCache = new HashMap<>();
        int nextCallId = 1;
        long totalAllocations = 0;
        Set<Long> allKnownHeapIds = new LinkedHashSet<>();
        Set<Long> baselineInputHeapIds = null;
        int peakStackDepth = 0;
        long peakHeapBytes = 0;
        int peakHeapObjects = 0;

        long startMs = System.currentTimeMillis();
        boolean done = false;

        try {
            while (!done) {
                long elapsed = System.currentTimeMillis() - startMs;
                if (elapsed > TIMEOUT_MS) {
                    result.timedOut = true;
                    break;
                }

                EventSet es = vm.eventQueue().remove(Math.max(100, TIMEOUT_MS - elapsed));
                if (es == null) {
                    result.timedOut = true;
                    break;
                }

                for (Event ev : es) {
                    if (ev instanceof VMDeathEvent || ev instanceof VMDisconnectEvent) {
                        done = true;
                    } else if (ev instanceof MethodEntryEvent mee) {
                        String cls = mee.method().declaringType().name();
                        if (cls.equals("__VisualizerMain__") || !isUserClass(cls, userClassNames)) {
                            continue;
                        }
                        String methodName = mee.method().name();
                        boolean isCtorOrInit = mee.method().isConstructor() || mee.method().isStaticInitializer()
                                || "<init>".equals(methodName) || "<clinit>".equals(methodName);
                        boolean isInitialEntry = (stepReq == null);
                        if (isInitialEntry) {
                            stepReq = erm.createStepRequest(mee.thread(), StepRequest.STEP_LINE, StepRequest.STEP_INTO);
                            addSystemExcludes(stepReq);
                            stepReq.enable();
                        }

                        if (!isCtorOrInit) {
                            // Record recursion/call tree entry (skip constructors so Recursion Tree shows real algorithm calls)
                            ActiveCall ac = new ActiveCall();
                            ac.callId = nextCallId++;
                            ac.parentCallId = callStack.isEmpty() ? null : callStack.peek().callId;
                            ac.methodName = methodName;
                            ac.className = cls;
                            ac.enteredStep = result.steps.size();
                            ac.argsSummary = extractArgsSummary(mee.thread());

                            Map<String, Object> callRec = new LinkedHashMap<>();
                            callRec.put("callId", ac.callId);
                            callRec.put("parentCallId", ac.parentCallId);
                            callRec.put("className", cls);
                            callRec.put("method", ac.methodName);
                            callRec.put("args", ac.argsSummary);
                            callRec.put("depth", callStack.size());
                            callRec.put("enteredStep", ac.enteredStep);
                            callRec.put("exitedStep", null);
                            callRec.put("returnValue", null);
                            callRec.put("status", "running");
                            callRec.put("memoHit", false);
                            ac.listIndex = result.calls.size();
                            result.calls.add(callRec);
                            callStack.push(ac);
                        }

                        // Capture the very first executable line BEFORE STEP_LINE skips past it
                        if (isInitialEntry && mee.location() != null && mee.location().lineNumber() > 0) {
                            int initLine = mee.location().lineNumber();
                            Map<String, Object> initSnap = captureStepSnapshot(
                                    result.steps.size(), mee.thread(), initLine, cls, callStack,
                                    sourceLines, stdoutBuf.toString(), userClassNames, baselineInputHeapIds);
                            @SuppressWarnings("unchecked")
                            Map<String, Map<String, Object>> initHeap = (Map<String, Map<String, Object>>) initSnap.get("heap");
                            if (baselineInputHeapIds == null) {
                                baselineInputHeapIds = new LinkedHashSet<>();
                                for (String hid : initHeap.keySet()) {
                                    baselineInputHeapIds.add(Long.parseLong(hid));
                                }
                            }
                            for (String hid : initHeap.keySet()) {
                                long lid = Long.parseLong(hid);
                                if (allKnownHeapIds.add(lid)) {
                                    totalAllocations++;
                                }
                            }
                            @SuppressWarnings("unchecked")
                            Map<String, Object> initMem = (Map<String, Object>) initSnap.get("memory");
                            peakStackDepth = Math.max(peakStackDepth, ((Number) initMem.get("stackFrames")).intValue());
                            peakHeapBytes = Math.max(peakHeapBytes, ((Number) initMem.get("estimatedBytes")).longValue());
                            peakHeapObjects = Math.max(peakHeapObjects, ((Number) initMem.get("heapObjects")).intValue());
                            result.steps.add(initSnap);
                        }

                    } else if (ev instanceof MethodExitEvent mxe) {
                        String cls = mxe.method().declaringType().name();
                        if (cls.equals("__VisualizerMain__") || !isUserClass(cls, userClassNames)) {
                            continue;
                        }
                        if (mxe.method().isConstructor() || mxe.method().isStaticInitializer()
                                || "<init>".equals(mxe.method().name()) || "<clinit>".equals(mxe.method().name())) {
                            continue;
                        }
                        if (!callStack.isEmpty() && callStack.peek().methodName.equals(mxe.method().name())) {
                            ActiveCall ac = callStack.pop();
                            Map<String, Object> callRec = result.calls.get(ac.listIndex);
                            int exitIdx = Math.max(ac.enteredStep, result.steps.size() - 1);
                            String retStr = formatShortValue(mxe.returnValue(), 0);
                            callRec.put("exitedStep", exitIdx);
                            callRec.put("returnValue", retStr);
                            callRec.put("status", "returned");

                            String sigKey = cls + "." + ac.methodName + "(" + ac.argsSummary + ")";
                            int durSteps = exitIdx - ac.enteredStep;
                            if (seenMemoCache.containsKey(sigKey) && durSteps <= 3) {
                                callRec.put("memoHit", true);
                            }
                            seenMemoCache.put(sigKey, callRec);

                            // Allow final System.out lines to flush and capture final closing snapshot + post-exit GC-eligible step
                            if (callStack.isEmpty() && mxe.location() != null && mxe.location().lineNumber() > 0) {
                                try { Thread.sleep(15); } catch (InterruptedException ignored) {}
                                int exitLine = mxe.location().lineNumber();
                                Map<String, Object> finalSnap = null;
                                if (result.steps.size() < maxSteps) {
                                    finalSnap = captureStepSnapshot(
                                            result.steps.size(), mxe.thread(), exitLine, cls, callStack,
                                            sourceLines, stdoutBuf.toString(), userClassNames, baselineInputHeapIds);
                                    finalSnap.put("event", "RETURN " + ac.methodName + "() -> " + retStr);
                                    result.steps.add(finalSnap);
                                }
                                // Final post-return step: entry frame popped off stack, all local refs dropped -> existing heap objects marked GC-eligible with 0 connections
                                if (finalSnap != null && result.steps.size() < maxSteps && result.crash == null) {
                                    String exitCode = (exitLine >= 1 && exitLine <= sourceLines.size())
                                            ? sourceLines.get(exitLine - 1).trim()
                                            : "}";
                                    result.steps.add(buildGcEligibleSnapshot(
                                            result.steps.size(),
                                            exitLine,
                                            cls,
                                            exitCode,
                                            stdoutBuf.toString(),
                                            finalSnap,
                                            "GC Eligible (" + ac.methodName + "() exited)"));
                                }
                            } else if (!result.steps.isEmpty()) {
                                Map<String, Object> lastStep = result.steps.get(result.steps.size() - 1);
                                lastStep.put("event", "RETURN " + ac.methodName + "() -> " + retStr);
                            }
                        }

                    } else if (ev instanceof ExceptionEvent ee) {
                        if (result.crash != null) {
                            continue;
                        }
                        String rawCls = ee.location() != null ? ee.location().declaringType().name() : "";
                        int targetLine = ee.location() != null ? ee.location().lineNumber() : -1;
                        String targetCls = rawCls;

                        // Exceptions thrown inside JDK helpers (e.g. ArrayList.get, Stack.pop,
                        // String.charAt, Integer.parseInt) have ee.location() inside java.*/jdk.*.
                        // Walk the call stack from top to find the caller frame in user code.
                        if (rawCls.equals("__VisualizerMain__") || !isUserClass(rawCls, userClassNames) || targetLine <= 0) {
                            targetCls = "";
                            targetLine = -1;
                            try {
                                for (StackFrame frame : ee.thread().frames()) {
                                    String fCls = frame.location().declaringType().name();
                                    int fLine = frame.location().lineNumber();
                                    if (!fCls.equals("__VisualizerMain__") && isUserClass(fCls, userClassNames) && fLine > 0) {
                                        targetCls = fCls;
                                        targetLine = fLine;
                                        break;
                                    }
                                }
                            } catch (Exception ignored) {
                            }
                        }

                        if (!targetCls.isEmpty() && targetLine > 0) {
                            ObjectReference exObj = ee.exception();
                            String exType = exObj.referenceType().name();
                            String exMsg = extractExceptionMessage(exObj);
                            Map<String, Object> crashInfo = new LinkedHashMap<>();
                            crashInfo.put("type", exType);
                            crashInfo.put("message", exMsg);
                            crashInfo.put("line", targetLine);
                            crashInfo.put("className", targetCls);
                            result.crash = crashInfo;

                            if (!callStack.isEmpty()) {
                                Map<String, Object> callRec = result.calls.get(callStack.peek().listIndex);
                                callRec.put("status", "exception");
                                callRec.put("returnValue", exType);
                            }
                            // Capture crash snapshot mapped to the offending user line
                            Map<String, Object> snap = captureStepSnapshot(
                                    result.steps.size(), ee.thread(), targetLine, targetCls, callStack,
                                    sourceLines, stdoutBuf.toString(), userClassNames, baselineInputHeapIds);
                            snap.put("error", crashInfo);
                            String exSimpleName = simpleClassName(exType);
                            snap.put("event", "CRASH: " + exSimpleName + (exMsg.isEmpty() ? "" : ": " + exMsg));
                            result.steps.add(snap);

                            // Post-crash stack unwind: uncaught exception aborts active frames and drops local refs -> heap objects become GC-eligible
                            if (result.steps.size() < maxSteps) {
                                String crashCode = String.valueOf(snap.getOrDefault("code", ""));
                                result.steps.add(buildGcEligibleSnapshot(
                                        result.steps.size(),
                                        targetLine,
                                        targetCls,
                                        crashCode,
                                        stdoutBuf.toString(),
                                        snap,
                                        "GC Eligible (stack unwound after " + exSimpleName + ")"));
                            }
                        }

                    } else if (ev instanceof StepEvent se) {
                        String cls = se.location().declaringType().name();
                        if (cls.equals("__VisualizerMain__") || !isUserClass(cls, userClassNames)) {
                            continue;
                        }
                        int line = se.location().lineNumber();
                        if (line <= 0) continue;

                        if (result.steps.size() >= maxSteps) {
                            result.truncated = true;
                            done = true;
                            break;
                        }

                        Map<String, Object> snap = captureStepSnapshot(
                                result.steps.size(), se.thread(), line, cls, callStack,
                                sourceLines, stdoutBuf.toString(), userClassNames, baselineInputHeapIds);

                        @SuppressWarnings("unchecked")
                        Map<String, Map<String, Object>> heap = (Map<String, Map<String, Object>>) snap.get("heap");
                        if (baselineInputHeapIds == null) {
                            baselineInputHeapIds = new LinkedHashSet<>();
                            for (String hid : heap.keySet()) {
                                baselineInputHeapIds.add(Long.parseLong(hid));
                            }
                        }
                        for (String hid : heap.keySet()) {
                            long lid = Long.parseLong(hid);
                            if (allKnownHeapIds.add(lid)) {
                                totalAllocations++;
                            }
                        }

                        @SuppressWarnings("unchecked")
                        Map<String, Object> mem = (Map<String, Object>) snap.get("memory");
                        peakStackDepth = Math.max(peakStackDepth, ((Number) mem.get("stackFrames")).intValue());
                        peakHeapBytes = Math.max(peakHeapBytes, ((Number) mem.get("estimatedBytes")).longValue());
                        peakHeapObjects = Math.max(peakHeapObjects, ((Number) mem.get("heapObjects")).intValue());

                        result.steps.add(snap);
                    }
                }
                if (!done) es.resume();
            }
        } finally {
            try { proc.destroyForcibly(); } catch (Exception ignored) {}
            try { vm.dispose(); } catch (Exception ignored) {}
            try { outFut.get(500, TimeUnit.MILLISECONDS); } catch (Exception ignored) {}
            try { errFut.get(500, TimeUnit.MILLISECONDS); } catch (Exception ignored) {}
            ioPool.shutdownNow();
        }

        result.stdout = stdoutBuf.toString();
        result.stderr = stderrBuf.toString();

        // Convert JDI pre-execution line steps into post-execution steps so every step displays
        // the exact state AFTER its highlighted line finished executing.
        if (result.steps.size() >= 2) {
            List<Map<String, Object>> postSteps = new ArrayList<>();
            int rawLen = result.steps.size();
            for (int k = 0; k < rawLen - 1; k++) {
                Map<String, Object> pre = result.steps.get(k);
                Map<String, Object> post = result.steps.get(k + 1);

                // If a constructor (<init>) just returned a freshly built object onto the caller's operand stack
                // mid-expression (before `root = new ...` finishes assigning it), keep the pre-return frame/heap
                // snapshot so the constructed tree/node stays visible instead of flashing blank.
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> preFrames = (List<Map<String, Object>>) pre.get("frames");
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> postFrames = (List<Map<String, Object>>) post.get("frames");
                @SuppressWarnings("unchecked")
                Map<String, Object> preHeap = (Map<String, Object>) pre.get("heap");
                @SuppressWarnings("unchecked")
                Map<String, Object> postHeap = (Map<String, Object>) post.get("heap");
                boolean preIsCtor = preFrames != null && !preFrames.isEmpty()
                        && "<init>".equals(preFrames.get(0).get("method"));
                boolean midExprCtorDrop = preIsCtor
                        && postFrames != null && !postFrames.isEmpty()
                        && !"<init>".equals(postFrames.get(0).get("method"))
                        && preHeap != null && postHeap != null
                        && postHeap.size() < preHeap.size();
                Map<String, Object> stateSrc = midExprCtorDrop ? pre : post;

                Map<String, Object> merged = new LinkedHashMap<>();
                merged.put("step", k);
                merged.put("line", pre.get("line"));
                merged.put("className", pre.get("className"));
                merged.put("code", pre.get("code"));
                merged.put("lineHints", pre.get("lineHints"));
                merged.put("stdout", post.get("stdout"));
                merged.put("activeCallId", stateSrc.get("activeCallId"));
                merged.put("frames", stateSrc.get("frames"));
                merged.put("heap", stateSrc.get("heap"));
                merged.put("memory", stateSrc.get("memory"));
                if (post.containsKey("event")) merged.put("event", post.get("event"));
                if (post.containsKey("error")) merged.put("error", post.get("error"));
                postSteps.add(merged);
            }
            // Ensure last step carries complete stdout
            if (!postSteps.isEmpty() && !result.stdout.isEmpty()) {
                Map<String, Object> tail = postSteps.get(postSteps.size() - 1);
                String tailOut = String.valueOf(tail.getOrDefault("stdout", ""));
                if (tailOut.length() < result.stdout.length()) {
                    tail.put("stdout", result.stdout);
                }
            }
            result.steps = postSteps;

            // Resync call enteredStep / exitedStep indices with postSteps
            int maxStepIdx = Math.max(0, result.steps.size() - 1);
            for (Map<String, Object> cRec : result.calls) {
                int callId = ((Number) cRec.get("callId")).intValue();
                int firstSeen = -1;
                int lastSeen = -1;
                for (int sIdx = 0; sIdx < result.steps.size(); sIdx++) {
                    Map<String, Object> st = result.steps.get(sIdx);
                    @SuppressWarnings("unchecked")
                    List<Map<String, Object>> frs = (List<Map<String, Object>>) st.get("frames");
                    boolean inStack = false;
                    if (frs != null) {
                        for (Map<String, Object> fr : frs) {
                            Object fcId = fr.get("callId");
                            if (fcId instanceof Number n && n.intValue() == callId) {
                                inStack = true;
                                break;
                            }
                        }
                    }
                    if (inStack) {
                        if (firstSeen == -1) firstSeen = sIdx;
                        lastSeen = sIdx;
                    }
                }
                if (firstSeen != -1) {
                    cRec.put("enteredStep", firstSeen);
                    if (cRec.get("exitedStep") != null) {
                        cRec.put("exitedStep", Math.min(maxStepIdx, lastSeen));
                    }
                } else {
                    int origIn = ((Number) cRec.get("enteredStep")).intValue();
                    cRec.put("enteredStep", Math.min(maxStepIdx, Math.max(0, origIn - 1)));
                    if (cRec.get("exitedStep") != null) {
                        int origOut = ((Number) cRec.get("exitedStep")).intValue();
                        cRec.put("exitedStep", Math.min(maxStepIdx, Math.max(0, origOut - 1)));
                    }
                }
            }
        }

        result.summary.put("totalSteps", result.steps.size());
        result.summary.put("totalCalls", result.calls.size());
        result.summary.put("peakStackDepth", peakStackDepth);
        result.summary.put("peakHeapObjects", peakHeapObjects);
        result.summary.put("peakHeapBytes", peakHeapBytes);
        result.summary.put("totalAllocations", totalAllocations);
        result.summary.put("truncated", result.truncated);
        result.summary.put("timedOut", result.timedOut);
        return result;
    }

    private static void addSystemExcludes(EventRequest req) {
        String[] excludes = { "java.*", "javax.*", "jdk.*", "sun.*", "com.sun.*", "__VisualizerMain__*" };
        for (String ex : excludes) {
            if (req instanceof MethodEntryRequest r) r.addClassExclusionFilter(ex);
            else if (req instanceof MethodExitRequest r) r.addClassExclusionFilter(ex);
            else if (req instanceof StepRequest r) r.addClassExclusionFilter(ex);
        }
    }

    private static boolean isUserClass(String cls, Set<String> userClassNames) {
        if (cls.startsWith("java.") || cls.startsWith("javax.") || cls.startsWith("jdk.")
                || cls.startsWith("sun.") || cls.startsWith("com.sun.") || cls.startsWith("__VisualizerMain__")) {
            return false;
        }
        return userClassNames != null;
    }

    private static String extractArgsSummary(ThreadReference thread) {
        try {
            if (thread.frameCount() == 0) return "";
            StackFrame sf = thread.frame(0);
            List<LocalVariable> args = new ArrayList<>();
            for (LocalVariable lv : sf.visibleVariables()) {
                if (lv.isArgument()) args.add(lv);
            }
            if (args.isEmpty()) {
                List<Value> vals = sf.getArgumentValues();
                List<String> parts = new ArrayList<>();
                for (Value v : vals) parts.add(formatShortValue(v, 0));
                return String.join(", ", parts);
            }
            List<String> parts = new ArrayList<>();
            for (LocalVariable lv : args) {
                parts.add(lv.name() + "=" + formatShortValue(sf.getValue(lv), 0));
            }
            return String.join(", ", parts);
        } catch (Exception e) {
            return "";
        }
    }

    private static String extractExceptionMessage(ObjectReference exObj) {
        try {
            Field f = exObj.referenceType().fieldByName("detailMessage");
            if (f != null) {
                Value v = exObj.getValue(f);
                if (v instanceof StringReference sr) return sr.value();
            }
        } catch (Exception ignored) {
        }
        return "";
    }

    // -------------------------------------------------------------------------
    // 6. Step Snapshot Serializer: Stack Frames + Recursive Heap Graph + Memory
    // -------------------------------------------------------------------------
    @SuppressWarnings("unchecked")
    private static Map<String, Object> buildGcEligibleSnapshot(
            int stepIndex,
            int line,
            String className,
            String code,
            String stdout,
            Map<String, Object> sourceSnap,
            String eventLabel) {
        Map<String, Object> prevHeap = (Map<String, Object>) sourceSnap.get("heap");
        Map<String, Object> prevMem = (Map<String, Object>) sourceSnap.get("memory");

        Map<String, Object> gcSnap = new LinkedHashMap<>();
        gcSnap.put("step", stepIndex);
        gcSnap.put("line", line);
        gcSnap.put("className", className);
        gcSnap.put("code", code);
        gcSnap.put("stdout", stdout);
        gcSnap.put("activeCallId", null);
        gcSnap.put("lineHints", Collections.emptyMap());
        gcSnap.put("frames", Collections.emptyList());
        gcSnap.put("heap", prevHeap != null ? new LinkedHashMap<>(prevHeap) : Collections.emptyMap());

        long prevBytes = prevMem != null ? ((Number) prevMem.getOrDefault("estimatedBytes", 0L)).longValue() : 0L;
        int prevFrames = prevMem != null ? ((Number) prevMem.getOrDefault("stackFrames", 0)).intValue() : 0;
        int prevVars = prevMem != null ? ((Number) prevMem.getOrDefault("localVars", 0)).intValue() : 0;
        long heapOnlyBytes = Math.max(0L, prevBytes - prevFrames * 48L - prevVars * 8L);

        Map<String, Object> gcMem = new LinkedHashMap<>();
        gcMem.put("stackFrames", 0);
        gcMem.put("localVars", 0);
        gcMem.put("heapObjects", prevMem != null ? prevMem.getOrDefault("heapObjects", 0) : 0);
        gcMem.put("auxObjects", prevMem != null ? prevMem.getOrDefault("auxObjects", 0) : 0);
        gcMem.put("heapElements", prevMem != null ? prevMem.getOrDefault("heapElements", 0) : 0);
        gcMem.put("auxElements", prevMem != null ? prevMem.getOrDefault("auxElements", 0) : 0);
        gcMem.put("activeRefs", 0);
        gcMem.put("estimatedBytes", heapOnlyBytes);
        gcSnap.put("memory", gcMem);
        gcSnap.put("event", eventLabel);
        return gcSnap;
    }

    private static Map<String, Object> captureStepSnapshot(
            int stepIndex,
            ThreadReference thread,
            int line,
            String className,
            Deque<ActiveCall> activeCalls,
            List<String> sourceLines,
            String currentStdout,
            Set<String> userClassNames,
            Set<Long> baselineInputHeapIds) {

        Map<String, Object> snap = new LinkedHashMap<>();
        snap.put("step", stepIndex);
        snap.put("line", line);
        snap.put("className", className);
        String lineCode = (line >= 1 && line <= sourceLines.size()) ? sourceLines.get(line - 1).trim() : "";
        snap.put("code", lineCode);
        snap.put("stdout", currentStdout);
        snap.put("activeCallId", activeCalls.isEmpty() ? null : activeCalls.peek().callId);
        snap.put("lineHints", extractLineIndexHints(lineCode));

        List<Map<String, Object>> framesOut = new ArrayList<>();
        Map<String, Map<String, Object>> heapOut = new LinkedHashMap<>();
        Set<Long> visiting = new HashSet<>();
        int totalVars = 0;
        int activeRefs = 0;

        List<ActiveCall> callOrder = new ArrayList<>(activeCalls); // top first
        try {
            List<StackFrame> jdiFrames = thread.frames();
            int userFrameIdx = 0;
            for (StackFrame sf : jdiFrames) {
                String fCls = sf.location().declaringType().name();
                if (fCls.equals("__VisualizerMain__") || !isUserClass(fCls, userClassNames)) continue;

                Map<String, Object> fMap = new LinkedHashMap<>();
                fMap.put("method", sf.location().method().name());
                fMap.put("className", fCls);
                fMap.put("line", sf.location().lineNumber());
                fMap.put("callId", userFrameIdx < callOrder.size() ? callOrder.get(userFrameIdx).callId : null);
                userFrameIdx++;

                List<Map<String, Object>> varsOut = new ArrayList<>();
                try {
                    if (!sf.location().method().isStatic()) {
                        ObjectReference thisObj = sf.thisObject();
                        if (thisObj != null) {
                            Map<String, Object> thisMap = serializeVarValue(
                                    "this", thisObj.referenceType().name(), thisObj,
                                    heapOut, visiting, 0, userClassNames);
                            if ("ref".equals(thisMap.get("kind"))) activeRefs++;
                            varsOut.add(thisMap);
                            totalVars++;
                        }
                    }
                    for (LocalVariable lv : sf.visibleVariables()) {
                        Value val = sf.getValue(lv);
                        Map<String, Object> vMap = serializeVarValue(lv.name(), lv.typeName(), val, heapOut, visiting, 0, userClassNames);
                        if ("ref".equals(vMap.get("kind"))) activeRefs++;
                        varsOut.add(vMap);
                        totalVars++;
                    }
                } catch (AbsentInformationException ignored) {
                }
                fMap.put("vars", varsOut);
                framesOut.add(fMap);
            }
        } catch (IncompatibleThreadStateException ignored) {
        }

        long estimatedBytes = framesOut.size() * 48L + totalVars * 8L;
        int totalElements = 0;
        int auxObjects = 0;
        int auxElements = 0;

        for (Map.Entry<String, Map<String, Object>> e : heapOut.entrySet()) {
            long hid = Long.parseLong(e.getKey());
            Map<String, Object> obj = e.getValue();
            boolean isAux = baselineInputHeapIds != null && !baselineInputHeapIds.contains(hid);
            obj.put("isAux", isAux);
            long objBytes = ((Number) obj.getOrDefault("bytes", 16L)).longValue();
            int elems = ((Number) obj.getOrDefault("elemCount", 0)).intValue();
            estimatedBytes += objBytes;
            totalElements += elems;
            if (isAux) {
                auxObjects++;
                auxElements += elems;
            }
        }

        Map<String, Object> mem = new LinkedHashMap<>();
        mem.put("stackFrames", framesOut.size());
        mem.put("localVars", totalVars);
        mem.put("heapObjects", heapOut.size());
        mem.put("auxObjects", auxObjects);
        mem.put("heapElements", totalElements);
        mem.put("auxElements", auxElements);
        mem.put("activeRefs", activeRefs);
        mem.put("estimatedBytes", estimatedBytes);

        snap.put("frames", framesOut);
        snap.put("heap", heapOut);
        snap.put("memory", mem);
        return snap;
    }

    private static Map<String, List<String>> extractLineIndexHints(String line) {
        // Detect arr[idx], dp[r][c], list.get(i), list.set(i, ...), map.get(k), map.put(k, ...)
        Map<String, List<String>> hints = new LinkedHashMap<>();
        Matcher arrIdx = Pattern.compile("([A-Za-z_][A-Za-z0-9_]*)\\s*\\[\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*\\](?:\\s*\\[\\s*([A-Za-z_][A-Za-z0-9_]*)\\s*\\])?").matcher(line);
        while (arrIdx.find()) {
            String target = arrIdx.group(1);
            String idx1 = arrIdx.group(2);
            String idx2 = arrIdx.group(3);
            List<String> list = hints.computeIfAbsent(target, k -> new ArrayList<>());
            if (!list.contains(idx1)) list.add(idx1);
            if (idx2 != null && !list.contains(idx2)) list.add(idx2);
        }
        Matcher mIdx = Pattern.compile("([A-Za-z_][A-Za-z0-9_]*)\\.(?:get|set|put|remove|add)\\(\\s*([A-Za-z_][A-Za-z0-9_]*)").matcher(line);
        while (mIdx.find()) {
            String target = mIdx.group(1);
            String keyVar = mIdx.group(2);
            List<String> list = hints.computeIfAbsent(target, k -> new ArrayList<>());
            if (!list.contains(keyVar)) list.add(keyVar);
        }
        return hints;
    }

    private static Map<String, Object> serializeVarValue(
            String name, String declaredType, Value val,
            Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("name", name);
        out.put("type", simpleTypeName(declaredType));

        if (val == null) {
            out.put("kind", "null");
            out.put("value", "null");
            return out;
        }
        if (val instanceof PrimitiveValue) {
            out.put("kind", "primitive");
            out.put("value", formatShortValue(val, 0));
            return out;
        }
        if (val instanceof StringReference sr) {
            out.put("kind", "string");
            out.put("value", sr.value());
            return out;
        }
        if (val instanceof ObjectReference or) {
            // Check boxed primitive wrappers -> show inline cleanly while also usable as value
            String rt = or.referenceType().name();
            if (isBoxedPrimitive(rt)) {
                out.put("kind", "primitive");
                out.put("value", unwrapBoxed(or));
                return out;
            }
            long id = or.uniqueID();
            out.put("kind", "ref");
            out.put("heapId", String.valueOf(id));
            out.put("value", "#" + id);
            out.put("runtimeType", simpleTypeName(rt));
            serializeHeapObject(or, heapOut, visiting, depth, userClassNames);
            return out;
        }
        out.put("kind", "primitive");
        out.put("value", val.toString());
        return out;
    }

    private static void serializeHeapObject(
            ObjectReference or,
            Map<String, Map<String, Object>> heapOut,
            Set<Long> visiting,
            int depth,
            Set<String> userClassNames) {

        if (or == null || depth > MAX_DEPTH_GRAPH) return;
        String idStr = String.valueOf(or.uniqueID());
        if (heapOut.containsKey(idStr) || visiting.contains(or.uniqueID())) return;
        visiting.add(or.uniqueID());

        try {
            String rt = or.referenceType().name();
            Map<String, Object> obj = new LinkedHashMap<>();
            obj.put("id", idStr);
            obj.put("type", simpleTypeName(rt));
            obj.put("rawType", rt);

            if (or instanceof ArrayReference ar) {
                int len = ar.length();
                List<Value> elems = ar.getValues(0, Math.min(len, MAX_COLLECTION_ITEMS));
                boolean is2D = rt.endsWith("[][]") || (!elems.isEmpty() && elems.get(0) instanceof ArrayReference);
                if (is2D) {
                    obj.put("shape", "array2d");
                    List<List<Object>> rows = new ArrayList<>();
                    int total = 0;
                    for (Value rv : elems) {
                        List<Object> rowOut = new ArrayList<>();
                        if (rv instanceof ArrayReference rowArr) {
                            int rLen = Math.min(rowArr.length(), MAX_COLLECTION_ITEMS);
                            for (Value cv : rowArr.getValues(0, rLen)) {
                                rowOut.add(serializeInlineValue(cv, heapOut, visiting, depth + 1, userClassNames));
                                total++;
                            }
                        }
                        rows.add(rowOut);
                    }
                    obj.put("rows", rows);
                    obj.put("length", len);
                    obj.put("elemCount", total);
                    obj.put("bytes", 16L + len * 24L + total * 4L);
                } else {
                    obj.put("shape", "array1d");
                    List<Object> items = new ArrayList<>();
                    for (Value cv : elems) {
                        items.add(serializeInlineValue(cv, heapOut, visiting, depth + 1, userClassNames));
                    }
                    obj.put("elements", items);
                    obj.put("length", len);
                    obj.put("elemCount", len);
                    obj.put("bytes", align8(16L + len * elemSizeBytes(rt)));
                }
                heapOut.put(idStr, obj);
                return;
            }

            // Standard Java Collections
            if (rt.equals("java.util.ArrayList") || rt.equals("java.util.Arrays$ArrayList") || rt.startsWith("java.util.ImmutableCollections$List")) {
                List<Object> items = extractListValues(or, rt, heapOut, visiting, depth, userClassNames);
                obj.put("shape", "list");
                obj.put("elements", items);
                obj.put("elemCount", items.size());
                obj.put("bytes", align8(24L + 16L + items.size() * 4L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.Stack")) {
                List<Object> items = extractVectorValues(or, heapOut, visiting, depth, userClassNames);
                obj.put("shape", "stack");
                obj.put("elements", items);
                obj.put("elemCount", items.size());
                obj.put("bytes", align8(24L + 16L + items.size() * 4L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.ArrayDeque")) {
                List<Object> items = extractArrayDequeValues(or, heapOut, visiting, depth, userClassNames);
                obj.put("shape", "queue");
                obj.put("elements", items);
                obj.put("elemCount", items.size());
                obj.put("bytes", align8(24L + 16L + items.size() * 4L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.LinkedList")) {
                List<Object> items = extractLinkedListValues(or, heapOut, visiting, depth, userClassNames);
                obj.put("shape", "queue");
                obj.put("elements", items);
                obj.put("elemCount", items.size());
                obj.put("bytes", align8(24L + items.size() * 24L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.PriorityQueue")) {
                List<Object> items = extractPriorityQueueValues(or, heapOut, visiting, depth, userClassNames);
                obj.put("shape", "priority_queue");
                obj.put("elements", items);
                obj.put("elemCount", items.size());
                obj.put("bytes", align8(24L + 16L + items.size() * 4L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.HashMap") || rt.equals("java.util.LinkedHashMap") || rt.startsWith("java.util.ImmutableCollections$Map")) {
                List<Map<String, Object>> entries = extractHashMapEntries(or, heapOut, visiting, depth, userClassNames);
                obj.put("shape", "map");
                obj.put("entries", entries);
                obj.put("elemCount", entries.size());
                obj.put("bytes", align8(48L + entries.size() * 32L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.TreeMap")) {
                List<Map<String, Object>> entries = extractTreeMapEntries(or, heapOut, visiting, depth, userClassNames);
                obj.put("shape", "map");
                obj.put("entries", entries);
                obj.put("elemCount", entries.size());
                obj.put("bytes", align8(48L + entries.size() * 40L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.HashSet") || rt.equals("java.util.LinkedHashSet")) {
                Field mf = or.referenceType().fieldByName("map");
                List<Object> elems = new ArrayList<>();
                if (mf != null && or.getValue(mf) instanceof ObjectReference innerMap) {
                    for (Map<String, Object> en : extractHashMapEntries(innerMap, heapOut, visiting, depth, userClassNames)) {
                        elems.add(en.get("key"));
                    }
                }
                obj.put("shape", "set");
                obj.put("elements", elems);
                obj.put("elemCount", elems.size());
                obj.put("bytes", align8(32L + elems.size() * 32L));
                heapOut.put(idStr, obj);
                return;
            }
            if (rt.equals("java.util.TreeSet")) {
                Field mf = or.referenceType().fieldByName("m");
                List<Object> elems = new ArrayList<>();
                if (mf != null && or.getValue(mf) instanceof ObjectReference innerMap) {
                    for (Map<String, Object> en : extractTreeMapEntries(innerMap, heapOut, visiting, depth, userClassNames)) {
                        elems.add(en.get("key"));
                    }
                }
                obj.put("shape", "set");
                obj.put("elements", elems);
                obj.put("elemCount", elems.size());
                obj.put("bytes", align8(32L + elems.size() * 40L));
                heapOut.put(idStr, obj);
                return;
            }

            // Custom User Object / Node (ListNode, TreeNode, TrieNode, Graph Node, DSU, etc.)
            Map<String, Object> fieldsMap = new LinkedHashMap<>();
            List<Field> fields = or.referenceType().allFields();
            long byteSize = 16L;
            boolean hasNext = false, hasLeftRight = false, hasChildren = false;
            for (Field f : fields) {
                if (f.isStatic()) continue;
                String fn = f.name();
                if (fn.startsWith("this$")) continue;
                if (fn.equals("next") || fn.equals("prev")) hasNext = true;
                if (fn.equals("left") || fn.equals("right")) hasLeftRight = true;
                if (fn.equals("children") || fn.equals("neighbors") || fn.equals("adj")) hasChildren = true;
                Value fv = or.getValue(f);
                fieldsMap.put(fn, serializeInlineValue(fv, heapOut, visiting, depth + 1, userClassNames));
                byteSize += 4L;
            }
            String shape = hasLeftRight ? "tree_node" : (hasNext ? "list_node" : (hasChildren ? "graph_node" : "object"));
            obj.put("shape", shape);
            obj.put("fields", fieldsMap);
            obj.put("elemCount", 1);
            obj.put("bytes", align8(byteSize));
            heapOut.put(idStr, obj);
        } catch (Exception ignored) {
        } finally {
            visiting.remove(or.uniqueID());
        }
    }

    private static Object serializeInlineValue(
            Value val, Map<String, Map<String, Object>> heapOut,
            Set<Long> visiting, int depth, Set<String> userClassNames) {

        if (val == null) return null;
        if (val instanceof PrimitiveValue) return formatShortValue(val, 0);
        if (val instanceof StringReference sr) return sr.value();
        if (val instanceof ObjectReference or) {
            if (isBoxedPrimitive(or.referenceType().name())) return unwrapBoxed(or);
            serializeHeapObject(or, heapOut, visiting, depth, userClassNames);
            Map<String, Object> ref = new LinkedHashMap<>();
            ref.put("$ref", String.valueOf(or.uniqueID()));
            return ref;
        }
        return val.toString();
    }

    private static List<Object> extractListValues(ObjectReference or, String rt, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        List<Object> out = new ArrayList<>();
        try {
            if (rt.equals("java.util.ImmutableCollections$ListN")) {
                Field ef = or.referenceType().fieldByName("elements");
                if (ef != null && or.getValue(ef) instanceof ArrayReference ar) {
                    for (Value v : ar.getValues(0, Math.min(ar.length(), MAX_COLLECTION_ITEMS))) {
                        out.add(serializeInlineValue(v, heapOut, visiting, depth + 1, userClassNames));
                    }
                }
                return out;
            }
            Field fArr = or.referenceType().fieldByName("elementData");
            if (fArr == null) fArr = or.referenceType().fieldByName("a");
            Field fSize = or.referenceType().fieldByName("size");
            if (fArr != null && or.getValue(fArr) instanceof ArrayReference ar) {
                int sz = fSize != null && or.getValue(fSize) instanceof IntegerValue iv ? iv.value() : ar.length();
                sz = Math.max(0, Math.min(sz, Math.min(ar.length(), MAX_COLLECTION_ITEMS)));
                for (Value v : ar.getValues(0, sz)) {
                    out.add(serializeInlineValue(v, heapOut, visiting, depth + 1, userClassNames));
                }
            }
        } catch (Exception ignored) {}
        return out;
    }

    private static List<Object> extractVectorValues(ObjectReference or, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        List<Object> out = new ArrayList<>();
        try {
            Field fArr = or.referenceType().fieldByName("elementData");
            Field fSize = or.referenceType().fieldByName("elementCount");
            if (fArr != null && fSize != null && or.getValue(fArr) instanceof ArrayReference ar && or.getValue(fSize) instanceof IntegerValue iv) {
                int sz = Math.max(0, Math.min(iv.value(), Math.min(ar.length(), MAX_COLLECTION_ITEMS)));
                for (Value v : ar.getValues(0, sz)) {
                    out.add(serializeInlineValue(v, heapOut, visiting, depth + 1, userClassNames));
                }
            }
        } catch (Exception ignored) {}
        return out;
    }

    private static List<Object> extractArrayDequeValues(ObjectReference or, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        List<Object> out = new ArrayList<>();
        try {
            Field fArr = or.referenceType().fieldByName("elements");
            Field fHead = or.referenceType().fieldByName("head");
            Field fTail = or.referenceType().fieldByName("tail");
            if (fArr != null && fHead != null && fTail != null
                    && or.getValue(fArr) instanceof ArrayReference ar
                    && or.getValue(fHead) instanceof IntegerValue ih
                    && or.getValue(fTail) instanceof IntegerValue it) {
                int cap = ar.length();
                int head = ih.value();
                int tail = it.value();
                int idx = head;
                int count = 0;
                while (idx != tail && count < MAX_COLLECTION_ITEMS && cap > 0) {
                    out.add(serializeInlineValue(ar.getValue(idx), heapOut, visiting, depth + 1, userClassNames));
                    idx = (idx + 1) % cap;
                    count++;
                }
            }
        } catch (Exception ignored) {}
        return out;
    }

    private static List<Object> extractLinkedListValues(ObjectReference or, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        List<Object> out = new ArrayList<>();
        try {
            Field fFirst = or.referenceType().fieldByName("first");
            if (fFirst == null) return out;
            Value cur = or.getValue(fFirst);
            int guard = 0;
            while (cur instanceof ObjectReference node && guard++ < MAX_COLLECTION_ITEMS) {
                Field fItem = node.referenceType().fieldByName("item");
                Field fNext = node.referenceType().fieldByName("next");
                if (fItem != null) out.add(serializeInlineValue(node.getValue(fItem), heapOut, visiting, depth + 1, userClassNames));
                cur = fNext != null ? node.getValue(fNext) : null;
            }
        } catch (Exception ignored) {}
        return out;
    }

    private static List<Object> extractPriorityQueueValues(ObjectReference or, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        List<Object> out = new ArrayList<>();
        try {
            Field fQ = or.referenceType().fieldByName("queue");
            Field fSize = or.referenceType().fieldByName("size");
            if (fQ != null && fSize != null && or.getValue(fQ) instanceof ArrayReference ar && or.getValue(fSize) instanceof IntegerValue iv) {
                int sz = Math.max(0, Math.min(iv.value(), Math.min(ar.length(), MAX_COLLECTION_ITEMS)));
                for (Value v : ar.getValues(0, sz)) {
                    out.add(serializeInlineValue(v, heapOut, visiting, depth + 1, userClassNames));
                }
            }
        } catch (Exception ignored) {}
        return out;
    }

    private static List<Map<String, Object>> extractHashMapEntries(ObjectReference or, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        List<Map<String, Object>> out = new ArrayList<>();
        try {
            Field fTable = or.referenceType().fieldByName("table");
            if (fTable == null || !(or.getValue(fTable) instanceof ArrayReference table)) return out;
            for (int b = 0; b < table.length() && out.size() < MAX_COLLECTION_ITEMS; b++) {
                Value nodeVal = table.getValue(b);
                int guard = 0;
                while (nodeVal instanceof ObjectReference node && guard++ < 20 && out.size() < MAX_COLLECTION_ITEMS) {
                    Field fk = node.referenceType().fieldByName("key");
                    Field fv = node.referenceType().fieldByName("value");
                    Field fn = node.referenceType().fieldByName("next");
                    Map<String, Object> en = new LinkedHashMap<>();
                    en.put("key", fk != null ? serializeInlineValue(node.getValue(fk), heapOut, visiting, depth + 1, userClassNames) : null);
                    en.put("value", fv != null ? serializeInlineValue(node.getValue(fv), heapOut, visiting, depth + 1, userClassNames) : null);
                    en.put("bucket", b);
                    out.add(en);
                    nodeVal = fn != null ? node.getValue(fn) : null;
                }
            }
        } catch (Exception ignored) {}
        return out;
    }

    private static List<Map<String, Object>> extractTreeMapEntries(ObjectReference or, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        List<Map<String, Object>> out = new ArrayList<>();
        try {
            Field fRoot = or.referenceType().fieldByName("root");
            if (fRoot != null) collectTreeMapInOrder(or.getValue(fRoot), out, heapOut, visiting, depth, userClassNames);
        } catch (Exception ignored) {}
        return out;
    }

    private static void collectTreeMapInOrder(Value val, List<Map<String, Object>> out, Map<String, Map<String, Object>> heapOut, Set<Long> visiting, int depth, Set<String> userClassNames) {
        if (!(val instanceof ObjectReference node) || out.size() >= MAX_COLLECTION_ITEMS) return;
        Field fl = node.referenceType().fieldByName("left");
        Field fk = node.referenceType().fieldByName("key");
        Field fv = node.referenceType().fieldByName("value");
        Field fr = node.referenceType().fieldByName("right");
        if (fl != null) collectTreeMapInOrder(node.getValue(fl), out, heapOut, visiting, depth, userClassNames);
        if (out.size() < MAX_COLLECTION_ITEMS) {
            Map<String, Object> en = new LinkedHashMap<>();
            en.put("key", fk != null ? serializeInlineValue(node.getValue(fk), heapOut, visiting, depth + 1, userClassNames) : null);
            en.put("value", fv != null ? serializeInlineValue(node.getValue(fv), heapOut, visiting, depth + 1, userClassNames) : null);
            out.add(en);
        }
        if (fr != null) collectTreeMapInOrder(node.getValue(fr), out, heapOut, visiting, depth, userClassNames);
    }

    // -------------------------------------------------------------------------
    // Helpers & Minimal Zero-Dependency JSON Parser / Serializer
    // -------------------------------------------------------------------------
    private static boolean isBoxedPrimitive(String rt) {
        return rt.equals("java.lang.Integer") || rt.equals("java.lang.Long")
                || rt.equals("java.lang.Double") || rt.equals("java.lang.Float")
                || rt.equals("java.lang.Boolean") || rt.equals("java.lang.Character")
                || rt.equals("java.lang.Short") || rt.equals("java.lang.Byte");
    }

    private static Object unwrapBoxed(ObjectReference or) {
        try {
            Field vf = or.referenceType().fieldByName("value");
            if (vf != null) return formatShortValue(or.getValue(vf), 0);
        } catch (Exception ignored) {}
        return or.toString();
    }

    private static String formatShortValue(Value v, int depth) {
        if (v == null) return "null";
        if (v instanceof VoidValue) return "void";
        if (v instanceof BooleanValue bv) return String.valueOf(bv.value());
        if (v instanceof ByteValue bv) return String.valueOf(bv.value());
        if (v instanceof ShortValue sv) return String.valueOf(sv.value());
        if (v instanceof CharValue cv) return "'" + cv.value() + "'";
        if (v instanceof IntegerValue iv) return String.valueOf(iv.value());
        if (v instanceof LongValue lv) return String.valueOf(lv.value());
        if (v instanceof FloatValue fv) return String.valueOf(fv.value());
        if (v instanceof DoubleValue dv) return String.valueOf(dv.value());
        if (v instanceof StringReference sr) return "\"" + sr.value() + "\"";
        if (v instanceof ArrayReference ar) return simpleTypeName(ar.referenceType().name()) + "[" + ar.length() + "]";
        if (v instanceof ObjectReference or) {
            if (isBoxedPrimitive(or.referenceType().name())) return String.valueOf(unwrapBoxed(or));
            return simpleClassName(or.referenceType().name()) + "#" + or.uniqueID();
        }
        return v.toString();
    }

    private static long elemSizeBytes(String rt) {
        if (rt.equals("boolean[]") || rt.equals("byte[]")) return 1L;
        if (rt.equals("char[]") || rt.equals("short[]")) return 2L;
        if (rt.equals("long[]") || rt.equals("double[]")) return 8L;
        return 4L;
    }

    private static long align8(long n) {
        return ((n + 7L) / 8L) * 8L;
    }

    private static String simpleClassName(String name) {
        int idx = name.lastIndexOf('.');
        String s = idx >= 0 ? name.substring(idx + 1) : name;
        int dol = s.lastIndexOf('$');
        return dol >= 0 ? s.substring(dol + 1) : s;
    }

    private static String simpleTypeName(String t) {
        return t == null ? "" : t.replace("java.lang.", "").replace("java.util.", "");
    }

    private static void readStream(InputStream is, StringBuilder sb) {
        try (BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            String line;
            while ((line = br.readLine()) != null) {
                if (sb.length() < 65536) {
                    sb.append(line).append('\n');
                }
            }
        } catch (IOException ignored) {}
    }

    private static void deleteDirectory(Path dir) {
        try (var s = Files.walk(dir)) {
            s.sorted(Comparator.reverseOrder()).forEach(p -> {
                try { Files.deleteIfExists(p); } catch (IOException ignored) {}
            });
        } catch (IOException ignored) {}
    }

    private static String errorResponse(String stage, String msg, String detected, String release, List<Map<String, Object>> errs) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("ok", false);
        m.put("stage", stage);
        m.put("message", msg);
        m.put("detectedJavaVersion", detected);
        m.put("compileRelease", release);
        m.put("errors", errs);
        return toJson(m);
    }

    // Minimal JSON Object Parser for {"code":"...", "javaVersion":"auto", ...}
    private static Map<String, String> parseSimpleJsonObject(String json) {
        Map<String, String> map = new LinkedHashMap<>();
        if (json == null) return map;
        int i = 0;
        int n = json.length();
        while (i < n && json.charAt(i) != '{') i++;
        if (i >= n) return map;
        i++;
        while (i < n) {
            while (i < n && (Character.isWhitespace(json.charAt(i)) || json.charAt(i) == ',')) i++;
            if (i >= n || json.charAt(i) == '}') break;
            if (json.charAt(i) != '"') { i++; continue; }
            int[] next = new int[1];
            String key = parseJsonString(json, i, next);
            i = next[0];
            while (i < n && (Character.isWhitespace(json.charAt(i)) || json.charAt(i) == ':')) i++;
            if (i >= n) break;
            if (json.charAt(i) == '"') {
                String val = parseJsonString(json, i, next);
                i = next[0];
                map.put(key, val);
            } else {
                int start = i;
                while (i < n && json.charAt(i) != ',' && json.charAt(i) != '}') i++;
                map.put(key, json.substring(start, i).trim());
            }
        }
        return map;
    }

    private static String parseJsonString(String s, int startQuote, int[] outNextIdx) {
        StringBuilder sb = new StringBuilder();
        int i = startQuote + 1;
        while (i < s.length()) {
            char c = s.charAt(i++);
            if (c == '"') { outNextIdx[0] = i; return sb.toString(); }
            if (c == '\\' && i < s.length()) {
                char esc = s.charAt(i++);
                switch (esc) {
                    case '"' -> sb.append('"');
                    case '\\' -> sb.append('\\');
                    case '/' -> sb.append('/');
                    case 'b' -> sb.append('\b');
                    case 'f' -> sb.append('\f');
                    case 'n' -> sb.append('\n');
                    case 'r' -> sb.append('\r');
                    case 't' -> sb.append('\t');
                    case 'u' -> {
                        if (i + 4 <= s.length()) {
                            sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
                            i += 4;
                        }
                    }
                    default -> sb.append(esc);
                }
            } else {
                sb.append(c);
            }
        }
        outNextIdx[0] = i;
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private static String toJson(Object obj) {
        if (obj == null) return "null";
        if (obj instanceof Boolean || obj instanceof Number) return obj.toString();
        if (obj instanceof String s) {
            StringBuilder sb = new StringBuilder("\"");
            for (int i = 0; i < s.length(); i++) {
                char c = s.charAt(i);
                switch (c) {
                    case '"' -> sb.append("\\\"");
                    case '\\' -> sb.append("\\\\");
                    case '\b' -> sb.append("\\b");
                    case '\f' -> sb.append("\\f");
                    case '\n' -> sb.append("\\n");
                    case '\r' -> sb.append("\\r");
                    case '\t' -> sb.append("\\t");
                    default -> {
                        if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
                        else sb.append(c);
                    }
                }
            }
            return sb.append('"').toString();
        }
        if (obj instanceof List<?> list) {
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < list.size(); i++) {
                if (i > 0) sb.append(',');
                sb.append(toJson(list.get(i)));
            }
            return sb.append(']').toString();
        }
        if (obj instanceof Map<?, ?> map) {
            StringBuilder sb = new StringBuilder("{");
            boolean first = true;
            for (Map.Entry<?, ?> e : map.entrySet()) {
                if (!first) sb.append(',');
                first = false;
                sb.append(toJson(String.valueOf(e.getKey()))).append(':').append(toJson(e.getValue()));
            }
            return sb.append('}').toString();
        }
        return toJson(obj.toString());
    }
}
