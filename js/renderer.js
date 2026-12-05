import { collectNodes } from './algorithm.js';

const PALETTE = {
  idle:        { bg: '#f8fafc', str: '#cbd5e1', txt: '#64748b', sub: '#94a3b8' },
  root:        { bg: '#eef2ff', str: '#6366f1', txt: '#1e1b4b', sub: '#4338ca' },
  left:        { bg: '#ecfdf5', str: '#10b981', txt: '#064e3b', sub: '#047857' },
  right:       { bg: '#fffbeb', str: '#f59e0b', txt: '#78350f', sub: '#b45309' },
  base_pos:    { bg: '#ecfdf5', str: '#10b981', txt: '#064e3b', sub: '#047857' },
  base_neg:    { bg: '#fff1f2', str: '#f43f5e', txt: '#881337', sub: '#be123c' },
  cross_root:  { bg: '#eef2ff', str: '#6366f1', txt: '#3730a3' },
  cross_left:  { bg: '#ecfdf5', str: '#10b981', txt: '#065f46' },
  cross_right: { bg: '#fffbeb', str: '#f59e0b', txt: '#92400e' },
};

const NODE_H = 64;
const LEAF_MIN_W = 86;
const H_GAP = 18;
const V_GAP = 92;

export function getNodeState(node, steps, curStep) {
  let st = 'idle';
  for (let i = 0; i < curStep; i++) {
    const s = steps[i];
    if (s.n === node) {
      if (s.t === 'divide') st = 'divided';
      if (s.t === 'base' || s.t === 'merge') st = 'done';
    }
  }
  const activeStep = steps[curStep];
  if (activeStep && activeStep.n === node) {
    st = 'active_' + activeStep.t;
  }
  return st;
}

function isMergeVisible(node, steps, curStep) {
  const st = getNodeState(node, steps, curStep);
  return st === 'active_merge' || st === 'done';
}

function computeNodeWidths(ctx, nodes) {
  ctx.font = '600 12px "JetBrains Mono", monospace';
  nodes.forEach(n => {
    const textW = ctx.measureText(n.label).width;
    const minW = n.isBase ? LEAF_MIN_W : 112;
    n.w = Math.max(minW, Math.ceil(textW + 28));
  });
}

function computeSubtreeWidth(node) {
  if (node.isBase) {
    node.subW = node.w;
    return node.subW;
  }
  const lw = computeSubtreeWidth(node.lc);
  const rw = computeSubtreeWidth(node.rc);
  node.subW = Math.max(node.w, lw + H_GAP + rw);
  return node.subW;
}

function assignPositions(node, leftX) {
  node.y = node.depth * (NODE_H + V_GAP) + 28;
  if (node.isBase) {
    node.x = leftX + (node.subW - node.w) / 2;
    return;
  }
  const childrenTotalW = node.lc.subW + H_GAP + node.rc.subW;
  const childrenStartX = leftX + (node.subW - childrenTotalW) / 2;
  assignPositions(node.lc, childrenStartX);
  assignPositions(node.rc, childrenStartX + node.lc.subW + H_GAP);

  const lCenter = node.lc.x + node.lc.w / 2;
  const rCenter = node.rc.x + node.rc.w / 2;
  node.x = (lCenter + rCenter) / 2 - node.w / 2;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function drawArrow(ctx, x1, y1, x2, y2, color, lw = 1.5) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();

  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 7 * Math.cos(angle - 0.38), y2 - 7 * Math.sin(angle - 0.38));
  ctx.lineTo(x2 - 7 * Math.cos(angle + 0.38), y2 - 7 * Math.sin(angle + 0.38));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawPill(ctx, text, cx, cy, bg, border, fg) {
  ctx.font = '700 11px "JetBrains Mono", monospace';
  const tw = ctx.measureText(text).width;
  const pw = tw + 14;
  const ph = 20;

  roundRect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 10);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 0.5);
  ctx.textBaseline = 'alphabetic';
}

