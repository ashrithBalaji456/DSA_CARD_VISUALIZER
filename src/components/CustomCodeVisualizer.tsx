import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Code2,
  Columns,
  Cpu,
  GitFork,
  Grid3X3,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CUSTOM_CODE_PRESETS } from '../data/customCodePresets';
import { triggerStepFeedback, warmStepAudio } from '../utils/stepFeedback';
import type {
  ArrayDisplayMode,
  JavaHealthStatus,
  JavaVersionOption,
  StructureLens,
  TraceResponse,
} from '../types/customVisualizer';
import { StructureVisualizers } from './visualizer/StructureVisualizers';
import { RecursionTreePanel } from './visualizer/RecursionTreePanel';
import { MemoryConnectorsPanel } from './visualizer/MemoryConnectorsPanel';
import { CurvedSelect, type CurvedSelectOption } from './CurvedSelect';

const JAVA_VERSION_OPTIONS: CurvedSelectOption[] = [
  { value: 'auto', label: 'Java: Auto-Detect' },
  { value: '8', label: 'Java 8' },
  { value: '11', label: 'Java 11' },
  { value: '17', label: 'Java 17' },
  { value: '21', label: 'Java 21' },
  { value: '22', label: 'Java 22' },
];

const SPEED_OPTIONS: CurvedSelectOption[] = [
  { value: '1350', label: '0.5x' },
  { value: '750', label: '1x' },
  { value: '380', label: '2x' },
  { value: '170', label: '4x' },
];

export interface CustomSeedPayload {
  title?: string;
  code: string;
  testArgs?: string;
}

interface Props {
  seedPayload?: CustomSeedPayload | null;
  onClearSeed?: () => void;
}

type ViewSectionMode = 'all' | 'structures' | 'recursion' | 'memory';

const DEFAULT_API_BASE = (import.meta.env.VITE_JAVA_API_URL || '').replace(/\/+$/, '');
const STORAGE_API_URL_KEY = 'dsa_atlas_java_api_url';
const STORAGE_SANDBOX_DRAFT_KEY = 'dsa_atlas_sandbox_draft_v1';

interface SavedSandboxDraft {
  selectedPresetId?: string;
  code?: string;
  javaVersion?: JavaVersionOption;
  testArgs?: string;
  globalArrayDisplay?: ArrayDisplayMode;
}

