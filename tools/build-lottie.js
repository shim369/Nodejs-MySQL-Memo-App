// Lottie JSON(lottie/*.json)と public/js/animations.js を生成するスクリプト
//   node tools/build-lottie.js          … 図形から作り直して、まとめ直す
//   node tools/build-lottie.js --bundle … lottie/*.json を手で編集したあと、まとめ直すだけ
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'lottie');

/* ---------- 部品 ---------- */
const INK = '#2C1A63';
const rgb = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).concat(1);
const n = (v) => +v.toFixed(2);
const fix = (v) => ({ a: 0, k: v });
// frames: [[時刻, 値], ...]  linear=true で等速
const anim = (frames, linear) => ({
  a: 1,
  k: frames.map(([t, v], i) => {
    const s = Array.isArray(v) || typeof v === 'object' ? (Array.isArray(v) ? v : [v]) : [v];
    if (i === frames.length - 1) return { t, s };
    return linear
      ? { t, s, o: { x: 0.167, y: 0.167 }, i: { x: 0.833, y: 0.833 } }
      : { t, s, o: { x: 0.42, y: 0 }, i: { x: 0.58, y: 1 } };
  }),
});
const val = (v) => (v && typeof v === 'object' && 'a' in v ? v : fix(v));
const poly = (pts) => {
  const v = typeof pts === 'string' ? pts.split(' ').map((p) => p.split(',').map(Number)) : pts;
  return { c: true, v, i: v.map(() => [0, 0]), o: v.map(() => [0, 0]) };
};
const sh = (k) => ({ ty: 'sh', ks: val(k) });
const fill = (c) => ({ ty: 'fl', c: val(typeof c === 'string' ? rgb(c) : c), o: fix(100), r: 1 });
const stroke = (c, w, d) => ({ ty: 'st', c: fix(rgb(c)), o: fix(100), w: fix(w), lc: 2, lj: 2, ...(d ? { d } : {}) });
const tr = (o = {}) => ({ ty: 'tr', p: val(o.p || [0, 0]), a: val(o.a || [0, 0]), s: val(o.s || [100, 100]), r: val(o.r || 0), o: val(o.o ?? 100) });
const g = (items, o) => ({ ty: 'gr', it: [...items, tr(o)] });
const face = (pts, c) => g([sh(poly(pts)), fill(c)]);
const circle = (x, y, r, c, o) => g([{ ty: 'el', p: fix([0, 0]), s: fix([r * 2, r * 2]) }, fill(c)], { p: [x, y], ...o });
const oval = (x, y, w, h, c, o) => g([{ ty: 'el', p: fix([0, 0]), s: fix([w, h]) }, fill(c)], { p: [x, y], ...o });
const box = (x, y, w, h, r, c) => g([{ ty: 'rc', p: fix([x + w / 2, y + h / 2]), s: fix([w, h]), r: fix(r) }, fill(c)]);
const line = (pts, c, w) => g([sh({ ...poly(pts), c: false }), stroke(c, w)]);
const layer = (nm, shapes, o = {}) => ({
  ty: 4, nm, sr: 1, st: 0, bm: 0, ao: 0,
  ks: { p: val(o.p || [0, 0]), a: val(o.a || [0, 0]), s: val(o.s || [100, 100]), r: val(o.r || 0), o: val(o.o ?? 100) },
  shapes,
});
const comp = (nm, w, h, op, layers) => ({
  v: '5.9.0', fr: 30, ip: 0, op, w, h, nm, ddd: 0, assets: [],
  layers: layers.map((l, i) => ({ ddd: 0, ind: i + 1, ip: 0, op, ...l })), // 先頭が最前面
});
// 往復する動き(phase は 0〜1)
const swing = (op, mid, amp, phase = 0, cycles = 1) => {
  const f = [];
  const N = 12 * cycles;
  for (let i = 0; i <= N; i++) {
    const s = Math.sin(2 * Math.PI * ((i / N) * cycles + phase));
    f.push([n((op * i) / N), Array.isArray(mid) ? mid.map((m, j) => n(m + amp[j] * s)) : n(mid + amp * s)]);
  }
  return anim(f, true);
};

