import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleVisualizerApiRequest } from './visualizer-api.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath.startsWith('/api/java-')) {
    const handled = await handleVisualizerApiRequest(req, res);
    if (handled) return;
  }

  if (urlPath === '/healthz') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.statusCode = 200;
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(JSON.stringify({ ok: true, service: 'dsa-atlas-java-tracer' }));
    return;
  }

  // API-only container mode (when frontend is deployed separately on Vercel)
  if (!fs.existsSync(DIST_DIR)) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.statusCode = urlPath === '/' ? 200 : 404;
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(
      JSON.stringify({
        service: 'DSA Atlas Java Tracer API',
        endpoints: ['/api/java-health', '/api/java-visualize', '/healthz'],
        note: 'Static frontend is served separately (e.g. Vercel). Set VITE_JAVA_API_URL to this origin.',
      })
    );
    return;
  }

  const safeRel = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  let target = path.join(DIST_DIR, safeRel === '/' || safeRel === '\\' ? 'index.html' : safeRel);

  if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(target).toLowerCase();
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  fs.createReadStream(target).pipe(res);
});

server.listen(PORT, HOST, () => {
  const mode = fs.existsSync(DIST_DIR) ? 'Full-stack (Frontend + Java Tracer)' : 'API-only (Java Tracer Backend)';
  console.log(`DSA Atlas server [${mode}] listening on http://${HOST}:${PORT}`);
});
