export function computeCrossSum(arr, lo, mid, hi) {
  let leftBest = -Infinity;
  let sum = 0;
  for (let i = mid; i >= lo; i--) {
    sum += arr[i];
    if (sum > leftBest) leftBest = sum;
  }

  let rightBest = -Infinity;
  sum = 0;
  for (let i = mid + 1; i <= hi; i++) {
    sum += arr[i];
    if (sum > rightBest) rightBest = sum;
  }

  return { sum: leftBest + rightBest, ls: leftBest, rs: rightBest };
}

export function buildTree(arr, lo, hi, depth = 0, side = 'root') {
  const mid = Math.floor((lo + hi) / 2);
  const isBase = lo === hi;
  const label = isBase ? `a[${lo}]=${arr[lo]}` : `[${arr.slice(lo, hi + 1).join(', ')}]`;

  const node = {
    lo,
    hi,
    mid,
    depth,
    side,
    isBase,
    label,
    lc: null,
    rc: null,
    w: 86,
    subW: 86,
    x: 0,
    y: 0,
    best: null,
    lsum: null,
    rsum: null,
    csum: null,
    cls: null,
    crs: null,
    winner: null,
  };

  if (isBase) {
    node.best = arr[lo];
    return node;
  }

  node.lc = buildTree(arr, lo, mid, depth + 1, 'left');
  node.rc = buildTree(arr, mid + 1, hi, depth + 1, 'right');

  const cross = computeCrossSum(arr, lo, mid, hi);
  node.lsum = node.lc.best;
  node.rsum = node.rc.best;
  node.csum = cross.sum;
  node.cls = cross.ls;
  node.crs = cross.rs;

  if (node.lsum >= node.rsum && node.lsum >= node.csum) {
    node.winner = 'left';
    node.best = node.lsum;
  } else if (node.rsum >= node.lsum && node.rsum >= node.csum) {
    node.winner = 'right';
    node.best = node.rsum;
  } else {
    node.winner = 'cross';
    node.best = node.csum;
  }

  return node;
}

export function collectNodes(node, out = []) {
  out.push(node);
  if (!node.isBase) {
    collectNodes(node.lc, out);
    collectNodes(node.rc, out);
  }
  return out;
}

export function generateSteps(node, out = []) {
  if (node.isBase) {
    out.push({ t: 'base', n: node });
    return out;
  }
  out.push({ t: 'divide', n: node });
  generateSteps(node.lc, out);
  generateSteps(node.rc, out);
  out.push({ t: 'merge', n: node });
  return out;
}