/* ---------- 図形 ---------- */
const planeShapes = () => [
  face('200,20 0,80 70,108', '#FFFFFF'),
  face('200,20 105,122 160,166', '#E6E0FF'),
  face('200,20 70,108 80,168 105,122', '#8E7BD6'),
];
const cloudShapes = (c) => [box(0, 40, 200, 50, 25, c), circle(70, 44, 38, c), circle(122, 34, 46, c)];
const boatShapes = () => [
  face('0,40 100,70 100,122 44,122', '#FFE14D'), face('200,40 100,70 100,122 156,122', '#F5BE1E'),
  face('100,-10 52,70 100,70', '#FFFFFF'), face('100,-10 148,70 100,70', '#E6E0FF'),
];

/* ---------- 1. ヒーロー:太陽・雲・紙飛行機・軌跡 ---------- */
function hero() {
  const op = 240;
  const trail = {
    c: false,
    // 終点は大きい紙飛行機の胴体の内側。飛行機が揺れても線の端が見えないようにする
    v: [[0, 860], [160, 700], [120, 390], [465, 443]],
    o: [[60, -60], [60, -60], [-140, -30], [0, 0]],
    i: [[0, 0], [-60, 60], [140, 30], [-170, 150]],
  };
  const dash = [{ n: 'd', v: fix(4) }, { n: 'g', v: fix(18) }, { n: 'o', v: anim([[0, 0], [op, -220]], true) }];
  return comp('hero', 800, 860, op, [
    layer('plane-main', planeShapes(), { a: [100, 90], p: swing(op, [445, 455], [6, 20]), s: [205, 205], r: swing(op, -4, 3.5, 0.2) }),
    layer('cloud-right', cloudShapes('#D9BDFF'), { p: swing(op, [628, 440], [-22, 0], 0.1), s: [110, 110] }),
    layer('cloud-left', cloudShapes('#D9BDFF'), { p: swing(op, [222, 120], [26, 0]) }),
    layer('plane-cross', planeShapes(), {
      a: [100, 90], s: [42, 42],
      p: anim([[0, [20, 330]], [70, [190, 210]], [150, [470, 150]], [225, [790, 30]], [op, [830, 10]]], true),
      r: anim([[0, -10], [70, 4], [150, -2], [225, 2], [op, 2]]),
      o: anim([[0, 0], [25, 100], [200, 100], [225, 0], [op, 0]], true),
    }),
    layer('plane-small', planeShapes(), { a: [100, 90], s: [55, 55], p: swing(op, [660, 180], [10, 12], 0.4), r: swing(op, -14, 5, 0.6) }),
    layer('trail', [g([sh(trail), stroke('#FFFFFF', 5, dash)])]),
    layer('sun', [circle(0, 0, 250, '#FFE14D')], { p: [490, 330], s: swing(op, [100, 100], [1.6, 1.6]) }),
  ]);
}

/* ---------- 2. 雲の境目 ---------- */
function bank(nm, rows) {
  const op = 240;
  return comp(nm, 1440, 260, op, rows.map(([color, y, r0, seed], k) => {
    const items = [];
    for (let x = -60, i = 0; x < 1520; i++) {
      const r = r0 * (0.65 + 0.5 * Math.abs(Math.sin(seed + i * 2.1)));
      items.push(circle(n(x), n(y + 18 * Math.sin(i + seed)), n(r), color, { s: swing(op, [100, 100], [5, 5], (i * 0.29) % 1) }));
      x += r * 1.15;
    }
    items.push(box(-20, y, 1480, 300, 0, color));
    return layer(`bank-${k}`, items);
  }));
}

