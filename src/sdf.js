// Figures are sculpted as distance fields and turned into meshes with surface nets.
import * as THREE from 'three';

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const hyp = Math.hypot;

export class Sculpt {
  constructor() { this.p = []; this.cut = []; this.disp = null; this.grp = 0; }
  // tapered capsule from a to b
  cap(a, b, ra, rb, c, k = .05) { this.p.push({ a, b, ra, rb: rb ?? ra, c, k, t: 0, g: this.grp }); return this; }
  ell(p, r, c, k = .05) { this.p.push({ a: p, r, c, k, t: 1, g: this.grp }); return this; }
  carve(p, r, c, k = .02) { this.cut.push({ a: p, r, c, k }); return this; }
  eval(x, y, z, want) {
    let d = 9, best = 9, col = null, base = null, cur = 9, gi = 0, out = 9;
    for (const q of this.p) {
      if (q.g !== gi) { if (gi === 0) base = d; else out = Math.min(out, smin(base, d, .011)); gi = q.g; d = 9; }
      let e;
      if (q.t === 0) {
        const ax = q.b[0] - q.a[0], ay = q.b[1] - q.a[1], az = q.b[2] - q.a[2], px = x - q.a[0], py = y - q.a[1], pz = z - q.a[2];
        const h = Math.min(1, Math.max(0, (px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az || 1)));
        e = hyp(px - ax * h, py - ay * h, pz - az * h) - (q.ra + (q.rb - q.ra) * h);
      } else e = ellip(x - q.a[0], y - q.a[1], z - q.a[2], q.r);
      if (want && e < best) { best = e; col = q.c; }
      d = smin(d, e, q.k);
    }
    if (gi) d = Math.min(out, smin(base, d, .011));
    if (this.disp) d += this.disp(x, y, z);
    for (const q of this.cut) {
      const e = -ellip(x - q.a[0], y - q.a[1], z - q.a[2], q.r);
      if (want && e > d - .006) col = q.c;
      d = -smin(-d, -e, q.k);
    }
    return want ? [d, col] : d;
  }
  mesh(cell) {
    const lo = [9, 9, 9], hi = [-9, -9, -9];
    for (const q of this.p) for (const [pt, r] of q.t ? [[q.a, q.r]] : [[q.a, [q.ra, q.ra, q.ra]], [q.b, [q.rb, q.rb, q.rb]]])
      for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], pt[i] - r[i] - cell * 4); hi[i] = Math.max(hi[i], pt[i] + r[i] + cell * 4); }
    const n = lo.map((l, i) => Math.ceil((hi[i] - l) / cell) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz);
    const B = 4, R = cell * B * 1.5;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const c = this.eval(lo[0] + (i + 1.5) * cell, lo[1] + (j + 1.5) * cell, lo[2] + (k + 1.5) * cell), far = Math.abs(c) > R;
      for (let kk = k; kk < Math.min(nz, k + B); kk++) for (let jj = j; jj < Math.min(ny, j + B); jj++) for (let ii = i; ii < Math.min(nx, i + B); ii++)
        D[ii + nx * (jj + ny * kk)] = far ? c : this.eval(lo[0] + ii * cell, lo[1] + jj * cell, lo[2] + kk * cell);
    }
    const map = new Int32Array(D.length).fill(-1), pos = [], nor = [], uv = [], col = [], idx = [], E = cell * .5;
    const s = [1, nx, nx * ny], cs = []; for (let c = 0; c < 8; c++) cs.push((c & 1) + (c >> 1 & 1) * nx + (c >> 2 & 1) * nx * ny);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = i + nx * (j + ny * k); let m = 0; for (let c = 0; c < 8; c++) if (D[o + cs[c]] < 0) m |= 1 << c;
      if (m === 0 || m === 255) continue;
      let x = 0, y = 0, z = 0, cnt = 0;
      for (let a = 0; a < 8; a++) for (let ax = 0; ax < 3; ax++) { const b = a | 1 << ax; if (a === b || ((m >> a ^ m >> b) & 1) === 0) continue;
        const da = D[o + cs[a]], t = da / (da - D[o + cs[b]]); x += (a & 1) + (ax === 0 ? t : 0); y += (a >> 1 & 1) + (ax === 1 ? t : 0); z += (a >> 2 & 1) + (ax === 2 ? t : 0); cnt++; }
      const X = lo[0] + (i + x / cnt) * cell, Y = lo[1] + (j + y / cnt) * cell, Z = lo[2] + (k + z / cnt) * cell;
      map[o] = pos.length / 3; pos.push(X, Y, Z);
      let gx = this.eval(X + E, Y, Z) - this.eval(X - E, Y, Z), gy = this.eval(X, Y + E, Z) - this.eval(X, Y - E, Z), gz = this.eval(X, Y, Z + E) - this.eval(X, Y, Z - E);
      const l = hyp(gx, gy, gz) || 1; nor.push(gx / l, gy / l, gz / l); uv.push((X + Z) * 1.6, Y * 1.6);
      const c = this.eval(X, Y, Z, true)[1] || [1, 1, 1]; col.push(...c);
    }
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o = i + nx * (j + ny * k), a = D[o] < 0;
      for (let ax = 0; ax < 3; ax++) { if ((D[o + s[ax]] < 0) === a) continue;
        const u = s[(ax + 1) % 3], v = s[(ax + 2) % 3], A = map[o], Bb = map[o - u], C = map[o - u - v], Dd = map[o - v];
        if (A < 0 || Bb < 0 || C < 0 || Dd < 0) continue;
        a ? idx.push(A, Bb, C, A, C, Dd) : idx.push(A, C, Bb, A, Dd, C); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    return g;
  }
}
function ellip(x, y, z, r) { const a = hyp(x / r[0], y / r[1], z / r[2]), b = hyp(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2])); return b < 1e-6 ? -Math.min(...r) : a * (a - 1) / b; }

