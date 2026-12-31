'use strict';

const el = id => document.getElementById(id);
const storageKey = 'in-stamp-duty.language';
const stateKey = 'in-stamp-duty.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore private mode or quota errors cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatINR(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

function formatCompactINR(lakhs) {
  if (lakhs >= 100) {
    const cr = lakhs / 100;
    return '₹' + (Number.isInteger(cr) ? cr : cr.toFixed(2).replace(/0$/, '')) + ' Cr';
  }
  return '₹' + (Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)) + 'L';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps && t.moreAppsAria) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'in-stamp-duty', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function stateDisplayName(code, t) {
  const map = {
    MH: t.stateMH,
    KA: t.stateKA,
    DL: t.stateDL,
    TN: t.stateTN,
    UP: t.stateUP,
    GJ: t.stateGJ
  };
  return map[code] || code;
}

function buyerDisplayName(buyer, t) {
  const map = {
    female: t.buyerFemale,
    joint: t.buyerJoint,
    male: t.buyerMale
  };
  return map[buyer] || buyer;
}

function regNoteText(entry, t) {
  if (entry.flags.mhRegCapped) return t.regCappedNote;
  if (entry.flags.gjFemaleWaived) return t.regWaivedNote;
  if (entry.flags.delhiPastingFee) return '1% · ' + t.regPastingNote;
  return entry.regRatePct.toFixed(entry.regRatePct % 1 === 0 ? 0 : 1) + '%';
}

function renderComparison(result, t) {
  const wrap = el('compareRows');
  if (!wrap) return;
  const rows = [
    { key: 'female', label: t.tagFemale, data: result.female },
    { key: 'joint', label: t.tagJoint, data: result.joint },
    { key: 'male', label: t.tagMale, data: result.male }
  ];
  const maxTotal = Math.max(1, result.male.totalCharges, result.joint.totalCharges, result.female.totalCharges);
  const nodes = [];

  for (const r of rows) {
    const card = document.createElement('div');
    card.className = 'cmp-row' + (r.key === result.config.buyer ? ' is-active' : '');

    const top = document.createElement('div');
    top.className = 'cmp-top';
    const nameEl = document.createElement('span');
    nameEl.className = 'cmp-name';
    nameEl.textContent = r.label;
    const totalEl = document.createElement('strong');
    totalEl.className = 'cmp-total num';
    totalEl.dir = 'ltr';
    totalEl.textContent = formatINR(r.data.totalCharges);
    top.append(nameEl, totalEl);

    const track = document.createElement('div');
    track.className = 'cmp-bar-track';
    const fill = document.createElement('div');
    fill.className = 'cmp-bar-fill';
    fill.style.width = Math.max(4, Math.round((r.data.totalCharges / maxTotal) * 100)) + '%';
    track.append(fill);

    const meta = document.createElement('div');
    meta.className = 'cmp-meta num';
    const left = document.createElement('span');
    left.textContent = `${t.colStamp}: ${formatINR(r.data.stampDutyTotal)} (${r.data.effectiveStampPct.toFixed(1)}%) · ${t.colReg}: ${formatINR(r.data.regFee)}`;
    const right = document.createElement('span');
    const saved = Math.max(0, result.male.totalCharges - r.data.totalCharges);
    right.textContent = saved > 0 ? `−${formatINR(saved)}` : `${r.data.effectiveTotalPct.toFixed(2)}%`;
    meta.append(left, right);

    card.append(top, track, meta);
    nodes.push(card);
  }
  wrap.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = calculateStampDuty(state);
  state = result.config;
  const active = result.active;

  // Hero totals
  el('totalOut').textContent = formatINR(active.totalCharges);
  el('effRateOut').textContent = t.effRateText.replace('{pct}', active.effectiveTotalPct.toFixed(2));
  el('stampOut').textContent = formatINR(active.stampDutyTotal);
  el('stampSub').textContent = active.surchargeCess > 0
    ? `${active.baseStampRate}% + 12% cess/surcharge (${active.effectiveStampPct.toFixed(2)}%)`
    : `${active.effectiveStampPct.toFixed(active.effectiveStampPct % 1 === 0 ? 0 : 1)}%`;

  el('regOut').textContent = formatINR(active.regFee);
  el('regSub').textContent = regNoteText(active, t);

  // Rebate / Cap status pill
  const pill = el('rebatePill');
  if (active.flags.upCapExceeded) {
    pill.dataset.status = 'warn';
    pill.textContent = t.capExceededBadge;
  } else if (active.flags.kaNoRebate) {
    pill.dataset.status = 'neutral';
    pill.textContent = t.noRebateBadge.replace('{state}', stateDisplayName(state.stateCode, t));
  } else if (active.flags.gjFemaleWaived) {
    pill.dataset.status = 'saved';
    pill.textContent = t.gjWaiverBadge;
  } else if (active.flags.tnSmallCapApplied) {
    pill.dataset.status = 'saved';
    pill.textContent = t.tnCapBadge;
  } else if (result.savingsVsMale > 0) {
    pill.dataset.status = 'saved';
    pill.textContent = t.savingsBadge.replace('{amt}', formatINR(result.savingsVsMale));
  } else if (state.stateCode === 'TN' && state.buyer === 'female') {
    pill.dataset.status = 'warn';
    pill.textContent = t.tnNoCapBadge;
  } else {
    pill.dataset.status = 'neutral';
    pill.textContent = stateDisplayName(state.stateCode, t);
  }

  // Zone selector visibility (only MH and DL have sub-zones)
  const zoneField = el('zoneField');
  const mhRow = el('mhZoneRow');
  const dlRow = el('dlZoneRow');
  if (state.stateCode === 'MH') {
    zoneField.hidden = false;
    mhRow.hidden = false;
    dlRow.hidden = true;
  } else if (state.stateCode === 'DL') {
    zoneField.hidden = false;
    mhRow.hidden = true;
    dlRow.hidden = false;
  } else {
    zoneField.hidden = true;
    mhRow.hidden = true;
    dlRow.hidden = true;
  }

  // Pressed states
  for (const btn of document.querySelectorAll('[data-state]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.state === state.stateCode));
  }
  for (const btn of document.querySelectorAll('[data-mh-zone]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mhZone === state.mhZone));
  }
  for (const btn of document.querySelectorAll('[data-dl-zone]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.dlZone === state.dlZone));
  }
  for (const btn of document.querySelectorAll('[data-buyer]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.buyer === state.buyer));
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.preset) === state.valueLakhs));
  }

  // Numeric inputs sync
  const valInput = el('propValue');
  if (document.activeElement !== valInput) valInput.value = String(state.valueLakhs);
  el('propRange').value = String(Math.min(300, Math.max(5, state.valueLakhs)));
  el('valEquiv').textContent = t.valueHint.replace('{inr}', Math.round(active.propertyValue).toLocaleString('en-IN'));
  el('compareSub').textContent = t.compareSub.replace('{val}', formatCompactINR(state.valueLakhs));

  renderComparison(result, t);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-state]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, stateCode: btn.dataset.state });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-mh-zone]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, mhZone: btn.dataset.mhZone });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-dl-zone]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, dlZone: btn.dataset.dlZone });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-buyer]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, buyer: btn.dataset.buyer });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, valueLakhs: Number(btn.dataset.preset) });
    saveState();
    render();
  };
}