/* ---------- 3. 揺れる紙 ---------- */
function paper() {
  const op = 120;
  const at = (ph) => {
    const s = (k) => Math.sin(2 * Math.PI * (ph + k));
    const A = [286, 6], B = [282 + 5 * s(0), 176 + 3 * s(0.1)], C = [246 + 6 * s(0.05), 216 + 5 * s(0.15)], D = [6 + 7 * s(0.1), 213 + 5 * s(0.35)], Z = [0, 6], M = [143, 6];
    const w = 8 * s(0.25), b = 9 * s(0.5);
    const body = {
      c: true,
      v: [Z, M, A, B, C, D],
      o: [[47, 5 + w / 3], [47, -5 - w / 3], [2, 60], [0, 0], [-80, -7 + b], [-8, -70]],
      i: [[-4, 70], [-47, 5 + w / 3], [-47, -5 - w / 3], [1, -60], [0, 0], [80, -5 - b]],
    };
    const F = [C[0] - 6, B[1] + 4];
    const r = (p) => p.map((q) => q.map(n));
    return [{ c: true, v: r(body.v), i: r(body.i), o: r(body.o) }, poly([B, C, F].map((q) => q.map(n)))];
  };
  const N = 16, a = [], b = [];
  for (let i = 0; i <= N; i++) { const [x, y] = at(i / N); a.push([(op * i) / N, x]); b.push([(op * i) / N, y]); }
  return comp('paper', 310, 240, op, [layer('paper', [
    g([sh(anim(b, true)), fill('#C9BFF2')]),
    g([sh(anim(a, true)), fill('#FFFFFF')]),
  ], { p: [12, 6] })]);
}

/* ---------- 4. 小鳥 ---------- */
function bird(nm, c) {
  const op = 150, wing = c === '#FFFFFF' ? '#D8D0F7' : '#FFFFFF';
  const hop = anim([[0, [60, 67]], [84, [60, 67]], [90, [60, 55]], [96, [60, 67]], [102, [60, 59]], [108, [60, 67]], [op, [60, 67]]]);
  const nod = anim([[0, 0], [24, 0], [30, 16], [35, 4], [40, 16], [47, 0], [op, 0]]);
  return comp(nm, 120, 80, op, [
    layer('bird', [
      circle(16, -26, 3.4, INK, { s: anim([[0, [100, 100]], [64, [100, 100]], [67, [100, 10]], [70, [100, 100]], [op, [100, 100]]]) }),
      oval(-10, -16, 28, 17, wing, { a: [-12, 0], p: [-22, -17], r: anim([[0, 0], [84, 0], [88, -34], [92, 6], [96, -34], [102, 6], [108, 0], [op, 0]]), o: c === '#FFFFFF' ? 100 : 60 }),
      face('26,-28 42,-22 26,-17', '#FFB020'),
      oval(-2, -20, 62, 44, c),
      g([sh(poly('-26,-20 -50,-32 -44,-10')), fill(c)], { a: [-26, -20], p: [-26, -20], r: swing(op, 0, 7, 0, 5) }),
    ], { p: hop, r: nod }),
    layer('legs', [line([[-6, 0], [-6, -8]], INK, 3), line([[5, 0], [5, -8]], INK, 3)], { p: anim([[0, [60, 78]], [84, [60, 78]], [90, [60, 67]], [96, [60, 78]], [102, [60, 71]], [108, [60, 78]], [op, [60, 78]]]) }),
  ]);
}

/* ---------- 5. 吊るした折り鶴 ---------- */
function crane() {
  const op = 180, up = 45;
  const flap = (a, b) => { const f = []; for (let t = 0; t <= op; t += up) f.push([t, poly((t / up) % 2 ? b : a)]); return anim(f); };
  const P = '#FF7FA6', L = '#FFA9C3', K = '#E85A87';
  const body = [
    g([sh(flap('74,96 64,-40 98,95', '74,96 22,20 98,95')), fill(P)]),
    g([sh(flap('74,96 64,-40 134,94', '74,96 22,20 134,94')), fill(L)]),
    face('50,92 150,92 104,140', L),
    face('14,18 -18,46 24,38', K),
    face('52,96 14,18 28,22 88,112', P),
    face('120,100 214,22 150,104', P),
    g([sh(flap('96,84 168,-20 140,92', '96,84 196,34 140,92')), fill(K)]),
    line([[104, 96], [104, -140]], INK, 3),
  ];
  return comp('crane', 260, 290, op, [layer('crane', body, { a: [104, -140], p: [130, 0], r: swing(op, 0, 4) })]);
}