const SK = [.8, .77, .73], SKM = [.6, .56, .54], SK2 = [.2, .17, .17], BLK = [.06, .03, .03], SOCK = [.2, .14, .13], BONE = [.62, .56, .4];
const mir = (p, s) => [p[0] * s, p[1], p[2]];

/* ---- the Tenant: one mesh per pose, because nobody ever sees it move ---- */
const POSE = {
  stand: { pel: [0, 1.16, 0], ch: [0, 1.7, .03], nk: [0, 1.95, .1], hd: [0, 2.1, .17], hr: [.15, 0, 0],
    sh: [.23, 1.84, .03], el: [.31, 1.36, -.04], ha: [.29, .9, .1], fd: [0, -1, .12], kn: [.13, .62, .07], an: [.14, .08, 0] },
  tilt: { pel: [0, 1.12, 0], ch: [.03, 1.62, .1], nk: [.04, 1.85, .22], hd: [.1, 1.97, .3], hr: [.2, 0, -.85],
    sh: [.23, 1.75, .12], el: [.36, 1.3, .02], ha: [.27, .84, .22], fd: [.1, -1, .25], kn: [.14, .6, .12], an: [.13, .08, -.06] },
  reach: { pel: [0, 1.06, -.1], ch: [0, 1.56, .12], nk: [0, 1.76, .27], hd: [0, 1.86, .4], hr: [.05, 0, .12],
    sh: [.24, 1.7, .16], el: [.4, 1.5, .42], ha: [.24, 1.6, .82], fd: [-.12, .12, 1], kn: [.15, .6, .12], an: [.16, .08, -.12] },
  crawl: { pel: [0, .74, -.55], ch: [0, .6, .02], nk: [0, .62, .28], hd: [0, .68, .42], hr: [-.25, 0, .5],
    sh: [.24, .62, .06], el: [.56, .72, .22], ha: [.5, .06, .52], fd: [.1, -.06, 1], kn: [.5, .72, -.36], an: [.46, .06, -.82] },
  sit: { pel: [0, .56, -.02], ch: [0, 1.1, -.04], nk: [0, 1.35, .02], hd: [0, 1.5, .08], hr: [.1, 0, .08], sh: [.23, 1.24, -.03], el: [.3, .86, .06], ha: [.17, .68, .34], fd: [0, -.18, 1], kn: [.14, .66, .48], an: [.16, .08, .5] }
};
// a scanned-in sculpt for his face, fitted to the same head frame as the hand-made one
let HEAD = null;
export function useHead(src) {
  src.updateMatrixWorld(true); let geo = null; const eyes = [];
  src.traverse(o => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); if (/eye/i.test(o.material.name)) eyes.push([b.getCenter(new THREE.Vector3()), b.getSize(new THREE.Vector3()).x / 2]); else { geo = new THREE.BufferGeometry(); const P = o.geometry.attributes.position, f = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { f[i * 3] = P.getX(i); f[i * 3 + 1] = P.getY(i); f[i * 3 + 2] = P.getZ(i); } geo.setAttribute('position', new THREE.BufferAttribute(f, 3)); geo.setIndex(o.geometry.index ? Array.from(o.geometry.index.array) : null); geo.applyMatrix4(o.matrixWorld); } });
  if (!geo || eyes.length !== 2) return false; eyes.sort((a, b) => a[0].x - b[0].x);
  const mid = eyes[0][0].clone().add(eyes[1][0]).multiplyScalar(.5), k = .068 / eyes[0][0].distanceTo(eyes[1][0]);
  geo.translate(-mid.x, -mid.y, -mid.z).scale(k, k, k).translate(0, .002, .079); geo.computeVertexNormals();
  geo.scale(1.1, 1.1, 1.1); geo.translate(0, .0, -.008);
  const q = geo.attributes.position, n = q.count, nr = geo.attributes.normal, ix = geo.index.array, acc = new Float32Array(n * 4);
  for (let t = 0; t < ix.length; t += 3) for (let a = 0; a < 3; a++) { const i = ix[t + a]; for (const j of [ix[t + (a + 1) % 3], ix[t + (a + 2) % 3]]) { acc[i * 4] += q.getX(j); acc[i * 4 + 1] += q.getY(j); acc[i * 4 + 2] += q.getZ(j); acc[i * 4 + 3]++; } }
  const cav = new Float32Array(n); for (let i = 0; i < n; i++) { const c = acc[i * 4 + 3] || 1, dx = acc[i * 4] / c - q.getX(i), dy = acc[i * 4 + 1] / c - q.getY(i), dz = acc[i * 4 + 2] / c - q.getZ(i); cav[i] = (dx * nr.getX(i) + dy * nr.getY(i) + dz * nr.getZ(i)) / (Math.hypot(dx, dy, dz) + 1e-6); }
  const cv = Float32Array.from(cav); for (let r = 0; r < 2; r++) { const sm = new Float32Array(n), cn = new Float32Array(n); for (let t = 0; t < ix.length; t += 3) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { sm[ix[t + a]] += cv[ix[t + b]]; cn[ix[t + a]]++; } for (let i = 0; i < n; i++) cv[i] = sm[i] / cn[i]; }
  const q2 = q, n2 = n, uv = new Float32Array(n * 2), col = new Float32Array(n * 3), E = eyes.map(([c]) => c.clone().sub(mid).multiplyScalar(k).add(new THREE.Vector3(0, .002, .079)).multiplyScalar(1.1).add(new THREE.Vector3(0, 0, -.008)));
  for (let i = 0; i < n; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); uv[i * 2] = (x + z) * 1.6; uv[i * 2 + 1] = y * 1.6;
    const d = Math.min(...E.map(e => Math.hypot(x - e.x, y - e.y, z - e.z))), t = Math.max(0, Math.min(1, (d - eyes[0][1] * k * 1.15) / .016));
    const o = Math.max(.25, 1 - Math.max(0, cv[i]) * 2.6) * Math.min(1, 1 + cv[i] * .6); for (let a = 0; a < 3; a++) col[i * 3 + a] = (SOCK[a] * .6 + (SK[a] - SOCK[a] * .6) * t) * o; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  HEAD = { geo, eyes: E, r: eyes[0][1] * k * 1.1 }; return true;
}
export function tenant(name) {
  const P = POSE[name], s = new Sculpt();
  s.cap(P.pel, P.ch, .085, .125, SK, .09).ell(P.pel, [.135, .1, .095], SK, .08).ell([P.ch[0], P.ch[1] + .02, P.ch[2]], [.165, .16, .115], SK, .1).cap(P.ch, P.nk, .07, .045, SK, .08).cap(P.nk, [P.hd[0], P.hd[1] - .04, P.hd[2] - .03], .042, .045, SK, .04);
  for (const m of [-1, 1]) {
    const j = k => mir(P[k], m), lag = name === 'crawl' && m > 0 ? -.16 : name === 'reach' && m > 0 ? .05 : 0;
    const sh = j('sh'), el = j('el'), ha = j('ha'); ha[2] += lag; el[2] += lag * .5; if (name === 'tilt' && m > 0) { ha[1] += .1; }
    s.cap([P.ch[0], P.ch[1] + .12, P.ch[2]], sh, .05, .048, SK, .06).ell(sh, [.055, .055, .055], SK, .05).cap(sh, el, .04, .03, SK, .04).ell(el, [.036, .036, .036], SK, .03).cap(el, ha, .033, .022, SKM, .03).ell(ha, [.034, .036, .022], SK2, .03);
    const fd = new THREE.Vector3(P.fd[0] * m, P.fd[1], P.fd[2]).normalize(), side = new THREE.Vector3(['reach', 'crawl', 'sit'].includes(name) ? 1 : .35, 0, ['reach', 'crawl', 'sit'].includes(name) ? 0 : 1).normalize();
    for (let f = 0; f < 5; f++) { const o = (f - 2) * .02, sp = (f - 2) * .12, L = [.11, .17, .19, .18, .14][f];
      const a = [ha[0] + side.x * o, ha[1] + side.y * o + fd.y * .02, ha[2] + side.z * o + fd.z * .02];
      const dir = fd.clone().addScaledVector(side, sp).normalize(), b = [a[0] + dir.x * L * .55, a[1] + dir.y * L * .55 + (fd.z > .5 ? .03 : 0), a[2] + dir.z * L * .55];
      const e = [b[0] + dir.x * L * .6, b[1] + dir.y * L * .6 - (fd.z > .5 ? .05 : 0), b[2] + dir.z * L * .6 + (fd.z > .5 ? 0 : .03)];
      s.cap(a, b, .0145, .0135, SK2, .012).cap(b, e, .0135, .009, SK2, .01); }
    const hip = [P.pel[0] + .085 * m, P.pel[1] - .03, P.pel[2]], kn = j('kn'), an = j('an'); if (name === 'reach') { kn[2] += m * .16; an[2] += m * .3; } if (name === 'crawl') { kn[2] += m * .12; an[2] += m * .1; }
    s.cap(hip, kn, .062, .042, SK, .06).ell(kn, [.05, .052, .05], SK, .04).cap(kn, an, .042, .027, SKM, .04).cap([an[0], .035, an[2] - .03], [an[0] + .03 * m, .025, an[2] + .19], .035, .022, SK2, .04);
  }
  const cy = P.ch[1], cz = P.ch[2], horiz = name === 'crawl';
  for (const m of [-1, 1]) if (!horiz) s.cap([P.ch[0] + .015 * m, P.ch[1] + .15, P.ch[2] + .1], [P.ch[0] + .2 * m, P.ch[1] + .17, P.ch[2] + .03], .014, .016, SK, .02);
  s.disp = (x, y, z) => { const t = horiz ? z - cz + .02 : y - cy, X = x - P.ch[0], ax = Math.abs(X); let d = .0016 * Math.sin(x * 47 + y * 31) * Math.sin(z * 43 + y * 19);
    if (t > -.24 && t < .13 && ax < .19) { const w = Math.min(1, (t + .24) * 9) * Math.min(1, (.13 - t) * 14) * Math.min(1, ax * 22) * Math.min(1, (.19 - ax) * 25), q = Math.sin((t + ax * ax * 5 - ax * .5) * 108); d += .0085 * w * Math.max(-.35, -q); if (t < -.05 && ax < .12) d += .018 * (.12 - ax) * 6 * Math.min(1, (-.05 - t) * 8) * Math.min(1, (t + .24) * 8); } return d; };
  const body = s.mesh(.0155);
  const h = new Sculpt(), J = name === 'reach' ? .045 : name === 'crawl' ? .03 : .008;
  h.ell([0, .03, -.01], [.092, .115, .112], SK, .05).ell([0, -.035, .035], [.066, .085, .075], SK, .05).ell([0, -.115 - J, .035], [.05, .052, .055], SK, .06)
    .cap([-.045, .035, .088], [.045, .035, .088], .017, .017, SK, .03).cap([-.062, -.03, .05], [-.03, -.045, .082], .018, .014, SK, .03).cap([.062, -.03, .05], [.03, -.045, .082], .018, .014, SK, .03).cap([0, .01, .1], [0, -.03, .112], .009, .011, SK, .02)
    .carve([-.034, .004, .106], [.0205, .017, .036], SOCK, .022).carve([.034, .001, .106], [.0205, .019, .036], SOCK, .022)
    .carve([0, -.095 - J * .5, .1], [.03, .032 + J, .07], BLK, .015).carve([-.009, -.042, .118], [.005, .009, .012], BLK, .006).carve([.009, -.042, .118], [.005, .009, .012], BLK, .006);
  h.disp = (x, y, z) => .0016 * Math.sin(x * 140 + 2) * Math.sin(y * 120) * Math.sin(z * 130) + .0022 * Math.sin(y * 210) * Math.max(0, Math.abs(x) * 12 - .35);
  const head = HEAD ? HEAD.geo.clone() : h.mesh(.0062);
  for (const [g, hd] of [[body, 0], [head, 1]]) { const c = g.attributes.color, q = g.attributes.position; for (let i = 0; i < c.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), n = .5 + .25 * Math.sin(x * 17 + y * 9) * Math.sin(y * 13 + z * 21) + .25 * Math.sin(x * 41 - z * 37 + y * 23); let k = .62 + .5 * n; if (!hd && !horiz) k *= .35 + .65 * Math.min(1, Math.max(0, (y - .1) / .75)); if (hd) k *= 1 - .45 * Math.max(0, Math.min(1, (-.05 - y) * 12)); for (let a = 0; a < 3; a++) c.array[i * 3 + a] = Math.pow(c.array[i * 3 + a] * Math.sqrt(k), 2.2); } }
  const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...P.hr)).scale(new THREE.Vector3(1.22, 1.28, 1.2)).setPosition(...P.hd);
  const teeth = new Sculpt(); for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; for (const u of [1, -1]) { const y = -.095 - J * .5 + u * (.03 + J * .8); teeth.cap([Math.sin(a) * .028, y, .052 + Math.cos(a) * .03], [Math.sin(a) * .025, y - u * .02, .054 + Math.cos(a) * .03], .0042, .0016, BONE, .002); } }
  const tg = HEAD ? new THREE.BufferGeometry() : teeth.mesh(.0026); for (const g of [head, tg]) g.applyMatrix4(M);
  const eyes = HEAD ? HEAD.eyes.map(e => e.clone().applyMatrix4(M)) : [-1, 1].map(m => new THREE.Vector3(.034 * m, .002, .079).applyMatrix4(M));
  return { body, head, teeth: tg, eyes, eyeR: HEAD ? HEAD.r * 1.22 : 0 };
}

