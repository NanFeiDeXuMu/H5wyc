// 点地面自动走用的寻路:把场景压成 0.4 米的格子跑 A*,再把折线拉直。
export function buildNav(bounds, isBlocked, cell = 0.4, rad = 0.42) {
  const { minX, minZ } = bounds;
  const nx = Math.ceil((bounds.maxX - minX) / cell);
  const nz = Math.ceil((bounds.maxZ - minZ) / cell);
  const solid = new Uint8Array(nx * nz);
  const cx = (i) => minX + (i + 0.5) * cell;
  const cz = (j) => minZ + (j + 0.5) * cell;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) solid[j * nx + i] = isBlocked(cx(i), cz(j), rad) ? 1 : 0;
  const ci = (x) => Math.max(0, Math.min(nx - 1, Math.floor((x - minX) / cell)));
  const cj = (z) => Math.max(0, Math.min(nz - 1, Math.floor((z - minZ) / cell)));

  function nearestFree(i, j) {
    if (!solid[j * nx + i]) return [i, j];
    for (let r = 1; r < 60; r++) {
      let best = null, bd = Infinity;
      for (let dj = -r; dj <= r; dj++) {
        for (let di = -r; di <= r; di++) {
          if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
          const a = i + di, b = j + dj;
          if (a < 0 || b < 0 || a >= nx || b >= nz || solid[b * nx + a]) continue;
          const d = di * di + dj * dj;
          if (d < bd) (bd = d), (best = [a, b]);
        }
      }
      if (best) return best;
    }
    return null;
  }

  function los(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.ceil(d / 0.15);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      if (isBlocked(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, rad - 0.03)) return false;
    }
    return true;
  }

  function find(sx, sz, tx, tz) {
    const s = nearestFree(ci(sx), cj(sz));
    const t = nearestFree(ci(tx), cj(tz));
    if (!s || !t) return null;
    const N = nx * nz;
    const g = new Float32Array(N).fill(Infinity);
    const came = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);
    const si = s[1] * nx + s[0], ti = t[1] * nx + t[0];
    const h = (idx) => {
      const dx = Math.abs((idx % nx) - t[0]), dz = Math.abs(((idx / nx) | 0) - t[1]);
      return Math.max(dx, dz) + 0.4142 * Math.min(dx, dz);
    };
    // 小顶堆
    const heap = [];
    const push = (f, idx) => {
      heap.push([f, idx]);
      let k = heap.length - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (heap[p][0] <= heap[k][0]) break;
        [heap[p], heap[k]] = [heap[k], heap[p]];
        k = p;
      }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let k = 0;
        for (;;) {
          const l = k * 2 + 1, r = l + 1;
          let m = k;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === k) break;
          [heap[m], heap[k]] = [heap[k], heap[m]];
          k = m;
        }
      }
      return top;
    };
    g[si] = 0;
    push(h(si), si);
    let found = false;
    while (heap.length) {
      const cur = pop()[1];
      if (cur === ti) { found = true; break; }
      if (closed[cur]) continue;
      closed[cur] = 1;
      const i = cur % nx, j = (cur / nx) | 0;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const a = i + di, b = j + dj;
          if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
          const n = b * nx + a;
          if (solid[n] || closed[n]) continue;
          if (di && dj && (solid[j * nx + a] || solid[b * nx + i])) continue; // 不切墙角
          const ng = g[cur] + (di && dj ? 1.4142 : 1);
          if (ng < g[n]) {
            g[n] = ng;
            came[n] = cur;
            push(ng + h(n), n);
          }
        }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let c = ti; c !== -1; c = came[c]) cells.push(c);
    cells.reverse();
    const pts = [{ x: sx, z: sz }];
    for (let k = 1; k < cells.length; k++) pts.push({ x: cx(cells[k] % nx), z: cz((cells[k] / nx) | 0) });
    if (!isBlocked(tx, tz, rad - 0.03)) pts.push({ x: tx, z: tz });
    if (pts.length < 2) return [{ x: cx(t[0]), z: cz(t[1]) }];
    // 拉直:每次尽量连到最远的可直达点
    const out = [];
    let a = 0;
    while (a < pts.length - 1) {
      let b = pts.length - 1;
      while (b > a + 1 && !los(pts[a], pts[b])) b--;
      out.push(pts[b]);
      a = b;
    }
    return out;
  }

  return { find };
}
