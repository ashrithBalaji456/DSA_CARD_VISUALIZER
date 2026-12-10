import fs from 'fs';
import path from 'path';
import { execFileSync, spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TRACER_DIR = path.resolve(__dirname, 'java-tracer');
const TRACER_SRC = path.join(TRACER_DIR, 'JavaTracer.java');
const TRACER_BIN = path.join(TRACER_DIR, 'bin');
const TRACER_CLASS = path.join(TRACER_BIN, 'JavaTracer.class');

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '*')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const MAX_CONCURRENT = Math.max(1, Number(process.env.MAX_CONCURRENT_TRACES || 3));
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = Math.max(5, Number(process.env.RATE_LIMIT_PER_MIN || 30));

let cachedHealth = null;
let activeTraces = 0;
const ipHits = new Map();

const MONITOR_ORIGINS = new Set([
  'https://uptimerobot.com',
  'https://dashboard.uptimerobot.com',
  'https://stats.uptimerobot.com',
]);

function applyCors(req, res, urlPath = '') {
  const origin = String(req.headers?.origin || '').trim().replace(/\/+$/, '');
  const isHealthEndpoint = urlPath === '/api/java-health' || urlPath === '/healthz';
  if (ALLOWED_ORIGINS.includes('*') || isHealthEndpoint) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (origin && (ALLOWED_ORIGINS.includes(origin) || MONITOR_ORIGINS.has(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function ensureTracerCompiled() {
  if (cachedHealth && cachedHealth.ok && fs.existsSync(TRACER_CLASS)) {
    return cachedHealth;
  }
  try {
    const versionOut = execFileSync('javac', ['-version'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();

    const srcStat = fs.statSync(TRACER_SRC);
    const needCompile =
      !fs.existsSync(TRACER_CLASS) || fs.statSync(TRACER_CLASS).mtimeMs < srcStat.mtimeMs;

    if (needCompile) {
      fs.mkdirSync(TRACER_BIN, { recursive: true });
      execFileSync('javac', ['-d', TRACER_BIN, TRACER_SRC], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    }

    cachedHealth = {
      ok: true,
      jdkVersion: versionOut.replace(/^javac\s+/i, ''),
      supportedReleases: ['auto', '8', '11', '17', '21', '22'],
    };
    return cachedHealth;
  } catch (err) {
    return {
      ok: false,
      jdkVersion: null,
      supportedReleases: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large (max 1MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

let daemonProc = null;
let daemonLineBuffer = '';
let daemonQueue = Promise.resolve();
let activePending = null;

function killDaemon() {
  if (daemonProc) {
    try {
      daemonProc.kill('SIGKILL');
    } catch {
      // Ignore
    }
    daemonProc = null;
  }
  daemonLineBuffer = '';
}

process.once('exit', killDaemon);
process.once('SIGINT', () => {
  killDaemon();
  process.exit(0);
});
process.once('SIGTERM', () => {
  killDaemon();
  process.exit(0);
});

function getOrStartDaemon() {
  if (daemonProc && daemonProc.exitCode === null && !daemonProc.killed) {
    return daemonProc;
  }
  const child = spawn(
    'java',
    ['-Djava.net.preferIPv4Stack=true', '-XX:+UseSerialGC', '-XX:+TieredCompilation', '-XX:TieredStopAtLevel=1', '-Xmx112m', '-cp', TRACER_BIN, 'JavaTracer', '--daemon'],
    { stdio: ['pipe', 'pipe', 'pipe'] }
  );
  daemonLineBuffer = '';

  child.stdout.on('data', (chunk) => {
    daemonLineBuffer += chunk.toString('utf8');
    let nl = daemonLineBuffer.indexOf('\n');
    while (nl !== -1) {
      const line = daemonLineBuffer.slice(0, nl).trim();
      daemonLineBuffer = daemonLineBuffer.slice(nl + 1);
      if (line && activePending) {
        const resolver = activePending;
        activePending = null;
        resolver.resolve(line);
      }
      nl = daemonLineBuffer.indexOf('\n');
    }
  });

  child.stderr.on('data', (chunk) => {
    const errText = chunk.toString('utf8').trim();
    if (errText && activePending && errText.includes('Exception in thread')) {
      const resolver = activePending;
      activePending = null;
      resolver.reject(new Error(errText));
    }
  });

  child.on('close', () => {
    daemonProc = null;
    if (activePending) {
      const resolver = activePending;
      activePending = null;
      resolver.reject(new Error('JavaTracer daemon exited unexpectedly.'));
    }
  });

  daemonProc = child;
  return child;
}

function runJavaTracer(payload) {
  const health = ensureTracerCompiled();
  if (!health.ok) {
    return Promise.resolve({
      ok: false,
      stage: 'environment',
      message: `Java JDK compiler/JDI unavailable: ${health.error || 'Unknown error'}`,
      errors: [],
    });
  }

  const runJob = () =>
    new Promise((resolve) => {
      let timer = null;
      try {
        const proc = getOrStartDaemon();
        const requestLine = JSON.stringify(payload).replace(/[\r\n]/g, ' ') + '\n';

        const p = new Promise((resLine, rejLine) => {
          activePending = { resolve: resLine, reject: rejLine };
          timer = setTimeout(() => {
            if (activePending) {
              activePending = null;
              killDaemon();
              rejLine(new Error('Java tracer timed out after 22s.'));
            }
          }, 22_000);
          proc.stdin.write(requestLine);
        });

        p.then((line) => {
          if (timer) clearTimeout(timer);
          try {
            resolve(JSON.parse(line));
          } catch {
            resolve({
              ok: false,
              stage: 'internal',
              message: 'Failed to parse tracer output: ' + line.slice(0, 300),
              errors: [],
            });
          }
        }).catch((err) => {
          if (timer) clearTimeout(timer);
          const msg = err instanceof Error ? err.message : String(err);
          resolve({
            ok: false,
            stage: msg.includes('timed out') ? 'timeout' : 'internal',
            message: msg,
            errors: [],
          });
        });
      } catch (err) {
        if (timer) clearTimeout(timer);
        killDaemon();
        resolve({
          ok: false,
          stage: 'internal',
          message: err instanceof Error ? err.message : String(err),
          errors: [],
        });
      }
    });

  const next = daemonQueue.then(runJob, runJob);
  daemonQueue = next.catch(() => {});
  return next;
}

export async function handleVisualizerApiRequest(req, res) {
  const url = (req.url || '').split('?')[0];
  applyCors(req, res, url);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return true;
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (url === '/api/java-health' && (req.method === 'GET' || req.method === 'HEAD')) {
    const status = ensureTracerCompiled();
    if (status.ok) {
      getOrStartDaemon();
    }
    res.statusCode = 200;
    if (req.method === 'HEAD') {
      res.end();
      return true;
    }
    res.end(
      JSON.stringify({
        ...status,
        activeTraces,
        maxConcurrent: MAX_CONCURRENT,
      })
    );
    return true;
  }

  if (url === '/api/java-visualize' && req.method === 'POST') {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.statusCode = 429;
      res.end(
        JSON.stringify({
          ok: false,
          stage: 'rate_limit',
          message: 'Too many trace requests. Please wait a few seconds and try again.',
          errors: [],
        })
      );
      return true;
    }

    if (activeTraces >= MAX_CONCURRENT) {
      res.statusCode = 429;
      res.end(
        JSON.stringify({
          ok: false,
          stage: 'busy',
          message: 'Java Tracer runner is currently busy with other executions. Retry in a moment.',
          errors: [],
        })
      );
      return true;
    }

    activeTraces += 1;
    try {
      const body = await readJsonBody(req);
      const result = await runJavaTracer({
        code: typeof body.code === 'string' ? body.code : '',
        javaVersion: typeof body.javaVersion === 'string' ? body.javaVersion : 'auto',
        testArgs: typeof body.testArgs === 'string' ? body.testArgs : '',
        maxSteps: body.maxSteps ? String(body.maxSteps) : '1500',
      });
      res.statusCode = 200;
      res.end(JSON.stringify(result));
    } catch (err) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({
          ok: false,
          stage: 'request',
          message: err instanceof Error ? err.message : String(err),
          errors: [],
        })
      );
    } finally {
      activeTraces = Math.max(0, activeTraces - 1);
    }
    return true;
  }

  return false;
}
