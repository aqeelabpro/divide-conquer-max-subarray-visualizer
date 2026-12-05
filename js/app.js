import { buildTree, generateSteps } from './algorithm.js';
import { renderTree } from './renderer.js';

const state = {
  arr: [],
  tree: null,
  steps: [],
  cur: 0,
  zoom: 1,
};

const els = {
  inp: document.getElementById('inp'),
  err: document.getElementById('err'),
  slbl: document.getElementById('slbl'),
  desc: document.getElementById('desc'),
  bfirst: document.getElementById('bfirst'),
  bp: document.getElementById('bp'),
  bn: document.getElementById('bn'),
  blast: document.getElementById('blast'),
  zoomLbl: document.getElementById('zoom-lbl'),
  scrollWrap: document.getElementById('scroll-wrap'),
  cv: document.getElementById('cv'),
  btnRun: document.getElementById('btn-run'),
  btnZoomOut: document.getElementById('btn-zoom-out'),
  btnZoomIn: document.getElementById('btn-zoom-in'),
  btnFit: document.getElementById('btn-fit'),
};

function updateUI() {
  if (!state.tree) return;
  renderTree(els.cv, state.tree, state.steps, state.cur, state.zoom);

  const s = state.steps[state.cur];
  els.slbl.textContent = `Step ${state.cur + 1} / ${state.steps.length}`;

  if (s) {
    if (s.t === 'divide') {
      els.desc.textContent = `Divide [${state.arr.slice(s.n.lo, s.n.hi + 1).join(', ')}] at mid=${s.n.mid}`;
    } else if (s.t === 'base') {
      els.desc.textContent = `Base case: a[${s.n.lo}] = ${state.arr[s.n.lo]}`;
    } else {
      els.desc.textContent = `Merge [${state.arr.slice(s.n.lo, s.n.hi + 1).join(', ')}]: L=${s.n.lsum}, R=${s.n.rsum}, C=${s.n.csum} → ${s.n.winner.toUpperCase()} wins (${s.n.best})`;
    }
  }

  els.bfirst.disabled = state.cur === 0;
  els.bp.disabled = state.cur === 0;
  els.bn.disabled = state.cur === state.steps.length - 1;
  els.blast.disabled = state.cur === state.steps.length - 1;
  els.zoomLbl.textContent = `${Math.round(state.zoom * 100)}%`;
}

function go(delta) {
  state.cur = Math.max(0, Math.min(state.steps.length - 1, state.cur + delta));
  updateUI();
}

function goTo(index) {
  state.cur = Math.max(0, Math.min(state.steps.length - 1, index));
  updateUI();
}

function changeZoom(delta) {
  state.zoom = Math.max(0.4, Math.min(1.6, +(state.zoom + delta).toFixed(2)));
  updateUI();
}

function fitToScreen() {
  if (!state.tree) return;
  const availW = els.scrollWrap.clientWidth - 48;
  const baseW = state.tree.subW + 48;
  state.zoom = Math.max(0.4, Math.min(1, +(availW / baseW).toFixed(2)));
  updateUI();
}

function run() {
  const raw = els.inp.value;
  const parsed = raw
    .split(',')
    .map(s => s.trim())
    .filter(s => s !== '')
    .map(Number);

  if (parsed.some(isNaN) || !parsed.length) {
    els.err.textContent = 'Enter comma-separated integers';
    return;
  }
  if (parsed.length > 14) {
    els.err.textContent = 'Max 14 elements';
    return;
  }

  els.err.textContent = '';
  state.arr = parsed;
  state.cur = 0;
  state.tree = buildTree(state.arr, 0, state.arr.length - 1, 0, 'root');
  state.steps = generateSteps(state.tree, []);

  updateUI();
  fitToScreen();
}

// Event Listeners
els.btnRun.addEventListener('click', run);
els.inp.addEventListener('keydown', e => {
  if (e.key === 'Enter') run();
});
els.bfirst.addEventListener('click', () => goTo(0));
els.bp.addEventListener('click', () => go(-1));
els.bn.addEventListener('click', () => go(1));
els.blast.addEventListener('click', () => goTo(state.steps.length - 1));
els.btnZoomOut.addEventListener('click', () => changeZoom(-0.1));
els.btnZoomIn.addEventListener('click', () => changeZoom(0.1));
els.btnFit.addEventListener('click', fitToScreen);

document.addEventListener('keydown', e => {
  if (document.activeElement.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});

window.addEventListener('resize', () => {
  if (state.tree) updateUI();
});

// Initialize
run();