/* ---------- 6. 海:波・紙の船・魚 ---------- */
function sea() {
  const op = 360, H = 480;
  const wave = (nm, y, amp, len, color, turns, ph) => {
    const pts = [], step = len / 8;
    for (let x = 0; x <= 1440 + len * turns + step; x += step) pts.push(x);
    const v = pts.map((x) => [n(x), n(y + amp * Math.sin((2 * Math.PI * x) / len + ph))]);
    const t = pts.map((x) => [n(step / 3), n((step / 3) * amp * ((2 * Math.PI) / len) * Math.cos((2 * Math.PI * x) / len + ph))]);
    const last = v[v.length - 1][0];
    const k = { c: true, v: [...v, [last, H + 10], [0, H + 10]], o: [...t.map((q, i) => (i === t.length - 1 ? [0, 0] : q)), [0, 0], [0, 0]], i: [...t.map((q, i) => (i ? [-q[0], -q[1]] : [0, 0])), [0, 0], [0, 0]] };
    return layer(nm, [g([sh(k), fill(color)])], { p: anim([[0, [0, 0]], [op, [-len * turns, 0]]], true) });
  };
  const fish = (nm, c, y, s, from) => {
    const span = 1700, x0 = 1520, at = (d) => n(x0 - d);
    const wrap = op * (1 - from); // 右端に戻る時刻
    const y1 = (t) => n(y + 10 * Math.sin((2 * Math.PI * t) / op * 2));
    return layer(nm, [
      circle(26, 27, 4, INK), face('0,30 50,0 50,60', c), face('50,0 96,30 50,60', '#FFFFFF'),
      g([sh(poly('90,30 124,6 116,30 124,54')), fill(c)], { a: [90, 30], p: [90, 30], s: swing(op, [82, 100], [22, 0], 0, 12) }),
    ], { s: [s, s], p: anim([[0, [at(span * from), y1(0)]], [n(wrap / 2), [at(span * (from + (1 - from) / 2)), y1(wrap / 2)]], [n(wrap) - 0.5, [at(span), y]], [n(wrap), [at(0), y]], [op, [at(span * from), y1(0)]]], true) });
  };
  return comp('sea', 1440, H, op, [
    fish('fish-pink', '#FF7FA6', 305, 100, 0.3), fish('fish-yellow', '#FFE14D', 372, 70, 0.17), fish('fish-cyan', '#99FEFF', 350, 60, 0.45),
    wave('wave-4', 258, 14, 800, '#5A5BD6', 1, 3),
    layer('boat-small', boatShapes(), { a: [100, 122], s: [60, 60], p: swing(op, [1320, 222], [10, 7], 0.3, 2), r: swing(op, 4, 5, 0.1, 2) }),
    wave('wave-3', 190, 14, 640, '#3BB4E6', 1, 1),
    layer('boat-big', boatShapes(), { a: [100, 122], s: [150, 150], p: swing(op, [1080, 214], [16, 9], 0, 2), r: swing(op, -3, 3.5, 0.2, 2) }),
    wave('wave-2', 104, 16, 720, '#5FDDF2', 1, 2),
    wave('wave-1', 54, 15, 576, '#99FEFF', 1, 0),
  ]);
}

