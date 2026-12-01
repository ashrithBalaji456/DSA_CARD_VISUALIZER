const fs = require('fs');
const path = require('path');

// Crisp dark-badge SVG favicon with glowing cyan-to-indigo algorithm compass/graph icon
// Works both over http://localhost and when opened directly via file://
const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#060913"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22d3ee"/><stop offset="55%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="16" fill="url(#bg)" stroke="url(#g)" stroke-width="3.5"/><path d="M20 42 L32 18 L44 42" fill="none" stroke="url(#g)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><line x1="20" y1="42" x2="44" y2="42" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" opacity="0.55"/><circle cx="32" cy="18" r="5.5" fill="#22d3ee"/><circle cx="20" cy="42" r="5.5" fill="#6366f1"/><circle cx="44" cy="42" r="5.5" fill="#a855f7"/></svg>`;

const DATA_URI = `data:image/svg+xml,${encodeURIComponent(ICON_SVG)}`;
const FAVICON_TAG = `<link rel="icon" type="image/svg+xml" href="${DATA_URI}" />`;

const ARROW_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" style="width:14px;height:14px;color:#22d3ee;flex-shrink:0;"><path fill-rule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clip-rule="evenodd"/></svg>`;

const BACK_BUTTON_HTML = `<a href="/" class="px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 border border-white/15 hover:border-cyan-400/50 bg-white/10 hover:bg-white/15 shrink-0 transition-all" title="Return to DSA Atlas Library">${ARROW_SVG}<span>Back</span></a>`;

function ensureBackButton(content) {
  // Upgrade any previously injected FontAwesome-dependent Back button to self-contained SVG
  const injectedRegex = /<a\s+href=["']\/["'][^>]*title=["']Return to DSA Atlas Library["'][^>]*>[\s\S]*?<\/a>/i;
  if (injectedRegex.test(content)) {
    if (content.includes('fa-arrow-left')) {
      const isFloating = /position:\s*fixed/i.test(content.match(injectedRegex)[0]);
      const replacement = isFloating
        ? `<a href="/" style="position:fixed;top:14px;right:14px;z-index:9999;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;background:rgba(15,23,42,0.85);color:#e2e8f0;border:1px solid rgba(56,189,248,0.45);font-size:12px;font-weight:600;text-decoration:none;backdrop-filter:blur(12px);" title="Return to DSA Atlas Library">${ARROW_SVG}<span>Back</span></a>`
        : BACK_BUTTON_HTML;
      content = content.replace(injectedRegex, replacement);
      return { content, added: true };
    }
    return { content, added: false };
  }

  if (/href=["']\/["']/i.test(content)) {
    return { content, added: false };
  }

  if (/<button\s+[^>]*id=["'](?:btnAudio|soundToggleBtn)["']/i.test(content)) {
    content = content.replace(
      /(<button\s+[^>]*id=["'](?:btnAudio|soundToggleBtn)["'])/i,
      `${BACK_BUTTON_HTML}\n          $1`
    );
    return { content, added: true };
  }

  if (/<body[^>]*>/i.test(content)) {
    const floatingBtn = `<a href="/" style="position:fixed;top:14px;right:14px;z-index:9999;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;background:rgba(15,23,42,0.85);color:#e2e8f0;border:1px solid rgba(56,189,248,0.45);font-size:12px;font-weight:600;text-decoration:none;backdrop-filter:blur(12px);" title="Return to DSA Atlas Library">${ARROW_SVG}<span>Back</span></a>`;
    content = content.replace(/(<body[^>]*>)/i, `$1\n  ${floatingBtn}`);
    return { content, added: true };
  }

  return { content, added: false };
}

function upsertFavicon(filePath, isVisualizer = false) {
  let content = fs.readFileSync(filePath, 'utf8');
  const existingIconRegex = /<link\s+[^>]*rel=["'](?:shortcut\s+)?icon["'][^>]*>\s*/gi;

  if (existingIconRegex.test(content)) {
    content = content.replace(existingIconRegex, '');
  }

  if (/<\/title>/i.test(content)) {
    content = content.replace(/<\/title>/i, `</title>\n  ${FAVICON_TAG}`);
  } else if (/<\/head>/i.test(content)) {
    content = content.replace(/<\/head>/i, `  ${FAVICON_TAG}\n</head>`);
  } else {
    return { ok: false, backAdded: false };
  }

  let backAdded = false;
  if (isVisualizer) {
    const res = ensureBackButton(content);
    content = res.content;
    backAdded = res.added;
  }

  fs.writeFileSync(filePath, content, 'utf8');
  return { ok: true, backAdded };
}

const rootDir = path.join(__dirname, '..');
const visualizersDir = path.join(rootDir, 'public', 'visualizers');
const files = fs.readdirSync(visualizersDir).filter((f) => f.endsWith('.html'));

let updated = 0;
let backAddedCount = 0;
for (const file of files) {
  const res = upsertFavicon(path.join(visualizersDir, file), true);
  if (res.ok) updated++;
  if (res.backAdded) backAddedCount++;
}

const indexRes = upsertFavicon(path.join(rootDir, 'index.html'), false);
console.log(`Updated favicons: ${updated}/${files.length} visualizers (added Back button to ${backAddedCount}), index.html=${indexRes.ok}`);