function drawNode(ctx, node, steps, curStep) {
  const st = getNodeState(node, steps, curStep);
  const isActive = st.startsWith('active');
  let col = PALETTE.idle;

  if (st !== 'idle') {
    if (node.side === 'left') col = PALETTE.left;
    else if (node.side === 'right') col = PALETTE.right;
    else col = PALETTE.root;
  }
  if (node.isBase && st !== 'idle') {
    col = node.best >= 0 ? PALETTE.base_pos : PALETTE.base_neg;
  }

  ctx.save();
  if (isActive) {
    ctx.shadowColor = 'rgba(99, 102, 241, 0.22)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
  } else {
    ctx.shadowColor = 'rgba(15, 23, 42, 0.05)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
  }
  roundRect(ctx, node.x, node.y, node.w, NODE_H, 12);
  ctx.fillStyle = col.bg;
  ctx.fill();
  ctx.restore();

  roundRect(ctx, node.x, node.y, node.w, NODE_H, 12);
  ctx.strokeStyle = isActive ? '#4f46e5' : col.str;
  ctx.lineWidth = isActive ? 2.2 : 1.3;
  ctx.stroke();

  const cx = node.x + node.w / 2;
  ctx.textAlign = 'center';

  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.fillStyle = col.txt;
  ctx.fillText(node.label, cx, node.y + 22);

  if (node.isBase) {
    if (st !== 'idle') {
      ctx.font = '500 11px "Inter", sans-serif';
      ctx.fillStyle = col.sub;
      ctx.fillText(`best = ${node.best}`, cx, node.y + 44);
    }
  } else {
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = col.sub;
    ctx.fillText(`mid=${node.mid}`, cx, node.y + 38);

    if (isMergeVisible(node, steps, curStep)) {
      const wt = node.winner === 'left' ? 'L' : node.winner === 'right' ? 'R' : 'C';
      ctx.font = '700 11px "Inter", sans-serif';
      ctx.fillStyle = col.txt;
      ctx.fillText(`${wt} wins → ${node.best}`, cx, node.y + 54);
    }
  }
}

function drawEdgesAndCross(ctx, parent, steps, curStep) {
  const px = parent.x + parent.w / 2;
  const py = parent.y + NODE_H;
  const lx = parent.lc.x + parent.lc.w / 2;
  const ly = parent.lc.y;
  const rx = parent.rc.x + parent.rc.w / 2;
  const ry = parent.rc.y;

  const lDone = getNodeState(parent.lc, steps, curStep) === 'done';
  const rDone = getNodeState(parent.rc, steps, curStep) === 'done';

  drawArrow(ctx, px, py, lx, ly, lDone ? '#10b981' : '#cbd5e1', lDone ? 1.8 : 1.3);
  drawArrow(ctx, px, py, rx, ry, rDone ? '#f59e0b' : '#cbd5e1', rDone ? 1.8 : 1.3);

  if (lDone) {
    drawPill(ctx, `L:${parent.lsum}`, (px + lx) / 2 - 18, (py + ly) / 2, '#ecfdf5', '#6ee7b7', '#065f46');
  }
  if (rDone) {
    drawPill(ctx, `R:${parent.rsum}`, (px + rx) / 2 + 18, (py + ry) / 2, '#fffbeb', '#fcd34d', '#92400e');
  }

  if (isMergeVisible(parent, steps, curStep)) {
    const jx = px;
    const jy = (py + Math.min(ly, ry)) / 2;
    const col = parent.side === 'left'
      ? PALETTE.cross_left
      : parent.side === 'right'
        ? PALETTE.cross_right
        : PALETTE.cross_root;
    drawPill(ctx, `C:${parent.csum}`, jx, jy, col.bg, col.str, col.txt);
  }
}

export function renderTree(canvas, tree, steps, curStep, zoom) {
  const DPR = window.devicePixelRatio || 1;
  const ctx = canvas.getContext('2d');

  const nodes = collectNodes(tree, []);
  computeNodeWidths(ctx, nodes);
  computeSubtreeWidth(tree);
  assignPositions(tree, 24);

  const baseW = tree.subW + 48;
  const maxY = Math.max(...nodes.map(n => n.y + NODE_H));
  const baseH = maxY + 32;

  const W = Math.round(baseW * zoom);
  const H = Math.round(baseH * zoom);

  canvas.width = W * DPR;
  canvas.height = H * DPR;
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;

  ctx.setTransform(DPR * zoom, 0, 0, DPR * zoom, 0, 0);
  ctx.clearRect(0, 0, baseW, baseH);

  nodes.filter(n => !n.isBase).forEach(n => drawEdgesAndCross(ctx, n, steps, curStep));
  nodes.forEach(n => drawNode(ctx, n, steps, curStep));

  return { baseW, baseH };
}