/* ---- the Vale family ---- */
export function person({ H = 1.65, seated = false, skirt = false, top = [.4, .4, .42], low = [.2, .2, .22], hair = [.12, .09, .07], long = false, bun = false, bald = false, arms = 'down', thin = 1, dress = '' }) {
  const k = H / 1.65, v = (x, y, z) => [x * k, y * k, z * k], s = new Sculpt(), skin = [.66, .58, .53];
  const pel = seated ? v(0, .56, 0) : v(0, .92, 0), ch = seated ? v(0, .98, -.04) : v(0, 1.3, -.01), nk = [ch[0], ch[1] + .18 * k, ch[2] + .01], hd = [nk[0], nk[1] + .155 * k, nk[2] + .03];
  s.cap(pel, ch, .115 * k * thin, .12 * k * thin, top, .08).ell([ch[0], ch[1] + .04 * k, ch[2]], v(.17 * thin, .14, .105), top, .08).cap([nk[0], nk[1] - .06 * k, nk[2]], [nk[0], nk[1] + .05 * k, nk[2] + .01], .05 * k, .046 * k, skin, .03);
  for (const m of [-1, 1]) {
    const sh = [.19 * k * m * thin, ch[1] + .1 * k, ch[2]];
    const el = arms === 'front' ? [.23 * k * m, ch[1] - .17 * k, .08 * k] : [.24 * k * m, ch[1] - .19 * k, ch[2] - .02];
    const ha = arms === 'front' ? [.05 * k * m, ch[1] - .16 * k, .24 * k] : seated ? [.12 * k * m, pel[1] + .13 * k, .28 * k] : [.23 * k * m, ch[1] - .46 * k, .04 * k];
    s.ell(sh, v(.062, .06, .06), top, .05).cap(sh, el, .054 * k, .044 * k, top, .04).cap(el, ha, .044 * k, .034 * k, top, .03).ell(ha, v(.034, .046, .03), skin, .02);
    for (let f = 0; f < 4; f++) s.cap([ha[0] + (f - 1.5) * .014 * k, ha[1], ha[2]], [ha[0] + (f - 1.5) * .017 * k, ha[1] - (seated || arms === 'front' ? .02 : .085) * k, ha[2] + (seated || arms === 'front' ? .08 : .01) * k], .011 * k, .008 * k, skin, .01);
    if (seated) { s.cap([.085 * k * m, pel[1], 0], [.1 * k * m, pel[1] - .02 * k, .42 * k], .085 * k, .062 * k, low, .05).cap([.1 * k * m, pel[1] - .02 * k, .42 * k], [.1 * k * m, .09 * k, .42 * k], .06 * k, .045 * k, skirt ? low : low, .04).cap([.1 * k * m, .04 * k, .4 * k], [.1 * k * m, .035 * k, .56 * k], .042 * k, .035 * k, [.05, .04, .04], .02); }
    else if (!skirt) s.cap([.085 * k * m, pel[1], 0], [.095 * k * m, .5 * k, .01], .09 * k, .066 * k, low, .04).cap([.095 * k * m, .5 * k, .01], [.1 * k * m, .07 * k, -.01], .064 * k, .052 * k, low, .03).cap([.1 * k * m, .04 * k, -.03], [.11 * k * m, .035 * k, .14 * k], .042 * k, .036 * k, [.05, .04, .04], .02);
  }
  if (skirt && !seated) s.cap(pel, [0, .16 * k, 0], .13 * k, .23 * k, low, .06);
  if (skirt && seated) s.cap([0, pel[1], .1], [0, pel[1] - .04, .4 * k], .13 * k, .13 * k, low, .06).cap([0, pel[1] - .04, .4 * k], [0, .2, .42 * k], .13 * k, .17 * k, low, .06);
  const hem = seated ? 0 : pel[1];
  s.disp = (x, y, z) => { let d = .0025 * Math.sin(y * 34 + x * 20) * Math.sin(z * 30 + x * 14); if (skirt && y < hem) { const a = Math.atan2(z, x); d += .013 * Math.sin(a * 11 + y * 2) * Math.min(1, (hem - y) * 2); } return d; };
  const body = s.mesh(.0145);
  { const c = body.attributes.color, q = body.attributes.position, set = (i, v) => c.setXYZ(i, ...v); for (let i = 0; i < q.count; i++) { const x = Math.abs(q.getX(i)), y = q.getY(i) - ch[1], z = q.getZ(i) - ch[2]; if (y > .19 * k) continue;
    if (dress === 'suit' && z > .02 && y > -.06 * k && x < (y / k + .06) * .34) set(i, x < .017 ? [.16, .05, .06] : [.72, .7, .64]);
    if (dress === 'braces' && x > .062 && x < .088 && y > -.4 * k) set(i, [.13, .08, .06]); if (dress === 'braces' && z > .04 && x < .012 && y > -.3 * k) set(i, [.24, .2, .14]);
    if (dress === 'lace' && y > .105 * k && x < .13) set(i, [.74, .7, .62]); if (dress === 'lace' && z > .04 && x < .014 && y < .1 * k && Math.sin(y * 75) > .2) set(i, [.74, .7, .62]);
    if (dress === 'sash' && y < -.22 * k && y > -.31 * k && !seated) set(i, [.36, .14, .16]); } }
  const h = new Sculpt(), lip = [.45, .24, .2], sock = [.22, .13, .12];
  h.ell([0, .035, -.01], [.078, .096, .096], skin, .04).ell([0, -.04, .02], [.058, .07, .066], skin, .05).ell([0, -.088, .035], [.028, .024, .03], skin, .04).cap([0, .012, .082], [0, -.026, .1], .008, .0125, skin, .018).cap([-.04, .024, .076], [.04, .024, .076], .011, .011, skin, .025)
    .ell([-.028, .004, .069], [.013, .01, .011], [.6, .58, .54], .004).ell([.028, .004, .069], [.013, .01, .011], [.75, .73, .68], .004).ell([-.028, .004, .08], [.006, .006, .004], [.02, .02, .02], .002).ell([.028, .004, .08], [.006, .006, .004], [.02, .02, .02], .002).cap([-.017, -.057, .08], [.017, -.057, .08], .006, .006, lip, .008)
    .carve([-.029, .006, .1], [.019, .013, .022], sock, .012).carve([.029, .006, .1], [.019, .013, .022], sock, .012);
  for (const m of [-1, 1]) h.ell([.077 * m, -.005, -.005], [.01, .025, .016], skin, .012);
  if (!bald) h.ell([0, .058, -.026], [.089, .094, .1], hair, .008); else { h.cap([-.074, .0, -.04], [0, -.01, -.1], .02, .022, hair, .01).cap([.074, .0, -.04], [0, -.01, -.1], .02, .022, hair, .01); }
  if (bun) h.ell([0, .09, -.105], [.045, .042, .04], hair, .012);
  if (long) { h.cap([-.07, .03, -.03], [-.082, -.26, -.03], .032, .02, hair, .03).cap([.07, .03, -.03], [.082, -.26, -.03], .032, .02, hair, .03).cap([0, .03, -.08], [0, -.32, -.08], .06, .045, hair, .04).cap([-.04, .03, -.07], [-.05, -.3, -.07], .05, .03, hair, .04).cap([.04, .03, -.07], [.05, -.3, -.07], .05, .03, hair, .04); }
  h.disp = (x, y, z) => (y > .05 || z < -.04 || y < -.13) ? .0018 * Math.sin(x * 260 + z * 60) : 0;
  const head = h.mesh(.0066), q = Math.max(.86, k) * 1.12; head.applyMatrix4(new THREE.Matrix4().makeRotationX(seated ? .12 : .04).scale(new THREE.Vector3(q, q, q)).setPosition(...hd));
  return { body, head };
}