/* ---------- 7. 作成:紙が折れて飛行機になり飛んでいく ---------- */
function launch() {
  const op = 54, f0 = 4, f1 = 20;
  const part = (a, b, c0, c1) => g([sh(anim([[0, poly(a)], [f0, poly(a)], [f1, poly(b)], [op, poly(b)]])), fill(anim([[0, rgb(c0)], [f0, rgb(c0)], [f1, rgb(c1)], [op, rgb(c1)]]))]);
  return comp('launch', 900, 700, op, [layer('sheet', [
    part('220,0 0,0 0,110', '200,20 0,80 70,108', '#FFFFFF', '#FFFFFF'),
    part('220,0 60,150 220,150', '200,20 105,122 160,166', '#FFFFFF', '#E6E0FF'),
    part('220,0 0,110 0,150 60,150', '200,20 70,108 80,168 105,122', '#FFFFFF', '#8E7BD6'),
  ], {
    a: [100, 90],
    p: anim([[0, [170, 600]], [f1, [170, 540]], [27, [140, 556]], [op, [900, 60]]]),
    r: anim([[0, 0], [f1, -4], [27, -12], [40, 6], [op, -8]]),
    s: anim([[0, [100, 100]], [27, [115, 115]], [op, [55, 55]]]),
    o: anim([[0, 0], [4, 100], [46, 100], [op, 0]], true),
  })]);
}

/* ---------- 8. 削除:紙が丸まって落ちる ---------- */
function crumple() {
  const op = 32, cx = 155, cy = 114;
  const flat = [[12, 12], [155, 8], [298, 12], [296, 110], [292, 180], [258, 220], [130, 218], [18, 220], [14, 150], [12, 80]];
  const ring = (r, j) => flat.map((_, i) => { const t = -2.4 + (i * 2 * Math.PI) / 10, q = r * (1 + (i % 2 ? j : -j)); return [n(cx + q * Math.cos(t)), n(cy + q * Math.sin(t))]; });
  const tri = (a, b) => g([sh(anim([[0, poly(a)], [14, poly(b)], [op, poly(b)]])), fill('#C9BFF2')]);
  return comp('crumple', 310, 480, op, [layer('ball', [
    tri([[292, 180], [258, 220], [252, 184]], [[190, 112], [168, 148], [150, 118]]),
    tri([[155, 8], [156, 8], [155, 9]], [[150, 78], [172, 96], [132, 104]]),
    tri([[14, 150], [15, 150], [14, 151]], [[116, 116], [142, 126], [130, 146]]),
    g([sh(anim([[0, poly(flat)], [8, poly(ring(78, 0.16))], [14, poly(ring(46, 0.08))], [op, poly(ring(46, 0.08))]])), fill('#FFFFFF')]),
  ], {
    a: [cx, cy], p: anim([[0, [cx, cy]], [14, [cx, cy - 14]], [op, [cx + 20, 440]]]),
    r: anim([[0, 0], [14, -14], [op, 150]]), o: anim([[0, 100], [25, 100], [op, 0]], true),
  })]);
}

/* ---------- 書き出し ---------- */
if (!process.argv.includes('--bundle')) {
  const all = {
    hero: hero(),
    'clouds-top': bank('clouds-top', [['#94B3FD', 190, 80, 5], ['#A79BFE', 135, 92, 2]]),
    'clouds-mid': bank('clouds-mid', [['#94DAFF', 150, 90, 1]]),
    paper: paper(), crane: crane(), sea: sea(), launch: launch(), crumple: crumple(),
    'bird-pink': bird('bird-pink', '#FF7FA6'), 'bird-yellow': bird('bird-yellow', '#FFE14D'),
    'bird-violet': bird('bird-violet', '#B983FF'), 'bird-white': bird('bird-white', '#FFFFFF'),
  };
  for (const [k, v] of Object.entries(all)) fs.writeFileSync(path.join(DIR, `${k}.json`), JSON.stringify(v));
}
const out = {};
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) out[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
fs.writeFileSync(path.join(ROOT, 'public', 'js', 'animations.js'), `// tools/build-lottie.js が lottie/*.json から生成\nwindow.MEMO_LOTTIE = ${JSON.stringify(out)};\n`);
console.log(Object.keys(out).join(', '));