function loadSandboxDraft(): SavedSandboxDraft {
  try {
    const raw = localStorage.getItem(STORAGE_SANDBOX_DRAFT_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as SavedSandboxDraft;
  } catch {
    return {};
  }
}

export const CustomCodeVisualizer: React.FC<Props> = ({ seedPayload, onClearSeed }) => {
  const defaultPreset = CUSTOM_CODE_PRESETS[0];
  const initialDraft = useMemo(() => loadSandboxDraft(), []);

  const [apiBaseInput, setApiBaseInput] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_API_URL_KEY) || DEFAULT_API_BASE;
    } catch {
      return DEFAULT_API_BASE;
    }
  });
  const activeApiBase = apiBaseInput.trim().replace(/\/+$/, '');

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    () => initialDraft.selectedPresetId || defaultPreset.id
  );
  const [code, setCode] = useState<string>(() =>
    typeof initialDraft.code === 'string' && initialDraft.code.length > 0
      ? initialDraft.code
      : defaultPreset.code
  );
  const [javaVersion, setJavaVersion] = useState<JavaVersionOption>(
    () => initialDraft.javaVersion || 'auto'
  );
  const [testArgs, setTestArgs] = useState<string>(() =>
    typeof initialDraft.testArgs === 'string' ? initialDraft.testArgs : defaultPreset.testArgs || ''
  );
  const [globalArrayDisplay, setGlobalArrayDisplay] = useState<ArrayDisplayMode>(
    () => initialDraft.globalArrayDisplay || defaultPreset.recommendedArrayDisplay
  );
  const [lensOverrides, setLensOverrides] = useState<Record<string, StructureLens>>({});
  const [displayOverrides, setDisplayOverrides] = useState<Record<string, ArrayDisplayMode>>({});
  const [viewMode, setViewMode] = useState<ViewSectionMode>('all');

  const [health, setHealth] = useState<JavaHealthStatus | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [trace, setTrace] = useState<TraceResponse | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(750);
  const [editorMode, setEditorMode] = useState<'edit' | 'trace'>('edit');
  const [feedbackEnabled, setFeedbackEnabled] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const sandboxRootRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const prevFeedbackKeyRef = useRef<string>('');

  const enterFullScreen = () => {
    setIsFullScreen(true);
    const el = sandboxRootRef.current;
    if (el && el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => {
        // Fallback overlay fullscreen still works smoothly if browser blocks native requestFullscreen
      });
    }
  };

  const exitFullScreen = () => {
    setIsFullScreen(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    if (!isFullScreen) return;
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        // Keep React fullscreen state synced when user presses Escape from native fullscreen
        setIsFullScreen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullScreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullScreen]);

  const checkBackendHealth = async (baseUrl: string) => {
    setCheckingHealth(true);
    try {
      const resp = await fetch(`${baseUrl}/api/java-health`);
      const text = await resp.text();
      const data = JSON.parse(text) as JavaHealthStatus;
      setHealth(data);
    } catch {
      setHealth({
        ok: false,
        jdkVersion: null,
        supportedReleases: [],
        error: baseUrl
          ? `Cannot reach Java Tracer backend at ${baseUrl}. Check URL or wait for container wake-up.`
          : 'No local JDK Tracer running on this origin. Start locally with npm run dev or set VITE_JAVA_API_URL to your hosted Docker backend.',
      });
    } finally {
      setCheckingHealth(false);
    }
  };

  // Persist freshly pasted/edited code across page refreshes
  useEffect(() => {
    try {
      const payload: SavedSandboxDraft = {
        selectedPresetId,
        code,
        javaVersion,
        testArgs,
        globalArrayDisplay,
      };
      localStorage.setItem(STORAGE_SANDBOX_DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedPresetId, code, javaVersion, testArgs, globalArrayDisplay]);

  // Check Java Tracer health on load
  useEffect(() => {
    void checkBackendHealth(activeApiBase);
  }, [activeApiBase]);

  // Load seeded problem snippet if handed off from a Problem Card
  useEffect(() => {
    if (!seedPayload) return;
    setSelectedPresetId('custom-seed');
    setCode(seedPayload.code);
    setTestArgs(seedPayload.testArgs || '');
    setEditorMode('edit');
    setTrace(null);
    setStepIdx(0);
    setIsPlaying(false);
    setLensOverrides({});
    setDisplayOverrides({});
    if (onClearSeed) onClearSeed();
  }, [seedPayload, onClearSeed]);

  // Playback timer — holds longer on swap / transfer / heap-mutation steps so glides finish smoothly
  const steps = useMemo(() => trace?.steps || [], [trace?.steps]);
  useEffect(() => {
    if (!isPlaying || steps.length === 0) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const cur = steps[stepIdx];
    const nxt = steps[stepIdx + 1];
    const lineText = (cur?.code || '').trim();
    const isTransferCode =
      /\b\w+\s*\[[^\]]+\]\s*=|=\s*\w+\s*\[[^\]]+\]|\.(push|offer|add|pop|poll|put)\s*\(/.test(
        lineText
      );
    const hasHeapMutation =
      nxt &&
      Object.keys(nxt.heap || {}).some((hid) => {
        const ce = cur?.heap?.[hid]?.elements;
        const ne = nxt.heap?.[hid]?.elements;
        return ce && ne && (ce.length !== ne.length || ne.some((v, idx) => String(v) !== String(ce[idx])));
      });
    const delay = isTransferCode || hasHeapMutation ? Math.round(speedMs * 1.75) : speedMs;

    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, steps, speedMs]);

  const runVisualizer = async (overrideCode?: string, overrideVer?: JavaVersionOption, overrideArgs?: string) => {
    setIsPlaying(false);
    setLoading(true);
    try {
      const resp = await fetch(`${activeApiBase}/api/java-visualize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: overrideCode ?? code,
          javaVersion: overrideVer ?? javaVersion,
          testArgs: overrideArgs ?? testArgs,
          maxSteps: 1500,
        }),
      });
      const data: TraceResponse = await resp.json();
      setTrace(data);
      setStepIdx(0);
      setLensOverrides({});
      setDisplayOverrides({});
      if (data.ok && data.steps && data.steps.length > 0) {
        setEditorMode('trace');
      } else {
        setEditorMode('edit');
      }
    } catch (err) {
      setTrace({
        ok: false,
        stage: 'environment',
        message: err instanceof Error ? err.message : 'Failed to connect to Java Tracer server.',
        errors: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (id: string) => {
    const preset = CUSTOM_CODE_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setSelectedPresetId(id);
    setCode(preset.code);
    setJavaVersion(preset.javaVersion);
    setTestArgs(preset.testArgs || '');
    setGlobalArrayDisplay(preset.recommendedArrayDisplay);
    setTrace(null);
    setStepIdx(0);
    setIsPlaying(false);
    setEditorMode('edit');
    setLensOverrides({});
    setDisplayOverrides({});
  };

  const currentStep = steps[stepIdx] || null;
  const prevStep = stepIdx > 0 ? steps[stepIdx - 1] : null;

  // Trigger audio beep + vibration whenever the active trace step advances or changes
  useEffect(() => {
    if (!currentStep || steps.length === 0) return;
    const key = `${trace?.durationMs || 0}-${stepIdx}`;
    if (prevFeedbackKeyRef.current === key) return;
    prevFeedbackKeyRef.current = key;

    if (currentStep.error) {
      triggerStepFeedback('crash', feedbackEnabled);
    } else if (currentStep.event?.startsWith('RETURN')) {
      triggerStepFeedback('return', feedbackEnabled);
    } else if (
      prevStep &&
      Object.keys(currentStep.heap || {}).some((hid) => {
        const curEl = currentStep.heap[hid]?.elements;
        const prevEl = prevStep.heap[hid]?.elements;
        if (!curEl || !prevEl) return false;
        if (curEl.length !== prevEl.length) return true;
        return curEl.some((v, idx) => {
          const pv = prevEl[idx];
          if (v === pv) return false;
          if (v && typeof v === 'object' && pv && typeof pv === 'object') {
            return v.$ref !== pv.$ref;
          }
          return true;
        });
      })
    ) {
      triggerStepFeedback('swap', feedbackEnabled);
    } else {
      triggerStepFeedback('step', feedbackEnabled);
    }
  }, [currentStep, prevStep, stepIdx, steps.length, trace?.durationMs, feedbackEnabled]);

  const compileErrorLines = useMemo(() => {
    const map = new Map<number, string>();
    for (const err of trace?.errors || []) {
      map.set(err.line, err.message);
    }
    return map;
  }, [trace?.errors]);

  const sourceLineCount = Math.max(1, code.split(/\r?\n/).length);
  const hasRecursionCalls = (trace?.calls?.length || 0) > 1;

  const presetOptions: CurvedSelectOption[] = useMemo(() => {
    const base = CUSTOM_CODE_PRESETS.map((p) => ({
      value: p.id,
      label: `[${p.badge}] ${p.title}`,
    }));
    if (selectedPresetId === 'custom-seed') {
      return [{ value: 'custom-seed', label: 'Seeded from Problem Card' }, ...base];
    }
    if (selectedPresetId === 'custom-draft') {
      return [{ value: 'custom-draft', label: 'Custom Code (Saved Draft)' }, ...base];
    }
    return base;
  }, [selectedPresetId]);

  const jumpToLineInEditor = (line: number) => {
    setEditorMode('edit');
    setTimeout(() => {
      const ta = textareaRef.current;
      if (!ta) return;
      const lines = code.split(/\r?\n/);
      let offset = 0;
      for (let i = 0; i < Math.min(line - 1, lines.length); i++) {
        offset += lines[i].length + 1;
      }
      ta.focus();
      ta.setSelectionRange(offset, offset + (lines[line - 1]?.length || 0));
    }, 30);
  };

  return (
    <div
      ref={sandboxRootRef}
      className={
        isFullScreen
          ? 'fixed inset-0 z-50 overflow-y-auto bg-[#060913] px-4 sm:px-6 lg:px-8 pt-3 pb-10 space-y-4'
          : 'max-w-[1840px] mx-auto px-3 sm:px-5 lg:px-6 xl:px-8 pt-6 space-y-5'
      }
    >
      {/* Header Banner (compact top bar hidden or condensed in full-screen) */}
      {!isFullScreen && (
      <div className="glass-panel rounded-3xl p-5 sm:p-6 border border-cyan-500/25 bg-gradient-to-r from-[#0b1829]/95 via-[#0a1122]/95 to-[#10132a]/95 relative z-30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold">
                <Code2 className="w-3.5 h-3.5" />
                <span>Custom Java Code Sandbox &amp; Time-Travel Visualizer</span>
              </span>
              {health ? (
                health.ok ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-mono font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>JDK {health.jdkVersion} + JDI Ready</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-[11px] font-mono font-semibold">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Tracer Offline</span>
                  </span>
                )
              ) : (
                <span className="text-[11px] font-mono text-slate-400">Checking JDK...</span>
              )}
              {trace?.detectedJavaVersion && (
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-[11px] font-mono"
                  title={trace.versionReason}
                >
                  <Cpu className="w-3 h-3" />
                  <span>
                    Detected: Java {trace.detectedJavaVersion} · Built --release {trace.compileRelease}
                  </span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Write, Debug &amp; Visualize Any Java DSA Code
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-4xl">
              Separate sandbox (does not affect Unified Progress). Supports Java 8–22 auto-detection, compile &amp; crash time-travel debugging, Recursion Trees, Call Stack -&gt; Heap SVG arrows, Linked Lists, Trees, Graphs, DSU, 2D DP Tables, and switchable <strong className="text-slate-200">Boxes / Bars / Bars + Boxes</strong> array views.
            </p>
          </div>

          {/* Preset Selector + Version Selector */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <CurvedSelect
              value={selectedPresetId}
              onChange={handleSelectPreset}
              options={presetOptions}
              searchable
              searchPlaceholder="Search presets..."
              className="w-[240px] sm:w-[270px]"
            />

            <CurvedSelect
              value={javaVersion}
              onChange={(v) => setJavaVersion(v as JavaVersionOption)}
              options={JAVA_VERSION_OPTIONS}
              searchable={false}
              className="w-[155px]"
            />

            <button
              type="button"
              disabled={loading}
              onClick={() => void runVisualizer()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-60 text-white text-xs font-bold shadow-lg shadow-cyan-600/25 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{loading ? 'Tracing JVM...' : 'Run & Visualize'}</span>
            </button>

            <button
              type="button"
              onClick={enterFullScreen}
              title="Open Code + Visualizer in Full Screen"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.15] border border-white/20 text-xs font-bold text-slate-100 transition-all cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />
              <span>Full Screen</span>
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Backend Offline / Separate Vercel-Docker Connection Panel */}
      {health && !health.ok && (
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-amber-500/35 bg-amber-950/15 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Java Tracer Backend Not Connected</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {health.error} Deploy <code className="text-cyan-300 font-mono">Dockerfile</code> (on Render / Railway / Fly.io), then set{' '}
                <code className="text-cyan-300 font-mono">VITE_JAVA_API_URL</code> on Vercel or paste its URL below:
              </p>
            </div>
            <button
              type="button"
              disabled={checkingHealth}
              onClick={() => void checkBackendHealth(activeApiBase)}
              className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold transition-all shrink-0 cursor-pointer"
            >
              {checkingHealth ? 'Checking...' : 'Retry Connection'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="url"
              value={apiBaseInput}
              onChange={(e) => setApiBaseInput(e.target.value)}
              placeholder="https://dsa-atlas-java-tracer.onrender.com (leave empty for local npm run dev)"
              className="flex-1 min-w-[260px] rounded-xl bg-[#070b14] border border-white/15 px-3 py-2 text-xs font-mono text-cyan-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={() => {
                const cleaned = apiBaseInput.trim().replace(/\/+$/, '');
                try {
                  if (cleaned) localStorage.setItem(STORAGE_API_URL_KEY, cleaned);
                  else localStorage.removeItem(STORAGE_API_URL_KEY);
                } catch {
                  // Ignore storage errors
                }
                setApiBaseInput(cleaned);
                void checkBackendHealth(cleaned);
              }}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Save &amp; Connect
            </button>
          </div>
        </div>
      )}

      {/* STICKY PLAYBACK DOCK — Always pinned at top while scrolling down through Structures, Recursion Tree & Memory */}
      <div
        className={`sticky ${
          isFullScreen ? 'top-0' : 'top-[70px]'
        } z-20 rounded-2xl p-3 sm:p-3.5 border border-cyan-500/25 bg-[#080e1f]/95 backdrop-blur-2xl shadow-[0_14px_34px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] space-y-2.5`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Large Easy-to-Click Playback Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {isFullScreen && (
              <>
                <button
                  type="button"
                  onClick={exitFullScreen}
                  title="Exit Full Screen and Go Back"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/45 text-xs sm:text-sm font-bold text-rose-100 cursor-pointer transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void runVisualizer()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-60 text-white text-xs sm:text-sm font-bold cursor-pointer transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{loading ? 'Tracing...' : 'Run'}</span>
                </button>
              </>
            )}
            <button
              type="button"
              disabled={steps.length === 0 || stepIdx === 0}
              onPointerDown={warmStepAudio}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-xs sm:text-sm font-semibold text-slate-100 disabled:opacity-40 cursor-pointer transition-all"
              title="Reset to First Step"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              disabled={steps.length === 0 || stepIdx === 0}
              onPointerDown={warmStepAudio}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.max(0, p - 1));
              }}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 text-xs sm:text-sm font-bold text-white disabled:opacity-40 cursor-pointer transition-all"
              title="Previous Step"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={steps.length === 0}
              onPointerDown={warmStepAudio}
              onClick={() => {
                if (stepIdx >= steps.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-extrabold shadow-[0_0_20px_rgba(99,102,241,0.45)] disabled:opacity-40 cursor-pointer transition-all"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              disabled={steps.length === 0 || stepIdx >= steps.length - 1}
              onPointerDown={warmStepAudio}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((p) => Math.min(steps.length - 1, p + 1));
              }}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-xs sm:text-sm font-bold text-cyan-100 disabled:opacity-40 cursor-pointer transition-all"
              title="Next Step"
            >
              Next
            </button>
            <button
              type="button"
              disabled={steps.length === 0 || stepIdx >= steps.length - 1}
              onPointerDown={warmStepAudio}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(steps.length - 1);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-xs sm:text-sm font-semibold text-slate-100 disabled:opacity-40 cursor-pointer transition-all"
              title="Jump to Last Step"
            >
              End
            </button>

            <CurvedSelect
              value={String(speedMs)}
              onChange={(v) => setSpeedMs(Number(v))}
              options={SPEED_OPTIONS}
              searchable={false}
              className="w-[74px]"
            />

            <button
              type="button"
              onClick={() => setFeedbackEnabled((v) => !v)}
              title="Toggle step beep sound & haptic vibration"
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                feedbackEnabled
                  ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                  : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {feedbackEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden md:inline">{feedbackEnabled ? 'Beep + Vibe' : 'Muted'}</span>
            </button>
          </div>

          {/* Global Array Mode Switcher + Live Step Counter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono uppercase text-slate-400">Arrays:</span>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/10">
                {(
                  [
                    { id: 'boxes', label: 'Boxes', Icon: Grid3X3 },
                    { id: 'bars', label: 'Bars', Icon: BarChart3 },
                    { id: 'bars-boxes', label: 'Bars + Boxes', Icon: Columns },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setGlobalArrayDisplay(id);
                      setDisplayOverrides({});
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      globalArrayDisplay === id
                        ? 'bg-cyan-600 text-white shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {steps.length > 0 && (
              <span className="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-xs font-mono text-cyan-200 font-bold shrink-0">
                Step {stepIdx + 1} / {steps.length}
              </span>
            )}

            {!isFullScreen && (
              <button
                type="button"
                onClick={enterFullScreen}
                title="Open Code + Visualizer in Full Screen"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-slate-200 cursor-pointer transition-all"
              >
                <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />
                <span className="hidden sm:inline">Full Screen</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Scrubber + Active Line + Section View Switcher */}
        {steps.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
            <input
              type="range"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={stepIdx}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              className="flex-1 min-w-[160px] accent-cyan-400 cursor-pointer"
            />

            {currentStep && (
              <div
                className={`rounded-xl px-2.5 py-1 border font-mono text-xs flex items-center gap-2 max-w-full lg:max-w-[520px] min-w-0 overflow-hidden ${
                  currentStep.error
                    ? 'bg-rose-950/35 border-rose-400/50 text-rose-200'
                    : 'bg-[#070c1a] border-white/10 text-slate-200'
                }`}
              >
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/35 text-cyan-300 font-bold shrink-0">
                  L{currentStep.line}
                </span>
                <span
                  title={currentStep.code || '(statement)'}
                  className="truncate min-w-0 flex-1"
                >
                  {currentStep.code || '(statement)'}
                </span>
                {currentStep.event && (
                  <span
                    title={currentStep.event}
                    className={`px-1.5 py-0.5 rounded border text-[10px] truncate min-w-0 max-w-[220px] sm:max-w-[270px] shrink ${
                      currentStep.error
                        ? 'bg-rose-500/25 border-rose-400/50 text-rose-100'
                        : currentStep.event.includes('GC Eligible')
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                        : 'bg-emerald-500/20 border-emerald-400/35 text-emerald-200'
                    }`}
                  >
                    {currentStep.event}
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Visuals', Icon: Layers },
                  { id: 'structures', label: 'Structures', Icon: Grid3X3 },
                  {
                    id: 'recursion',
                    label: `Recursion (${trace?.calls?.length || 0})`,
                    Icon: GitFork,
                  },
                  { id: 'memory', label: 'Memory & Heap', Icon: Cpu },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewMode(id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                    viewMode === id
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-white/[0.05] text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {trace?.truncated && (
          <div className="text-[11px] font-mono text-amber-300">
            Note: Execution trace capped at {steps.length} steps for smooth browser rendering.
          </div>
        )}
      </div>

      {/* Main Split Workspace: Left = Editor / Debugger | Right = Structures */}
      <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (4 Cols): Compact Java Editor + Line Debugger + Console */}
        <div className="xl:col-span-4 space-y-4">
          <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden bg-[#070b14]">
            {/* Editor Toolbar */}
            <div className="px-4 py-2.5 bg-white/[0.04] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditorMode('edit')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    editorMode === 'edit'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Edit Code
                </button>
                <button
                  type="button"
                  disabled={steps.length === 0}
                  onClick={() => setEditorMode('trace')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-40 ${
                    editorMode === 'trace'
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Step Highlighter ({steps.length})
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPreset(defaultPreset.id)}
                className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                title="Reset to default preset"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Snippet Test Inputs Bar (for class Solution methods without main) */}
            <div className="px-4 py-2 border-b border-white/10 bg-[#0b1120] flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400 shrink-0">
                Method Args (optional):
              </span>
              <input
                type="text"
                value={testArgs}
                onChange={(e) => setTestArgs(e.target.value)}
                placeholder="e.g. nums = [2, 7, 11, 15], target = 9"
                className="flex-1 min-w-[130px] bg-white/[0.04] border border-white/10 rounded-lg px-2.5 py-1 text-[11px] font-mono text-cyan-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Code Area: Edit vs Live Step Highlight */}
            {editorMode === 'edit' ? (
              <div className="flex max-h-[450px] overflow-auto smooth-scroll bg-[#050811] font-mono text-[11px]">
                <div className="select-none py-2.5 px-2 text-right text-slate-500 bg-[#080d19] border-r border-white/10 shrink-0">
                  {Array.from({ length: sourceLineCount }).map((_, idx) => {
                    const ln = idx + 1;
                    const hasErr = compileErrorLines.has(ln);
                    return (
                      <div
                        key={ln}
                        className={`leading-5 px-1 rounded ${
                          hasErr ? 'bg-rose-500/30 text-rose-200 font-bold' : ''
                        }`}
                        title={compileErrorLines.get(ln)}
                      >
                        {ln}
                      </div>
                    );
                  })}
                </div>
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setCode(nextVal);
                    const matched = CUSTOM_CODE_PRESETS.find((p) => p.id === selectedPresetId);
                    if (matched && matched.code !== nextVal) {
                      setSelectedPresetId('custom-draft');
                    }
                  }}
                  spellCheck={false}
                  rows={Math.max(16, sourceLineCount)}
                  onKeyDown={(e) => {
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      const el = e.currentTarget;
                      const start = el.selectionStart;
                      const end = el.selectionEnd;
                      const next = code.substring(0, start) + '    ' + code.substring(end);
                      setCode(next);
                      setTimeout(() => {
                        el.selectionStart = el.selectionEnd = start + 4;
                      }, 0);
                    }
                  }}
                  className="flex-1 w-full bg-transparent text-slate-100 p-2.5 leading-5 resize-none focus:outline-none min-w-0 whitespace-pre overflow-x-auto"
                />
              </div>
            ) : (
              <div className="max-h-[450px] overflow-auto smooth-scroll bg-[#050811] font-mono text-[11px] py-2">
                {(trace?.sourceLines || code.split(/\r?\n/)).map((lineTxt, idx) => {
                  const ln = idx + 1;
                  const isActive = currentStep?.line === ln;
                  const isCrashLine = currentStep?.error?.line === ln;
                  return (
                    <div
                      key={ln}
                      onClick={() => jumpToLineInEditor(ln)}
                      title="Click to edit line"
                      className={`flex items-start px-2.5 leading-5 cursor-pointer transition-colors ${
                        isCrashLine
                          ? 'bg-rose-500/25 border-l-4 border-rose-400 text-rose-100'
                          : isActive
                          ? 'bg-cyan-500/20 border-l-4 border-cyan-400 text-white font-semibold'
                          : 'hover:bg-white/[0.03] text-slate-300 border-l-4 border-transparent'
                      }`}
                    >
                      <span className="w-8 text-right pr-3 text-slate-500 select-none shrink-0">
                        {ln}
                      </span>
                      <span className="whitespace-pre">{lineTxt || ' '}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Wrapper / Auto-Invoke Notice */}
          {trace?.wrappedSnippet && trace.wrapperNote && (
            <div className="rounded-xl border border-indigo-400/30 bg-indigo-950/25 px-3.5 py-2.5 text-xs text-indigo-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-300 shrink-0" />
              <span>{trace.wrapperNote}</span>
            </div>
          )}

          {/* Compile Errors Card */}
          {trace && !trace.ok && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/25 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-rose-300 text-xs font-bold uppercase tracking-wider">
                <AlertCircle className="w-4 h-4" />
                <span>
                  {trace.stage === 'compile' ? 'Java Compilation Errors Detected' : 'Tracer Error'}
                </span>
              </div>
              {trace.message && <p className="text-xs text-rose-200 font-mono">{trace.message}</p>}
              {(trace.errors || []).map((err, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => jumpToLineInEditor(err.line)}
                  className="w-full text-left rounded-xl bg-black/35 hover:bg-black/50 border border-rose-400/30 p-2.5 text-xs font-mono text-rose-200 transition-colors cursor-pointer"
                >
                  <div className="font-bold text-rose-300">
                    Line {err.line}, Col {err.column}:
                  </div>
                  <div className="mt-0.5 text-slate-200">{err.message}</div>
                </button>
              ))}
            </div>
          )}

          {/* Runtime Crash Alert */}
          {trace?.ok && trace.crash && (
            <div className="rounded-2xl border border-rose-500/45 bg-rose-950/30 p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-rose-300 text-xs font-bold uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Runtime Exception Caught at Line {trace.crash.line}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const crashIdx = steps.findIndex((s) => Boolean(s.error));
                    setStepIdx(crashIdx >= 0 ? crashIdx : Math.max(0, steps.length - 1));
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-[11px] font-mono text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                >
                  Jump to Crash Step
                </button>
              </div>
              <div className="text-xs font-mono text-white font-bold">
                {trace.crash.type}
                {trace.crash.message ? `: ${trace.crash.message}` : ''}
              </div>
              <p className="text-[11px] text-slate-300">
                All steps up to this crash, plus the final stack unwind (GC Eligible), remain inspectable on the timeline.
              </p>
            </div>
          )}

          {/* Timeout Warning Banner */}
          {trace?.ok && trace.timedOut && !trace.crash && (
            <div className="rounded-2xl border border-amber-500/45 bg-amber-950/30 p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-bold uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Execution Timed Out (Possible Infinite Loop)</span>
                </span>
                {steps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setStepIdx(Math.max(0, steps.length - 1))}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-[11px] font-mono text-amber-200 hover:bg-amber-500/30 cursor-pointer"
                  >
                    Jump to Last Step
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-300">
                Execution exceeded the 10-second trace limit and was safely stopped.{' '}
                {steps.length > 0
                  ? `${steps.length} captured steps before the timeout remain inspectable on the timeline.`
                  : 'Check for infinite loops (e.g. while (true)) or missing base cases.'}
              </p>
            </div>
          )}

          {/* Live Console Output */}
          <div className="glass-panel rounded-2xl border border-white/10 p-4 space-y-2 bg-[#070b14]">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-slate-300">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Console Output (at current step)</span>
              </span>
              {trace?.durationMs !== undefined && (
                <span className="text-[11px] font-mono text-slate-400">
                  Traced in {trace.durationMs}ms
                </span>
              )}
            </div>
            <pre className="rounded-xl bg-black/45 border border-white/10 p-3 text-xs font-mono text-emerald-300 min-h-[56px] max-h-[140px] overflow-auto whitespace-pre-wrap">
              {currentStep
                ? currentStep.stdout || '(no console output printed at this step yet)'
                : trace?.stdout || '(click Run & Visualize to execute)'}
            </pre>
            {trace?.stderr && (
              <pre className="rounded-xl bg-rose-950/30 border border-rose-400/30 p-2.5 text-xs font-mono text-rose-200 overflow-auto whitespace-pre-wrap">
                {trace.stderr}
              </pre>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (8 Cols): Wide Active Structures Canvas */}
        <div className="xl:col-span-8 space-y-4">
          {/* Empty State / Structure Capabilities Overview */}
          {!currentStep && !loading && (
            <div className="glass-panel rounded-2xl p-6 border border-white/10 space-y-5">
              <div className="text-center space-y-2 pt-2">
                <Code2 className="w-8 h-8 text-cyan-400 mx-auto" />
                <div className="text-sm sm:text-base font-bold text-white">
                  Ready to Visualize Your Java Code
                </div>
                <p className="text-xs text-slate-400 max-w-lg mx-auto">
                  Click <strong className="text-cyan-300">Run &amp; Visualize</strong> above to trace your program line by line, debug errors, and inspect live memory frames.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-left text-xs">
                {[
                  { title: 'Arrays & Sorting', desc: 'Switch between Boxes, Bars, and Bars + Boxes with pointer arrows & swap arcs.' },
                  { title: 'Recursion Tree', desc: 'Captures every recursive call node, arguments, return values, and Memo Hits.' },
                  { title: 'Linked Lists & Trees', desc: 'Auto-renders ListNode chains & TreeNode hierarchies with next/prev/left/right arrows.' },
                  { title: 'Graphs & BFS/DFS', desc: 'Graphs adjacency maps, 2D matrices, Queue channels, and visited[] state.' },
                  { title: '2D DP & Matrices', desc: 'Highlights active (r, c) cursors, transition cells, and maze grids.' },
                  { title: 'Memory & Crash Replay', desc: 'Live Call Stack <-> Heap SVG reference arrows plus runtime crash time-travel.' },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl p-3 bg-white/[0.03] border border-white/10 space-y-1"
                  >
                    <div className="font-bold text-cyan-300">{item.title}</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Data Structures Canvas (right beside Editor + Console) */}
          {currentStep && (viewMode === 'all' || viewMode === 'structures') && (
            <StructureVisualizers
              step={currentStep}
              prevStep={prevStep}
              sourceCode={code}
              globalArrayDisplay={globalArrayDisplay}
              lensOverrides={lensOverrides}
              displayOverrides={displayOverrides}
              onChangeLens={(id, lens) =>
                setLensOverrides((prev) => ({ ...prev, [id]: lens }))
              }
              onChangeDisplay={(id, mode) =>
                setDisplayOverrides((prev) => ({ ...prev, [id]: mode }))
              }
            />
          )}
        </div>
      </div>

      {/* FULL-WIDTH LOWER STAGE: Recursion Tree & Live Memory + Refs -> Heap (zero empty side space) */}
      {currentStep && (
        <div className="space-y-5">
          {(viewMode === 'recursion' || (viewMode === 'all' && hasRecursionCalls)) &&
            trace?.calls && (
              <RecursionTreePanel
                calls={trace.calls}
                currentStep={stepIdx}
                activeCallId={currentStep.activeCallId}
                onJumpToStep={(target) => {
                  setIsPlaying(false);
                  setStepIdx(Math.max(0, Math.min(steps.length - 1, target)));
                }}
              />
            )}

          {(viewMode === 'all' || viewMode === 'memory') && (
            <MemoryConnectorsPanel step={currentStep} summary={trace?.summary} />
          )}
        </div>
      )}
    </div>
  );
};
