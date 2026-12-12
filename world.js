// Walkable ground for the campus map. The mask is derived from the campus art itself:
// the paved plaza (muted purple-grey bricks) is walkable; buildings, planters, lamps,
// benches, lawns and the figures painted into the art are solid.
// Coordinates are map pixels (512 × 341); the player's position is its feet.
(function (root) {
  const W = 512, H = 341, START = [102, 218];
  const FOOT_X = 3, FOOT_UP = 1;           // half-width and height of the feet box
  let free = null;                         // 1 where the feet box fits on walkable ground

  function build(img) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, W, H);
    const d = c.getImageData(0, 0, W, H).data;
    let m = new Uint8Array(W * H);
    for (let i = 0, k = 0; k < W * H; k++, i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (r + g + b) / 3;
      m[k] = l > 62 && l < 190 && mx - mn < 52 && b >= g - 6 && r >= g - 8 && !(g > r + 6) ? 1 : 0;
    }
    const morph = (a, rad, dil) => {
      const o = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let v = dil ? 0 : 1;
        scan: for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
          const X = x + i, Y = y + j, s = X < 0 || Y < 0 || X >= W || Y >= H ? 0 : a[Y * W + X];
          if (dil && s) { v = 1; break scan; } if (!dil && !s) { v = 0; break scan; }
        }
        o[y * W + x] = v;
      }
      return o;
    };
    m = morph(morph(m, 1, true), 1, false);   // close the mortar lines between bricks
    m = morph(morph(m, 2, false), 2, true);   // drop specks and roof fragments
    // keep only the plaza connected to the starting point
    const ground = new Uint8Array(W * H), st = [START]; ground[START[1] * W + START[0]] = 1;
    while (st.length) {
      const [x, y] = st.pop();
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const k = Y * W + X; if (m[k] && !ground[k]) { ground[k] = 1; st.push([X, Y]); }
      }
    }
    // The colour test reads the warm light on the paving in front of the kiosk door and around the
    // lower-left lamp as an obstacle. Open those two patches of paving, but keep the lamp itself
    // (its head and post) solid. Boxes are [x0, y0, x1, y1] in map pixels, inclusive.
    const LIT_PAVING = [[198, 269, 258, 284], [26, 240, 58, 267]];
    const LAMP = [[37, 244, 49, 259], [41, 259, 45, 278]];
    for (const [x0, y0, x1, y1] of LIT_PAVING) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ground[y * W + x] = 1;
    for (const [x0, y0, x1, y1] of LAMP) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ground[y * W + x] = 0;
    free = new Uint8Array(W * H);
    for (let y = FOOT_UP; y < H; y++) for (let x = FOOT_X; x < W - FOOT_X; x++) {
      let ok = 1;
      for (let j = -FOOT_UP; j <= 0 && ok; j++) for (let i = -FOOT_X; i <= FOOT_X; i++) if (!ground[(y + j) * W + x + i]) { ok = 0; break; }
      free[y * W + x] = ok;
    }
  }

  const isFree = (x, y) => {
    if (!free) return true;
    x = Math.round(x); y = Math.round(y);
    return x >= 0 && y >= 0 && x < W && y < H && !!free[y * W + x];
  };

  // Nearest free pixel to (x, y), searching outward ring by ring.
  function nearest(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (isFree(x, y)) return [x, y];
    for (let r = 1; r < 80; r++) {
      let best = null, bd = 1e9;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r || !isFree(x + i, y + j)) continue;
        const dd = i * i + j * j; if (dd < bd) { bd = dd; best = [x + i, y + j]; }
      }
      if (best) return best;
    }
    return [x, y];
  }

  const clear = (a, b) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let s = 0; s <= n; s++) if (!isFree(a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n)) return false;
    return true;
  };

  // Shortest route over the pixel grid (A*), then shortened to the fewest straight legs.
  function route(from, to) {
    if (!free) return [to];
    const G = 1, gw = Math.ceil(W / G), gh = Math.ceil(H / G);
    const cell = ([x, y]) => [Math.round(x / G), Math.round(y / G)], ok = (i, j) => i >= 0 && j >= 0 && i < gw && j < gh && isFree(i * G, j * G);
    const goal = nearest(...to), [si, sj] = cell(nearest(...from)), [ti, tj] = cell(goal);
    const N = gw * gh, g = new Float32Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    const heap = [], push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const s = sj * gw + si, t = tj * gw + ti; g[s] = 0; push(s, 0);
    const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    while (heap.length) {
      const [, k] = pop(); if (done[k]) continue; done[k] = 1; if (k === t) break;
      const i = k % gw, j = (k - i) / gw;
      for (const [di, dj, c] of D) {
        const ni = i + di, nj = j + dj; if (!ok(ni, nj) || (di && dj && (!ok(i + di, j) || !ok(i, j + dj)))) continue;
        const nk = nj * gw + ni, ng = g[k] + c; if (ng < g[nk]) { g[nk] = ng; prev[nk] = k; push(nk, ng + Math.hypot(ti - ni, tj - nj)); }
      }
    }
    if (prev[t] < 0 && s !== t) return [];
    const pts = []; for (let k = t; k >= 0 && k !== s; k = prev[k]) pts.push([(k % gw) * G, Math.floor(k / gw) * G]);
    pts.reverse(); pts[pts.length - 1] = goal;
    const out = []; let a = from;
    for (let i = 0; i < pts.length;) { let j = pts.length - 1; while (j > i && !clear(a, pts[j])) j--; out.push(pts[j]); a = pts[j]; i = j + 1; }
    return out;
  }

  const ready = new Promise(res => {
    if (typeof document === 'undefined') return res();
    const img = new Image(); img.onload = () => { try { build(img); } catch (e) { free = null; } res(); }; img.onerror = () => res();
    img.src = 'assets/campus-pixel.png';
  });

  root.World = { W, H, ready, isFree, nearest, route };
})(typeof window !== 'undefined' ? window : globalThis);