/* ---- your hands: every finger has three bones, placed in the space of the thing it holds ---- */
const SKIN = [.69, .56, .5], PALM = [.73, .58, .52], RED = [.68, .45, .4], VEIN = [.63, .55, .55];
export function hand(kind) {
  const s = new Sculpt(), joints = [], tips = [], late = [];
  const finger = (pts, r, pad) => late.push(() => { s.grp++; // pts: knuckle, middle joint, end joint, tip
    for (let i = 0; i < 3; i++) { const r0 = r[i], r1 = r[i + 1]; s.cap(pts[i], pts[i + 1], r0, r1, i === 2 ? PALM : SKIN, i ? .004 : .009);
      if (i) joints.push([pts[i], r0]); const m = pts[i].map((v, k) => v * .5 + pts[i + 1][k] * .5); s.ell(m, [r0 * 1.04, r0 * 1.04, r0 * 1.04], SKIN, .006); }
    for (const i of [1, 2]) s.ell(pts[i], [r[i] * 1.07, r[i] * 1.05, r[i] * 1.07], SKIN, .005); s.ell(pts[3], [r[3] * 1.06, r[3] * 1.06, r[3] * 1.06], pad || PALM, .004); tips.push(pts); });
  let arm;
  if (kind === 'grip') { // right hand round the right side of the camera, thumb resting on its back
    const ys = [.0335, .0145, -.0045, -.0225], back = [0, -.003, 0, .006];
    for (let f = 0; f < 4; f++) { const y = ys[f], b = back[f], k = [1, 1.04, .98, .84][f]; finger([[.0835, y + .003, -.026 + b], [.0765, y + .0015, -.0665 + b * .5], [.056, y - .001, -.0795 + b * .4], [.0385, y - .0025, -.0755 + b * .6]], [.0102 * k, .0092 * k, .0082 * k, .0072 * k]); s.cap([.0865, y * .82 - .001, .03], [.0845, y + .003, -.026 + b], .0125, .0112 * k, SKIN, .016); }
    s.ell([.084, .004, .004], [.0125, .036, .036], SKIN, .02).ell([.0775, -.012, .03], [.013, .026, .026], PALM, .02); // palm and the heel of the hand
    s.cap([.083, -.016, .046], [.0745, .006, .0665], .0165, .0128, PALM, .016); finger([[.0745, .004, .0665], [.063, .0155, .0738], [.0475, .0225, .0738], [.0325, .0252, .0702]], [.0118, .0103, .0097, .0079], SKIN);
    for (let f = 0; f < 4; f++) s.cap([.0935, ys[f] * .86, .022], [.092, ys[f] + .003, -.022 + back[f]], .0021, .0017, SKIN, .007); // tendons
    for (let f = 0; f < 4; f++) s.ell([.0875, ys[f] + .003, -.026 + back[f]], [.0118, .0098, .0115], SKIN, .006);
    for (const [a, b2] of [[[.0975, -.03, .056], [.0968, -.008, .021]], [[.0968, -.008, .021], [.0958, .004, -.011]], [[.0968, -.008, .021], [.0958, .023, -.006]], [[.0975, -.03, .056], [.097, -.026, .03]], [[.097, -.026, .03], [.0958, -.017, -.012]]]) s.cap(a, b2, .0013, .001, VEIN, .005); // veins over the tendons
    s.cap([.086, -.012, .036], [.0985, -.052, .078], .0245, .0215, SKIN, .022); arm = [[.0965, -.046, .071], [.107, -.083, .113], [.124, -.132, .168], [.15, -.2, .245]];
  } else { // left hand: the print's lower left corner held between thumb and a curled forefinger
    s.cap([-.078, -.094, .004], [-.062, -.074, .0135], .0158, .0126, PALM, .016); finger([[-.062, -.074, .0135], [-.0535, -.0575, .0172], [-.0425, -.0455, .0146], [-.0305, -.0362, .0096]], [.0118, .0103, .0098, .008], SKIN);
    const F = [[[-.0635, -.083, -.026], [-.0345, -.0645, -.0395], [-.0195, -.0495, -.0285], [-.0215, -.0405, -.0125]], [[-.0655, -.0985, -.029], [-.0325, -.0845, -.042], [-.0155, -.0765, -.0265], [-.022, -.072, -.0085]], [[-.0685, -.1135, -.0265], [-.0375, -.1025, -.038], [-.0215, -.0965, -.0225], [-.0285, -.093, -.006]], [[-.0725, -.127, -.021], [-.0465, -.119, -.0315], [-.0335, -.1145, -.0185], [-.0395, -.1115, -.0045]]];
    F.forEach((q, f) => { const k = [1, 1.04, .98, .85][f]; finger(q, [.0104 * k, .0094 * k, .0084 * k, .0074 * k]); s.cap([-.0895 - f * .0035, -.109 - f * .0095, -.016 + f * .002], q[0], .0135, .0112 * k, SKIN, .015); });
    s.ell([-.079, -.107, -.0095], [.023, .027, .0155], PALM, .02).ell([-.0835, -.122, -.006], [.0165, .022, .0135], PALM, .018);
    s.cap([-.087, -.119, -.009], [-.1085, -.158, .004], .0255, .0225, SKIN, .022); arm = [[-.1045, -.151, .0015], [-.125, -.192, .017], [-.155, -.247, .04], [-.2, -.33, .075]];
  }
  for (const f of late) f();
  const wr = (x, y, z) => Math.sin(x * 900 + y * 300) * Math.sin(z * 820 - y * 410);
  s.disp = (x, y, z) => { let d = .00012 * wr(x, y, z); for (const [j, r] of joints) { const e = hyp(x - j[0], y - j[1], z - j[2]); if (e < r * 2.1) { const t = (e - r) / r; d += .00058 * Math.max(0, 1 - t * t) * (.5 + .5 * Math.sin((x * .6 + y * .25 + z) * 1050)); } } return d; };
  const g = s.mesh(.00185), p = g.attributes.position, c = g.attributes.color, uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); ax > ay && ax > az ? uv.setXY(i, z * 14, y * 14) : ay > az ? uv.setXY(i, x * 14, z * 14) : uv.setXY(i, x * 14, y * 14);
    const b = .5 + .5 * Math.sin(x * 190 + 2) * Math.sin(y * 170 + z * 130), v = .94 + .1 * b; let dirt = 0, red = 0; for (const [j, rr] of joints) red = Math.max(red, 1 - hyp(x - j[0], y - j[1], z - j[2]) / (rr * 2.1)); red = Math.max(0, red); red = red * red * (3 - 2 * red); for (const q of tips) { const t = q[3], e = hyp(x - t[0], y - t[1], z - t[2]); dirt = Math.max(dirt, 1 - e / .016); } for (let k = 0; k < 3; k++) { let q = c.array[i * 3 + k] * v * (k ? 1 - .05 * b - .13 * red : 1 - .015 * red); q *= 1 - .2 * Math.max(0, dirt); c.array[i * 3 + k] = Math.pow(q, 2.2); } }
  // thumb nail, lying along the last bone and facing the player
  const th = kind === 'grip' ? tips[4] : tips[0], // pushed in the order the fingers were made
    A = new THREE.Vector3(...th[2]), B = new THREE.Vector3(...th[3]), dir = B.clone().sub(A).normalize(), up = new THREE.Vector3(kind === 'grip' ? .1 : .22, kind === 'grip' ? .42 : .28, 1), side = new THREE.Vector3().crossVectors(dir, up).normalize(); up.crossVectors(side, dir).normalize();
  const ng = new THREE.SphereGeometry(1, 26, 18); const np = ng.attributes.position; for (let i = 0; i < np.count; i++) { let x = np.getX(i), y = np.getY(i), z = np.getZ(i); const k = Math.pow(Math.max(Math.abs(x), Math.abs(y), 1e-3), .25); np.setXYZ(i, x * .0058, y * .0074, z * .0016 + .0012 - x * x * .0031); } ng.computeVertexNormals(); { const nc = []; for (let i = 0; i < np.count; i++) { const y = np.getY(i) / .0074, e = y > .72 ? [.86, .82, .74] : y > .55 ? [.2, .15, .11] : [.74 - .06 * (1 - y), .6, .58]; nc.push(...e.map(v => v ** 2.2)); } ng.setAttribute('color', new THREE.Float32BufferAttribute(nc, 3)); } ng.applyMatrix4(new THREE.Matrix4().makeBasis(side, dir, up).setPosition(B.clone().lerp(A, .12).addScaledVector(up, .0077)));
  // sleeve: a ribbed knitted cuff turned back on itself, then loose wool with folds
  const curve = new THREE.CatmullRomCurve3(arm.map(a => new THREE.Vector3(...a))), M = 70, N = 72, sp = [], su = [], si = [], fr = curve.computeFrenetFrames(M); for (let i = 0; i <= M; i++) { const t = i / M, o = curve.getPointAt(t), cuff = t < .3; let R = cuff ? .0305 + .0025 * Math.sin(Math.min(1, t / .3) * Math.PI) : .0295 + .012 * (t - .3); if (t < .02) R -= .0035; if (i === M) R *= 1; for (let j = 0; j <= N; j++) { const a = j / N * Math.PI * 2; let r = R; if (cuff) r += .0011 * Math.sin(a * 26) * Math.min(1, t * 20); else r += .0026 * Math.sin(t * 34 + Math.sin(a * 2 + t * 5) * 1.6) * (.6 + .4 * Math.sin(a + 1)) + .0012 * Math.sin(a * 5 + t * 23); const q = o.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r); sp.push(q.x, q.y, q.z); su.push(j / N * 3, t * 3.4); } }
  { const w = N + 1; for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * w + j; si.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } const o = arm[0], k = sp.length / 3; }
  const sl = new THREE.BufferGeometry(); sl.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sl.setAttribute('uv', new THREE.Float32BufferAttribute(su, 2)); sl.setIndex(si); sl.computeVertexNormals();
  return { skin: g, nail: ng, sleeve: sl };
}
