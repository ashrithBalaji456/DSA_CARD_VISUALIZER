/**
 * DSA Atlas Shared Visualizer UI Enhancements
 * 1. Upgrades native <select> elements into curved glassmorphic dropdowns
 *    while preserving the underlying <select> DOM node, ID, value, options,
 *    and 'change' events for full script & accessibility compatibility.
 * 2. Provides strict integer-list validation helpers with a clean curved
 *    inline/floating alert banner so malformed tokens are never silently dropped.
 */
(function () {
  if (window.__dsaUiEnhanced) return;
  window.__dsaUiEnhanced = true;

  // --- 1. Inject Shared Styles ---
  const STYLE_ID = 'dsa-curved-ui-styles';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .dsa-cselect-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        vertical-align: middle;
        max-width: 100%;
        min-width: 0;
      }
      .dsa-cselect-native {
        position: absolute !important;
        inset: 0 !important;
        width: 1px !important;
        height: 1px !important;
        opacity: 0 !important;
        pointer-events: none !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        overflow: hidden !important;
      }
      .dsa-cselect-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        min-height: 34px;
        padding: 6px 11px 6px 13px;
        border-radius: 12px;
        background: rgba(13, 19, 36, 0.88);
        border: 1px solid rgba(148, 163, 184, 0.24);
        color: #e2e8f0;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        line-height: 1.25;
        text-align: left;
        cursor: pointer;
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06);
        transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
        box-sizing: border-box;
      }
      .dsa-cselect-trigger:hover {
        border-color: rgba(56, 189, 248, 0.45);
        background: rgba(15, 23, 42, 0.96);
      }
      .dsa-cselect-trigger:focus-visible,
      .dsa-cselect-trigger[aria-expanded="true"] {
        outline: none;
        border-color: rgba(56, 189, 248, 0.72);
        box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.18), 0 6px 20px rgba(0, 0, 0, 0.4);
      }
      .dsa-cselect-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        flex: 1 1 auto;
        min-width: 0;
      }
      .dsa-cselect-chevron {
        width: 14px;
        height: 14px;
        flex: 0 0 auto;
        color: #94a3b8;
        transition: transform 0.18s ease, color 0.16s ease;
      }
      .dsa-cselect-trigger[aria-expanded="true"] .dsa-cselect-chevron {
        transform: rotate(180deg);
        color: #38bdf8;
      }
      .dsa-cselect-menu {
        position: fixed;
        z-index: 2147483640;
        min-width: 220px;
        max-width: min(520px, calc(100vw - 16px));
        max-height: min(320px, calc(100vh - 24px));
        overflow-y: auto;
        padding: 6px;
        border-radius: 16px;
        background: rgba(11, 17, 33, 0.96);
        border: 1px solid rgba(148, 163, 184, 0.22);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
        box-sizing: border-box;
      }
      .dsa-cselect-menu::-webkit-scrollbar {
        width: 6px;
      }
      .dsa-cselect-menu::-webkit-scrollbar-thumb {
        background: rgba(148, 163, 184, 0.35);
        border-radius: 999px;
      }
      .dsa-cselect-option {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        padding: 8px 11px;
        margin: 1px 0;
        border: 0;
        border-radius: 10px;
        background: transparent;
        color: #cbd5e1;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        line-height: 1.35;
        text-align: left;
        cursor: pointer;
        transition: background-color 0.12s ease, color 0.12s ease;
        box-sizing: border-box;
      }
      .dsa-cselect-option:hover,
      .dsa-cselect-option.is-active {
        background: rgba(56, 189, 248, 0.14);
        color: #f8fafc;
      }
      .dsa-cselect-option.is-selected {
        background: rgba(56, 189, 248, 0.2);
        color: #7dd3fc;
        font-weight: 600;
      }
      .dsa-cselect-option-text {
        flex: 1 1 auto;
        white-space: normal;
        word-break: break-word;
      }
      .dsa-cselect-check {
        width: 14px;
        height: 14px;
        flex: 0 0 auto;
        color: #38bdf8;
      }
      .dsa-input-error-popover {
        position: fixed;
        z-index: 2147483641;
        max-width: min(420px, calc(100vw - 24px));
        padding: 8px 12px;
        border-radius: 12px;
        background: rgba(69, 10, 25, 0.94);
        border: 1px solid rgba(251, 113, 133, 0.55);
        color: #fecdd3;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11.5px;
        line-height: 1.4;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .dsa-input-error-ring {
        outline: 2px solid rgba(251, 113, 133, 0.72) !important;
        outline-offset: 1px;
        border-color: rgba(251, 113, 133, 0.75) !important;
      }
      /* Ensure rounded select inside bare wrappers looks crisp even before JS upgrade */
      select {
        border-radius: 12px;
      }
    `;
    document.head.appendChild(style);
  }

  // --- 2. Strict Integer Validation + Error Popover Helper ---
  let activeErrorEl = null;
  let activeErrorInput = null;
  let errorHideTimer = null;

  function clearInputError() {
    if (errorHideTimer) {
      clearTimeout(errorHideTimer);
      errorHideTimer = null;
    }
    if (activeErrorEl) {
      activeErrorEl.remove();
      activeErrorEl = null;
    }
    if (activeErrorInput) {
      activeErrorInput.classList.remove('dsa-input-error-ring');
      activeErrorInput = null;
    }
  }

  function showInputError(message, inputEl) {
    clearInputError();
    const pop = document.createElement('div');
    pop.className = 'dsa-input-error-popover';
    pop.setAttribute('role', 'alert');
    pop.setAttribute('aria-live', 'assertive');
    pop.textContent = message;
    document.body.appendChild(pop);
    activeErrorEl = pop;

    if (inputEl && inputEl.getBoundingClientRect) {
      activeErrorInput = inputEl;
      inputEl.classList.add('dsa-input-error-ring');
      const rect = inputEl.getBoundingClientRect();
      const popRect = pop.getBoundingClientRect();
      let top = rect.bottom + 6;
      if (top + popRect.height > window.innerHeight - 10) {
        top = Math.max(10, rect.top - popRect.height - 6);
      }
      let left = rect.left;
      if (left + popRect.width > window.innerWidth - 12) {
        left = Math.max(12, window.innerWidth - popRect.width - 12);
      }
      pop.style.top = top + 'px';
      pop.style.left = Math.max(12, left) + 'px';
      const onFix = () => {
        clearInputError();
        inputEl.removeEventListener('input', onFix);
      };
      inputEl.addEventListener('input', onFix);
    } else {
      pop.style.top = '16px';
      pop.style.right = '16px';
    }

    errorHideTimer = setTimeout(clearInputError, 6000);
  }

  function parseIntListStrict(raw, opts) {
    const o = opts || {};
    const label = o.label || 'array';
    const minLen = typeof o.minLen === 'number' ? o.minLen : 1;
    const inputEl = o.inputEl || null;
    const allowWhitespaceSep = !!o.allowWhitespaceSep;
    const trimmed = String(raw ?? '').trim();

    if (trimmed === '') {
      if (o.allowEmpty) return [];
      showInputError(`Enter at least ${minLen} integer${minLen === 1 ? '' : 's'} for ${label}.`, inputEl);
      return null;
    }

    const tokens = allowWhitespaceSep
      ? (trimmed.includes(',') ? trimmed.split(',') : trimmed.split(/\s+/))
      : trimmed.split(',');
    const values = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i].trim();
      if (token === '') {
        showInputError(`Empty entry at position ${i + 1} in ${label}. Remove extra or trailing commas.`, inputEl);
        return null;
      }
      if (!/^-?\d+$/.test(token)) {
        showInputError(`Invalid integer "${token}" at position ${i + 1} in ${label}. Use whole numbers only.`, inputEl);
        return null;
      }
      const num = Number(token);
      if (!Number.isSafeInteger(num)) {
        showInputError(`Integer "${token}" at position ${i + 1} in ${label} is out of safe range.`, inputEl);
        return null;
      }
      if (typeof o.minVal === 'number' && num < o.minVal) {
        showInputError(`Value ${num} at position ${i + 1} in ${label} must be >= ${o.minVal}.`, inputEl);
        return null;
      }
      if (typeof o.maxVal === 'number' && num > o.maxVal) {
        showInputError(`Value ${num} at position ${i + 1} in ${label} must be <= ${o.maxVal}.`, inputEl);
        return null;
      }
      values.push(num);
    }

    if (values.length < minLen) {
      showInputError(`Enter at least ${minLen} integer${minLen === 1 ? '' : 's'} for ${label}.`, inputEl);
      return null;
    }

    clearInputError();
    return values;
  }

  function parseIntStrict(raw, opts) {
    const o = opts || {};
    const label = o.label || 'value';
    const inputEl = o.inputEl || null;
    const trimmed = String(raw ?? '').trim();
    if (trimmed === '') {
      showInputError(`Enter a whole number for ${label}.`, inputEl);
      return null;
    }
    if (!/^-?\d+$/.test(trimmed)) {
      showInputError(`Invalid integer "${trimmed}" for ${label}. Use a whole number.`, inputEl);
      return null;
    }
    const num = Number(trimmed);
    if (!Number.isSafeInteger(num)) {
      showInputError(`${label} "${trimmed}" is out of safe range.`, inputEl);
      return null;
    }
    if (typeof o.minVal === 'number' && num < o.minVal) {
      showInputError(`${label} must be >= ${o.minVal}.`, inputEl);
      return null;
    }
    if (typeof o.maxVal === 'number' && num > o.maxVal) {
      showInputError(`${label} must be <= ${o.maxVal}.`, inputEl);
      return null;
    }
    clearInputError();
    return num;
  }

  window.__dsaShowInputError = showInputError;
  window.__dsaClearInputError = clearInputError;
  window.__dsaParseIntList = parseIntListStrict;
  window.__dsaParseInt = parseIntStrict;

  // --- 3. Curved Glassmorphic Select Upgrader ---
  let openMenuState = null;

  function closeOpenMenu(returnFocus) {
    if (!openMenuState) return;
    const st = openMenuState;
    openMenuState = null;
    st.menu.remove();
    st.trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', st.onOutside, true);
    document.removeEventListener('keydown', st.onKey, true);
    window.removeEventListener('resize', st.onReposition);
    window.removeEventListener('scroll', st.onReposition, true);
    if (returnFocus) st.trigger.focus();
  }

  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.dsaCurved === '1') return;
    if (selectEl.multiple || (selectEl.size && selectEl.size > 1)) return;
    selectEl.dataset.dsaCurved = '1';

    const wrap = document.createElement('div');
    wrap.className = 'dsa-cselect-wrap';
    // Match parent sizing intent cleanly
    const parent = selectEl.parentNode;
    if (!parent) return;

    const cs = window.getComputedStyle(selectEl);
    const widthStyle = selectEl.className.includes('w-full') ? '100%' : null;
    if (widthStyle) wrap.style.width = '100%';
    else if (cs.maxWidth && cs.maxWidth !== 'none') {
      wrap.style.maxWidth = cs.maxWidth;
    }
    // Preserve flex shrink/grow hints gently
    if (/\bflex-1\b/.test(selectEl.className)) wrap.style.flex = '1 1 0%';
    else if (/\bflex-grow\b/.test(selectEl.className)) wrap.style.flexGrow = '1';
    if (/\bmin-w-0\b/.test(selectEl.className)) wrap.style.minWidth = '0';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'dsa-cselect-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (selectEl.getAttribute('aria-label')) {
      trigger.setAttribute('aria-label', selectEl.getAttribute('aria-label'));
    }

    const labelSpan = document.createElement('span');
    labelSpan.className = 'dsa-cselect-label';
    trigger.appendChild(labelSpan);

    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('viewBox', '0 0 20 20');
    chevron.setAttribute('fill', 'none');
    chevron.setAttribute('stroke', 'currentColor');
    chevron.setAttribute('stroke-width', '2');
    chevron.setAttribute('stroke-linecap', 'round');
    chevron.setAttribute('stroke-linejoin', 'round');
    chevron.classList.add('dsa-cselect-chevron');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M6 8l4 4 4-4');
    chevron.appendChild(path);
    trigger.appendChild(chevron);

    // Sync accent border tone from original select when clearly tinted
    if (/\btext-(emerald|amber|purple|rose|indigo|blue|cyan)-\d+/.test(selectEl.className)) {
      const m = selectEl.className.match(/\btext-((?:emerald|amber|purple|rose|indigo|blue|cyan)-\d+)\b/);
      if (m) trigger.style.color = '';
      if (m && m[1].startsWith('emerald')) labelSpan.style.color = '#a7f3d0';
      else if (m && m[1].startsWith('amber')) labelSpan.style.color = '#fde68a';
      else if (m && m[1].startsWith('purple')) labelSpan.style.color = '#ddd6fe';
      else if (m && m[1].startsWith('rose')) labelSpan.style.color = '#fecdd3';
      else if (m && m[1].startsWith('indigo')) labelSpan.style.color = '#c7d2fe';
      else if (m && m[1].startsWith('blue')) labelSpan.style.color = '#bfdbfe';
      else if (m && m[1].startsWith('cyan')) labelSpan.style.color = '#a5f3fc';
    }

    // Wrap select without breaking sibling layout
    parent.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);
    selectEl.classList.add('dsa-cselect-native');
    selectEl.tabIndex = -1;
    selectEl.setAttribute('aria-hidden', 'true');
    wrap.appendChild(trigger);

    function syncLabel() {
      const opt = selectEl.options[selectEl.selectedIndex];
      const text = opt ? opt.textContent.trim() : '';
      labelSpan.textContent = text || 'Select...';
      trigger.title = text;
    }

    function positionMenu(menu) {
      const rect = trigger.getBoundingClientRect();
      const desiredMin = Math.max(rect.width, 220);
      menu.style.minWidth = Math.min(desiredMin, window.innerWidth - 16) + 'px';
      menu.style.maxWidth = Math.min(540, window.innerWidth - 16) + 'px';

      const mRect = menu.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - 10;
      const spaceAbove = rect.top - 10;
      let top = rect.bottom + 6;
      if (spaceBelow < Math.min(mRect.height, 200) && spaceAbove > spaceBelow) {
        top = Math.max(8, rect.top - mRect.height - 6);
      }
      let left = rect.left;
      if (left + mRect.width > window.innerWidth - 8) {
        left = Math.max(8, rect.right - mRect.width);
      }
      menu.style.top = Math.max(8, top) + 'px';
      menu.style.left = Math.max(8, left) + 'px';
    }

    function openMenu() {
      closeOpenMenu(false);
      const menu = document.createElement('div');
      menu.className = 'dsa-cselect-menu';
      menu.setAttribute('role', 'listbox');

      let activeIdx = Math.max(0, selectEl.selectedIndex);
      const optBtns = [];

      Array.from(selectEl.options).forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dsa-cselect-option';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', idx === selectEl.selectedIndex ? 'true' : 'false');
        if (idx === selectEl.selectedIndex) btn.classList.add('is-selected');
        if (opt.disabled) btn.disabled = true;

        const txt = document.createElement('span');
        txt.className = 'dsa-cselect-option-text';
        txt.textContent = opt.textContent.trim();
        btn.appendChild(txt);

        if (idx === selectEl.selectedIndex) {
          const check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          check.setAttribute('viewBox', '0 0 20 20');
          check.setAttribute('fill', 'none');
          check.setAttribute('stroke', 'currentColor');
          check.setAttribute('stroke-width', '2.2');
          check.setAttribute('stroke-linecap', 'round');
          check.setAttribute('stroke-linejoin', 'round');
          check.classList.add('dsa-cselect-check');
          const cpath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          cpath.setAttribute('d', 'M5 10.5l3.2 3.2L15 7');
          check.appendChild(cpath);
          btn.appendChild(check);
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          selectEl.selectedIndex = idx;
          selectEl.value = opt.value;
          syncLabel();
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
          closeOpenMenu(true);
        });
        btn.addEventListener('mouseenter', () => {
          setActive(idx);
        });
        menu.appendChild(btn);
        optBtns.push(btn);
      });

      function setActive(idx) {
        optBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
        activeIdx = idx;
        if (optBtns[idx] && optBtns[idx].scrollIntoView) {
          optBtns[idx].scrollIntoView({ block: 'nearest' });
        }
      }

      document.body.appendChild(menu);
      positionMenu(menu);
      setActive(activeIdx);
      trigger.setAttribute('aria-expanded', 'true');

      const onOutside = (e) => {
        if (!menu.contains(e.target) && !trigger.contains(e.target)) {
          closeOpenMenu(false);
        }
      };
      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeOpenMenu(true);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          e.stopPropagation();
          setActive((activeIdx + 1) % optBtns.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          e.stopPropagation();
          setActive((activeIdx - 1 + optBtns.length) % optBtns.length);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          if (optBtns[activeIdx]) optBtns[activeIdx].click();
        }
      };
      const onReposition = () => positionMenu(menu);

      document.addEventListener('mousedown', onOutside, true);
      document.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', onReposition);
      window.addEventListener('scroll', onReposition, true);
      openMenuState = { menu, trigger, onOutside, onKey, onReposition };
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (openMenuState && openMenuState.trigger === trigger) {
        closeOpenMenu(false);
      } else {
        openMenu();
      }
    });

    selectEl.addEventListener('change', syncLabel);

    // Watch for programmatic option updates
    const mo = new MutationObserver(syncLabel);
    mo.observe(selectEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['selected'] });

    // Intercept programmatic .value = ... writes so custom trigger stays synced
    const valDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    if (valDesc && valDesc.set && valDesc.get) {
      Object.defineProperty(selectEl, 'value', {
        configurable: true,
        get() { return valDesc.get.call(this); },
        set(v) {
          valDesc.set.call(this, v);
          syncLabel();
        }
      });
    }

    syncLabel();
  }

  function enhanceAll() {
    document.querySelectorAll('select').forEach(enhanceSelect);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceAll);
  } else {
    enhanceAll();
  }

  // Also enhance selects inserted later by JS
  const bodyMo = new MutationObserver(() => {
    enhanceAll();
  });
  if (document.body) {
    bodyMo.observe(document.body, { childList: true, subtree: true });
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      bodyMo.observe(document.body, { childList: true, subtree: true });
    });
  }

  // --- 4. Persistent Global Full Screen Toggle & Consistent Header Back Button ---
  function createBackElement(closeHandler) {
    const a = document.createElement('a');
    a.id = 'dsa-header-back-btn';
    a.href = '/';
    a.title = 'Return to DSA Atlas Library';
    a.setAttribute('aria-label', 'Return to DSA Atlas Library');
    a.innerHTML = '<svg viewBox="0 0 20 20" fill="currentColor" style="width:14px;height:14px;color:#38bdf8;flex-shrink:0;"><path fill-rule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clip-rule="evenodd"/></svg><span>Back</span>';
    a.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:12px;border:1px solid rgba(186,230,253,0.24);background:linear-gradient(165deg,rgba(255,255,255,0.12),rgba(15,23,42,0.68));color:#f1f5f9;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;font-size:12px;font-weight:600;line-height:1;text-decoration:none;white-space:nowrap;flex-shrink:0;cursor:pointer;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 4px 12px rgba(2,6,23,0.34),inset 0 1px 0 rgba(255,255,255,0.2);transition:border-color 0.16s ease,background 0.16s ease,transform 0.14s ease;';
    a.addEventListener('mouseenter', () => {
      a.style.borderColor = 'rgba(56,189,248,0.65)';
      a.style.transform = 'translateY(-1px)';
    });
    a.addEventListener('mouseleave', () => {
      a.style.borderColor = 'rgba(186,230,253,0.24)';
      a.style.transform = '';
    });
    if (closeHandler) {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeHandler();
      });
    }
    return a;
  }

  function ensureHeaderBackButton(closeHandler) {
    if (typeof document.querySelector !== 'function') return false;
    if (document.getElementById('dsa-header-back-btn')) return true;
    const hasBuiltInBack = !!document.querySelector('a[href="/"], a[href="/index.html"], a[href="../"], a[href="../index.html"], a[title*="Return to DSA Atlas"]');
    if (hasBuiltInBack) return true;

    const header = document.querySelector('header');
    if (!header) return false;

    const btn = createBackElement(closeHandler);
    // Prefer inserting at the far left of the header title row so it matches native layout
    const titleRow = header.querySelector('.flex.items-center.gap-3, .flex.items-center.gap-2\\.5, .flex.items-center.gap-2') || header.firstElementChild;
    if (titleRow && titleRow.parentNode) {
      titleRow.insertBefore(btn, titleRow.firstChild);
    } else {
      header.insertBefore(btn, header.firstChild);
    }
    // Remove bottom-left fallback pill if it existed
    const oldPill = document.getElementById('dsa-iframe-back-btn');
    if (oldPill) oldPill.remove();
    return true;
  }

  function initBalancedLayoutSpacing() {
    if (typeof document.querySelector !== 'function' || !document.body) return;
    const wrapper = document.querySelector('body > div.mx-auto, body > div[class*="max-w-"]');
    if (!wrapper) return;
    const apply = () => {
      const w = window.innerWidth || 0;
      if (w >= 1024) {
        wrapper.style.maxWidth = 'min(1760px, calc(100% - 64px))';
        wrapper.style.width = '100%';
        wrapper.style.marginLeft = 'auto';
        wrapper.style.marginRight = 'auto';
        wrapper.style.paddingLeft = '0px';
        wrapper.style.paddingRight = '0px';
      } else {
        wrapper.style.maxWidth = '';
        wrapper.style.width = '';
        wrapper.style.marginLeft = '';
        wrapper.style.marginRight = '';
        wrapper.style.paddingLeft = '';
        wrapper.style.paddingRight = '';
      }
    };
    apply();
    window.addEventListener('resize', apply);
  }

  function initIframeBackBridge() {
    if (window.self === window.top) return;

    const closeParentVisualizer = () => {
      try {
        window.parent.postMessage({ type: 'dsa-close-visualizer' }, window.location.origin);
      } catch (_) {
        try {
          window.parent.postMessage({ type: 'dsa-close-visualizer' }, '*');
        } catch (__) {}
      }
    };

    // Intercept Back-to-Library anchor clicks inside iframe so we close cleanly
    // instead of loading the full React app inside the iframe.
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      const href = (a.getAttribute('href') || '').trim();
      const title = (a.getAttribute('title') || '').trim();
      if (
        href === '/' ||
        href === '/index.html' ||
        href === '../' ||
        href === '../index.html' ||
        href === 'index.html' ||
        /return to dsa atlas/i.test(title)
      ) {
        e.preventDefault();
        e.stopPropagation();
        closeParentVisualizer();
      }
    }, true);

    // Put Back cleanly in the top <header> toolbar; fall back to bottom-left pill only if no <header> exists
    const ensureBackControl = () => {
      if (ensureHeaderBackButton(closeParentVisualizer)) return;
      if (document.getElementById('dsa-iframe-back-btn')) return;

      const btn = document.createElement('button');
      btn.id = 'dsa-iframe-back-btn';
      btn.type = 'button';
      btn.innerHTML = '<svg viewBox="0 0 20 20" fill="currentColor" style="width:14px;height:14px;color:#22d3ee;flex-shrink:0;"><path fill-rule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clip-rule="evenodd"/></svg><span>Back</span>';
      btn.title = 'Return to DSA Atlas Library';
      btn.setAttribute('aria-label', 'Return to DSA Atlas Library');
      btn.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483635;display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:9999px;border:1px solid rgba(148,163,184,0.28);background:rgba(11,18,36,0.9);color:#e2e8f0;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;font-size:12px;font-weight:600;line-height:1;cursor:pointer;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 10px 28px rgba(0,0,0,0.55);';
      btn.addEventListener('click', closeParentVisualizer);
      document.body.appendChild(btn);
    };

    if (document.body) {
      ensureBackControl();
    } else {
      document.addEventListener('DOMContentLoaded', ensureBackControl);
    }
  }

  function initStandaloneFullscreenButton() {
    // Skip when embedded inside an iframe — parent app owns fullscreen control
    if (window.self !== window.top) {
      initIframeBackBridge();
      return;
    }
    if (document.getElementById('dsa-global-fs-btn')) return;

    const FS_KEY = 'dsa_atlas_fullscreen';
    const rootEl = document.documentElement;
    if (!rootEl) return;
    const canFs = !!(rootEl.requestFullscreen || rootEl.webkitRequestFullscreen);
    if (!canFs) return;

    const fsStyleId = 'dsa-global-fs-styles';
    if (!document.getElementById(fsStyleId)) {
      const st = document.createElement('style');
      st.id = fsStyleId;
      st.textContent = `
        #dsa-global-fs-btn {
          position: fixed;
          right: 14px;
          bottom: 14px;
          z-index: 2147483635;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 13px;
          border-radius: 9999px;
          border: 1px solid rgba(148, 163, 184, 0.28);
          background: rgba(11, 18, 36, 0.9);
          color: #e2e8f0;
          font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 600;
          line-height: 1;
          cursor: pointer;
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12);
          transition: transform 0.14s ease, border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
        }
        #dsa-global-fs-btn:hover {
          border-color: rgba(56, 189, 248, 0.7);
          background: rgba(15, 23, 42, 0.96);
          transform: translateY(-1px);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.65), 0 0 16px rgba(56, 189, 248, 0.24);
        }
        #dsa-global-fs-btn:active {
          transform: translateY(0) scale(0.96);
        }
        #dsa-global-fs-btn.is-active {
          border-color: rgba(56, 189, 248, 0.62);
          color: #cffafe;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.58), 0 0 16px rgba(34, 211, 238, 0.24);
        }
        #dsa-global-fs-btn.is-resume {
          border-color: rgba(52, 211, 153, 0.68);
          color: #d1fae5;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.58), 0 0 18px rgba(52, 211, 153, 0.28);
        }
        #dsa-global-fs-btn svg {
          width: 14px;
          height: 14px;
          flex: 0 0 auto;
        }
      `;
      document.head.appendChild(st);
    }

    const ENTER_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
    const EXIT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';

    const btn = document.createElement('button');
    btn.id = 'dsa-global-fs-btn';
    btn.type = 'button';

    let unloading = false;
    let wantsResume = false;

    const getFsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;

    const setSavedFs = (val) => {
      try { sessionStorage.setItem(FS_KEY, val ? '1' : '0'); } catch (_) {}
    };

    const getSavedFs = () => {
      try { return sessionStorage.getItem(FS_KEY) === '1'; } catch (_) { return false; }
    };

    const renderBtn = () => {
      const active = !!getFsEl();
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('is-resume', !active && wantsResume);
      if (active) {
        btn.innerHTML = `${EXIT_ICON}<span>Exit Full Screen</span>`;
        btn.title = 'Exit Full Screen (Esc or Alt+F)';
        btn.setAttribute('aria-label', 'Exit Full Screen');
        btn.setAttribute('aria-pressed', 'true');
      } else if (wantsResume) {
        btn.innerHTML = `${ENTER_ICON}<span>Resume Full Screen</span>`;
        btn.title = 'Resume Full Screen (Alt+F)';
        btn.setAttribute('aria-label', 'Resume Full Screen');
        btn.setAttribute('aria-pressed', 'false');
      } else {
        btn.innerHTML = `${ENTER_ICON}<span>Full Screen</span>`;
        btn.title = 'Enter Full Screen (Alt+F)';
        btn.setAttribute('aria-label', 'Enter Full Screen');
        btn.setAttribute('aria-pressed', 'false');
      }
    };

    const enterFs = async () => {
      setSavedFs(true);
      try {
        if (rootEl.requestFullscreen) await rootEl.requestFullscreen();
        else if (rootEl.webkitRequestFullscreen) await rootEl.webkitRequestFullscreen();
        wantsResume = false;
      } catch (_) {
        wantsResume = true;
      }
      renderBtn();
    };

    const exitFs = async () => {
      setSavedFs(false);
      wantsResume = false;
      try {
        if (document.exitFullscreen && getFsEl()) await document.exitFullscreen();
        else if (document.webkitExitFullscreen && getFsEl()) await document.webkitExitFullscreen();
      } catch (_) {}
      renderBtn();
    };

    btn.addEventListener('click', () => {
      if (getFsEl()) void exitFs();
      else void enterFs();
    });

    const onFsChange = () => {
      const active = !!getFsEl();
      if (active) {
        wantsResume = false;
        setSavedFs(true);
      } else if (!unloading) {
        wantsResume = false;
        setSavedFs(false);
      }
      renderBtn();
    };

    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    window.addEventListener('beforeunload', () => { unloading = true; });
    window.addEventListener('pagehide', () => { unloading = true; });
    window.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.target && e.target.isContentEditable) return;
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (getFsEl()) void exitFs();
        else void enterFs();
      }
    });

    document.body.appendChild(btn);

    if (getSavedFs() && !getFsEl()) {
      Promise.resolve().then(() => {
        const p = rootEl.requestFullscreen ? rootEl.requestFullscreen() : rootEl.webkitRequestFullscreen?.();
        if (p && typeof p.then === 'function') {
          p.then(() => { wantsResume = false; renderBtn(); }).catch(() => { wantsResume = true; renderBtn(); });
        } else {
          wantsResume = true;
          renderBtn();
        }
      });
    } else {
      renderBtn();
    }
  }

  if (document.body) {
    initStandaloneFullscreenButton();
    ensureHeaderBackButton(null);
    initBalancedLayoutSpacing();
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      initStandaloneFullscreenButton();
      ensureHeaderBackButton(null);
      initBalancedLayoutSpacing();
    });
  }

  // --- 5. Universal Auto-Center Active Code Line (all 218 standalone visualizers) ---
  function initAutoCenterCodeLine() {
    if (window.__dsaCodeCenterActive) return;
    window.__dsaCodeCenterActive = true;

    const ACTIVE_SELECTOR = '.code-line.active-line, .code-line.code-active, .code-line.border-l-4, #editor .line.on';
    if (typeof MutationObserver === 'undefined' || typeof document.querySelector !== 'function' || typeof document.querySelectorAll !== 'function') return;
    const reqRaf = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame.bind(window)
      : (cb) => setTimeout(cb, 16);
    const cancelRaf = typeof cancelAnimationFrame === 'function'
      ? cancelAnimationFrame.bind(window)
      : clearTimeout;
    const lastCenteredKey = new WeakMap();
    const lastScrollAt = new WeakMap();
    let rafId = 0;
    let rafPending = false;
    let observedHeader = null;
    let headerRo = null;

    function getStickyHeaderBottom() {
      const header = document.querySelector('header');
      if (!header) return 0;
      const cs = window.getComputedStyle(header);
      if (cs.position !== 'sticky' && cs.position !== 'fixed') return 0;
      const topPx = parseFloat(cs.top) || 0;
      return Math.max(0, Math.round(topPx + header.offsetHeight));
    }

    // Keep right-column code cards fitted to the visible viewport (sticky) on desktop
    // so long code scrolls cleanly inside the card instead of stretching below the screen.
    function fitCodeCardToViewport() {
      const isDesktop = window.innerWidth >= 1280;
      const headerBottom = getStickyHeaderBottom();
      const stickyTop = headerBottom > 0 ? headerBottom + 12 : 16;

      const asides = document.querySelectorAll('aside');
      for (let i = 0; i < asides.length; i++) {
        const aside = asides[i];
        const codeEl = aside.querySelector('#codeContainer, .code-scroll, #editor');
        if (!codeEl) continue;

        const isAbsMatched = aside.classList.contains('xl:absolute') || aside.dataset.dsaStickyCode === '1';
        if (!isAbsMatched) continue;
        aside.dataset.dsaStickyCode = '1';

        if (!isDesktop) {
          aside.style.position = '';
          aside.style.top = '';
          aside.style.right = '';
          aside.style.bottom = '';
          aside.style.left = '';
          aside.style.height = '';
          aside.style.maxHeight = '';
          codeEl.style.maxHeight = '';
          codeEl.style.paddingBottom = '';
          continue;
        }

        aside.style.position = 'sticky';
        aside.style.top = stickyTop + 'px';
        aside.style.right = 'auto';
        aside.style.bottom = 'auto';
        aside.style.left = 'auto';
        aside.style.height = 'auto';

        // Account for test-case bar sitting above <main> when at scrollY = 0 so the footer & last line stay inside 100vh!
        const aRectTop = (typeof aside.getBoundingClientRect === 'function')
          ? Math.round(aside.getBoundingClientRect().top)
          : stickyTop;
        const effectiveTop = Math.max(stickyTop, Math.min(aRectTop, Math.max(stickyTop, window.innerHeight - 320)));
        const availCardH = Math.max(280, window.innerHeight - effectiveTop - 20);
        aside.style.maxHeight = availCardH + 'px';

        // Measure sibling chrome inside the card (title bar + narration footer) + 6px border/rounding safety margin
        let chromeH = 6;
        for (let c = 0; c < aside.children.length; c++) {
          const ch = aside.children[c];
          if (ch !== codeEl && !ch.contains(codeEl)) {
            chromeH += ch.offsetHeight || 0;
          }
        }
        codeEl.style.overflowY = 'auto';
        codeEl.style.flex = '1 1 auto';
        codeEl.style.minHeight = '0';
        codeEl.style.paddingBottom = '12px';
        codeEl.style.maxHeight = Math.max(180, availCardH - chromeH) + 'px';
      }
    }

    function findScrollableCodeContainer(lineEl) {
      let cur = lineEl.parentElement;
      let depth = 0;
      while (cur && cur !== document.body && cur !== document.documentElement && depth < 5) {
        const cs = window.getComputedStyle(cur);
        const oy = cs.overflowY;
        const isScrollable = (oy === 'auto' || oy === 'scroll' || oy === 'overlay');
        if (isScrollable && cur.scrollHeight > cur.clientHeight + 2) {
          return cur;
        }
        cur = cur.parentElement;
        depth++;
      }
      return null;
    }

    function getLineKey(lineEl) {
      const attr = lineEl.getAttribute('data-line') || lineEl.getAttribute('data-n');
      if (attr) return attr;
      const parent = lineEl.parentElement;
      if (!parent) return '';
      return String(Array.prototype.indexOf.call(parent.children, lineEl));
    }

    function centerActiveLines(forceImmediate) {
      fitCodeCardToViewport();
      const actives = document.querySelectorAll(ACTIVE_SELECTOR);
      if (!actives.length) return;
      const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      const headerBottom = getStickyHeaderBottom();

      for (let i = 0; i < actives.length; i++) {
        const lineEl = actives[i];
        const container = findScrollableCodeContainer(lineEl);
        if (!container) continue;

        const key = getLineKey(lineEl);
        if (!forceImmediate && lastCenteredKey.get(container) === key) continue;
        lastCenteredKey.set(container, key);

        const lineRect = lineEl.getBoundingClientRect();
        const contRect = container.getBoundingClientRect();
        if (!lineRect.height || !contRect.height) continue;

        const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
        // Center within the portion of the code card that is actually visible on screen
        const visTop = Math.max(contRect.top, headerBottom);
        const visBottom = Math.min(contRect.bottom, window.innerHeight || contRect.bottom);
        const desiredCenter = (visBottom - visTop > 80)
          ? ((visTop + visBottom) / 2) - contRect.top
          : (contRect.height / 2);
        const lineCenterInView = (lineRect.top - contRect.top) + (lineRect.height / 2);
        const delta = lineCenterInView - desiredCenter;
        const targetTop = Math.max(0, Math.min(maxScroll, container.scrollTop + delta));

        if (Math.abs(targetTop - container.scrollTop) <= 3) continue;

        const prevAt = lastScrollAt.get(container) || 0;
        const rapid = (now - prevAt) < 140;
        lastScrollAt.set(container, now);

        container.scrollTo({
          top: targetTop,
          behavior: (forceImmediate || rapid) ? 'auto' : 'smooth'
        });
      }
    }

    function scheduleCenter() {
      if (rafPending) return;
      rafPending = true;
      rafId = reqRaf(() => {
        rafPending = false;
        rafId = 0;
        centerActiveLines(false);
      });
    }

    const mo = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'attributes') {
          const t = m.target;
          if (t && t.matches && t.matches(ACTIVE_SELECTOR)) {
            scheduleCenter();
            return;
          }
        } else if (m.type === 'childList' && m.addedNodes.length) {
          for (let j = 0; j < m.addedNodes.length; j++) {
            const n = m.addedNodes[j];
            if (n.nodeType !== 1) continue;
            if ((n.matches && n.matches(ACTIVE_SELECTOR)) || (n.querySelector && n.querySelector(ACTIVE_SELECTOR))) {
              scheduleCenter();
              return;
            }
          }
        }
      }
    });

    const start = () => {
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class']
      });
      if (typeof ResizeObserver !== 'undefined') {
        const header = document.querySelector('header');
        if (header && header !== observedHeader) {
          observedHeader = header;
          headerRo = new ResizeObserver(() => {
            fitCodeCardToViewport();
            scheduleCenter();
          });
          headerRo.observe(header);
        }
      }
      fitCodeCardToViewport();
      reqRaf(() => centerActiveLines(true));
    };

    if (document.body) {
      start();
    } else {
      document.addEventListener('DOMContentLoaded', start);
    }

    window.addEventListener('resize', () => {
      if (rafPending) cancelRaf(rafId);
      rafPending = true;
      rafId = reqRaf(() => {
        rafPending = false;
        rafId = 0;
        centerActiveLines(true);
      });
    });

    // Smoothly expand/adjust sticky code card height as user scrolls past the test-case bar
    let scrollFitPending = false;
    window.addEventListener('scroll', () => {
      if (scrollFitPending) return;
      scrollFitPending = true;
      reqRaf(() => {
        scrollFitPending = false;
        fitCodeCardToViewport();
      });
    }, { passive: true });
  }

  initAutoCenterCodeLine();
})();