function updateValueLakhs(next) {
  state = normalizeConfig({ ...state, valueLakhs: next });
  saveState();
  render();
}

el('valDown').onclick = () => updateValueLakhs(Math.max(1, state.valueLakhs - 5));
el('valUp').onclick = () => updateValueLakhs(Math.min(5000, state.valueLakhs + 5));
el('propValue').oninput = () => {
  const v = Number(el('propValue').value);
  if (Number.isFinite(v) && v >= 1) updateValueLakhs(v);
};
el('propValue').onblur = () => { el('propValue').value = String(state.valueLakhs); };
el('propRange').oninput = () => updateValueLakhs(Number(el('propRange').value));

el('shareBtn').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = calculateStampDuty(state);
  const a = res.active;
  const savingsLine = res.savingsVsMale > 0
    ? `\n${t.savingsBadge.replace('{amt}', formatINR(res.savingsVsMale))}`
    : '';
  const summary = t.shareTemplate
    .replace('{state}', stateDisplayName(state.stateCode, t))
    .replace('{val}', Math.round(a.propertyValue).toLocaleString('en-IN'))
    .replace('{buyer}', buyerDisplayName(state.buyer, t))
    .replace('{stamp}', Math.round(a.stampDutyTotal).toLocaleString('en-IN'))
    .replace('{stampPct}', a.effectiveStampPct.toFixed(1))
    .replace('{reg}', Math.round(a.regFee).toLocaleString('en-IN'))
    .replace('{total}', Math.round(a.totalCharges).toLocaleString('en-IN'))
    .replace('{totalPct}', a.effectiveTotalPct.toFixed(2))
    .replace('{savingsLine}', savingsLine);

  if (navigator.share && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text: summary });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(summary);
      showToast(t.shareCopied);
      return;
    }
  } catch {
    // Fall through to fallback toast
  }
  showToast(t.shareFailed);
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
