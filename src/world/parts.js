// 第二批"积木":带洞口的墙、四坡顶、柱子栏杆、家具、街道摆件,以及把静态模型合并成少量网格的 bake()。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { box, cyl, blob, plane, at, lam, lamTex, canvasTex, pair, limb, rng, texManchu, texWood, photo, FONT } from './kit.js';
import { prop } from '../assets.js';

const shadowed = (m) => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
export const group = (...kids) => {
  const g = new THREE.Group();
  kids.forEach((k) => k && g.add(k));
  return g;
};
export const rotY = (o, a) => {
  o.rotation.y = a;
  return o;
};
// 朝向:物体默认正面朝南(+z)
export const FACE = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 };

const rgb = (c, j = 0) => `rgb(${(c[0] + j) | 0},${(c[1] + j) | 0},${(c[2] + j) | 0})`;

// ---------- 贴图 ----------
// 木花格窗:lit 为透出暖光的样子
export function texLattice(lit = false) {
  return canvasTex(128, 192, (g, w, h) => {
    if (lit) {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#ffe3a0');
      gr.addColorStop(1, '#e59a4a');
      g.fillStyle = gr;
    } else {
      g.fillStyle = '#2f3038';
    }
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a3420';
    g.lineWidth = 8;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.lineWidth = 4;
    for (let i = 1; i < 3; i++) {
      g.beginPath(); g.moveTo((w * i) / 3, 4); g.lineTo((w * i) / 3, h - 4); g.stroke();
    }
    for (let j = 1; j < 4; j++) {
      g.beginPath(); g.moveTo(4, (h * j) / 4); g.lineTo(w - 4, (h * j) / 4); g.stroke();
    }
    g.lineWidth = 3;
    for (let i = 1; i < 3; i++) for (let j = 1; j < 4; j++) g.strokeRect((w * i) / 3 - 9, (h * j) / 4 - 9, 18, 18);
  }, false);
}

// 花阶砖:骑楼下常见的彩色水泥花砖
export function texFloorTile() {
  return canvasTex(256, 256, (g, w) => {
    const n = 4, s = w / n;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i * s, y = j * s;
        g.fillStyle = '#e6d9bd';
        g.fillRect(x, y, s, s);
        g.fillStyle = (i + j) % 2 ? '#b5563c' : '#3f7a66';
        g.beginPath();
        g.moveTo(x + s / 2, y + 6); g.lineTo(x + s - 6, y + s / 2); g.lineTo(x + s / 2, y + s - 6); g.lineTo(x + 6, y + s / 2);
        g.closePath(); g.fill();
        g.fillStyle = '#e8b83a';
        g.beginPath(); g.arc(x + s / 2, y + s / 2, 9, 0, 7); g.fill();
        g.strokeStyle = '#8f8672';
        g.lineWidth = 2;
        g.strokeRect(x + 1, y + 1, s - 2, s - 2);
      }
    }
  });
}

export function texStripes(colors, n = 8) {
  return canvasTex(256, 64, (g, w, h) => {
    const sw = w / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = colors[i % colors.length];
      g.fillRect(i * sw, 0, sw + 1, h);
    }
  });
}

// 鱼鳞纹木门
export function texFishScale() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3b2a22';
    g.fillRect(0, 0, w, h);
    const r = 32;
    for (let j = -1; j < h / (r * 0.6) + 1; j++) {
      for (let i = -1; i <= w / (r * 2) + 1; i++) {
        const x = i * r * 2 + (j % 2 ? r : 0), y = j * r * 0.6;
        g.strokeStyle = 'rgba(150,112,84,.55)';
        g.lineWidth = 3;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI); g.stroke();
        g.strokeStyle = 'rgba(20,10,6,.5)';
        g.beginPath(); g.arc(x, y + 3, r, 0, Math.PI); g.stroke();
      }
    }
  });
}

// 药柜:一格格带铜拉手的小抽屉
export function texDrawers() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#5a3420';
    g.fillRect(0, 0, w, h);
    const n = 6, s = w / n;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        g.fillStyle = (i + j) % 2 ? '#8a5a34' : '#7c4f2c';
        g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
        g.fillStyle = '#efe4c4';
        g.fillRect(i * s + 9, j * s + 8, s - 18, 9);
        g.fillStyle = '#d9b04a';
        g.beginPath(); g.arc(i * s + s / 2, j * s + s * 0.66, 4, 0, 7); g.fill();
      }
    }
  });
}

// 货架:一排排瓶瓶罐罐
export function texShelf(palette = ['#c8372d', '#e8b83a', '#3f7a66', '#e6d9bd', '#3f68b0', '#d98a3a'], seed = 1) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#4a2c1a';
    g.fillRect(0, 0, w, h);
    const rows = 4, rh = h / rows;
    for (let j = 0; j < rows; j++) {
      g.fillStyle = '#2a1a10';
      g.fillRect(0, j * rh + 4, w, rh - 12);
      g.fillStyle = '#7a4f2c';
      g.fillRect(0, (j + 1) * rh - 8, w, 8);
      let x = 6;
      while (x < w - 20) {
        const bw = 14 + r() * 16, bh = 18 + r() * (rh - 34);
        g.fillStyle = palette[(r() * palette.length) | 0];
        if (r() > 0.5) g.fillRect(x, (j + 1) * rh - 8 - bh, bw, bh);
        else {
          g.beginPath(); g.ellipse(x + bw / 2, (j + 1) * rh - 8 - bh / 2, bw / 2, bh / 2, 0, 0, 7); g.fill();
        }
        x += bw + 4;
      }
    }
  });
}

// 月份牌风格的招贴画(抽象的旗袍仕女)
export function texPoster() {
  return canvasTex(256, 384, (g, w, h) => {
    g.fillStyle = '#efe2c0';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a2a1e';
    g.lineWidth = 10;
    g.strokeRect(8, 8, w - 16, h - 16);
    const gr = g.createLinearGradient(0, 40, 0, h);
    gr.addColorStop(0, '#d9c8a0');
    gr.addColorStop(1, '#c9a878');
    g.fillStyle = gr;
    g.fillRect(24, 24, w - 48, h - 48);
    g.fillStyle = '#b3261e';
    g.beginPath(); g.moveTo(54, h - 24); g.quadraticCurveTo(64, 230, 128, 222); g.quadraticCurveTo(192, 230, 202, h - 24); g.closePath(); g.fill();
    g.fillStyle = '#f1d3b4';
    g.fillRect(114, 196, 28, 36);
    g.beginPath(); g.ellipse(128, 150, 44, 54, 0, 0, 7); g.fill();
    g.fillStyle = '#1c1410';
    g.beginPath(); g.ellipse(128, 118, 50, 34, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(84, 150, 14, 40, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(172, 150, 14, 40, 0, 0, 7); g.fill();
    g.fillStyle = '#e8b83a';
    for (const [x, y] of [[96, 290], [150, 270], [120, 330], [170, 320]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  }, false);
}

// 街道的麻石长条板
export function texStreet() {
  const S = 512, cw = 64;
  const r = rng(13);
  const slabs = [];
  for (let x = 0; x < S; x += cw) {
    let y = -((r() * 120) | 0);
    while (y < S) {
      const sh = 150 + r() * 110;
      slabs.push([x, y, sh, (r() - 0.5) * 24, r()]);
      y += sh;
    }
  }
  return pair(S, S, (g) => {
    g.fillStyle = '#857c6a';
    g.fillRect(0, 0, S, S);
    for (const [x, y, sh, j, k] of slabs) {
      g.fillStyle = rgb([186, 178, 160], j);
      g.fillRect(x + 2, y + 2, cw - 4, sh - 4);
      g.fillStyle = 'rgba(255,255,255,.12)';
      g.fillRect(x + 2, y + 2, 2, sh - 4);
      g.fillStyle = 'rgba(0,0,0,.10)';
      g.fillRect(x + cw - 5, y + 2, 3, sh - 4);
      if (k > 0.75) {
        g.strokeStyle = 'rgba(60,50,38,.3)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x + 8, y + sh * 0.3);
        g.lineTo(x + cw * 0.5, y + sh * 0.42);
        g.lineTo(x + cw - 8, y + sh * 0.36);
        g.stroke();
      }
    }
  }, (g) => {
    g.fillStyle = 'rgb(30,30,30)';
    g.fillRect(0, 0, S, S);
    for (const [x, y, sh, j] of slabs) {
      g.fillStyle = 'rgb(170,170,170)';
      g.fillRect(x + 2, y + 2, cw - 4, sh - 4);
      const v = (212 + j) | 0;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x + 5, y + 5, cw - 10, sh - 10);
    }
  }, 1.6);
}

// 百叶窗扇
const louvers = {};
export function louverMat(color = '#3f6b52') {
  return (louvers[color] ??= lamTex(
    canvasTex(64, 128, (g, w, h) => {
      g.fillStyle = color;
      g.fillRect(0, 0, w, h);
      for (let y = 8; y < h - 8; y += 8) {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(7, y, w - 14, 3);
        g.fillStyle = 'rgba(255,255,255,.18)';
        g.fillRect(7, y + 3, w - 14, 2);
      }
      g.strokeStyle = 'rgba(0,0,0,.3)';
      g.lineWidth = 4;
      g.strokeRect(2, 2, w - 4, h - 4);
    }, false)
  ));
}

// 戏台的大红幕布
export function texCurtain(base = [176, 34, 30]) {
  return canvasTex(256, 256, (g, w, h) => {
    const n = 10, s = w / n;
    for (let i = 0; i < n; i++) {
      const gr = g.createLinearGradient(i * s, 0, (i + 1) * s, 0);
      gr.addColorStop(0, rgb(base, -46));
      gr.addColorStop(0.5, rgb(base, 26));
      gr.addColorStop(1, rgb(base, -46));
      g.fillStyle = gr;
      g.fillRect(i * s, 0, s + 1, h);
    }
    g.fillStyle = '#e8b83a';
    g.fillRect(0, h - 22, w, 10);
  });
}

export function texRug() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#8a2420';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e0b04a';
    g.lineWidth = 8;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.lineWidth = 3;
    g.strokeRect(30, 30, w - 60, h - 60);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(Math.PI / 4);
    g.strokeRect(-50, -50, 100, 100);
    g.fillStyle = '#e0b04a';
    g.fillRect(-18, -18, 36, 36);
    g.restore();
  }, false);
}

export function texClock() {
  return canvasTex(128, 128, (g) => {
    g.fillStyle = '#5a3420';
    g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.fillStyle = '#f3ead2';
    g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill();
    g.fillStyle = '#2a1c14';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath(); g.arc(64 + Math.sin(a) * 42, 64 - Math.cos(a) * 42, i % 3 ? 2 : 4, 0, 7); g.fill();
    }
    g.strokeStyle = '#2a1c14';
    g.lineCap = 'round';
    g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 20, 64 - 16); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 - 8, 64 - 36); g.stroke();
  }, false);
}

// 红底方牌:福字斗方 / 医馆的葫芦
export function texRedSquare(kind = 'fu') {
  return canvasTex(128, 128, (g) => {
    g.fillStyle = '#c0281e';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#e8b83a';
    g.lineWidth = 5;
    g.strokeRect(6, 6, 116, 116);
    if (kind === 'fu') {
      g.save();
      g.translate(64, 66);
      g.rotate(-Math.PI / 4);
      g.fillStyle = '#1c1410';
      g.font = `bold 82px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('福', 0, 0);
      g.restore();
    } else {
      g.fillStyle = '#e8b83a';
      g.beginPath(); g.arc(64, 80, 28, 0, 7); g.fill();
      g.beginPath(); g.arc(64, 44, 17, 0, 7); g.fill();
      g.fillRect(60, 16, 8, 14);
    }
  }, false);
}

// 室内的木板墙
export function texPanel() {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(31), n = 8, pw = w / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = rgb([186, 116, 50], (r() - 0.5) * 22);
      g.fillRect(i * pw, 0, pw, h);
      g.fillStyle = 'rgba(70,34,10,.5)';
      g.fillRect(i * pw, 0, 2.5, h);
    }
  });
}

// ---------- 墙体与屋顶 ----------
// 带洞口的墙:沿 x 方向长 len、高 h、厚 thick,原点在墙脚中心,墙面朝 ±z。
// openings: [{ x, w, h, y, arch }]  x 为洞口中心;y 省略或为 0 表示落地的门洞;arch 为半圆拱顶(拱高含在 h 里)
export function wallHoles(len, h, thick, openings, material, tile = 1.4) {
  const sh = new THREE.Shape();
  sh.moveTo(-len / 2, 0);
  for (const o of openings.filter((q) => !q.y).sort((a, b) => a.x - b.x)) {
    const l = o.x - o.w / 2, r = o.x + o.w / 2;
    sh.lineTo(l, 0);
    if (o.arch) {
      const ry = o.h - o.w / 2;
      sh.lineTo(l, ry);
      sh.absarc(o.x, ry, o.w / 2, Math.PI, 0, true);
    } else {
      sh.lineTo(l, o.h);
      sh.lineTo(r, o.h);
    }
    sh.lineTo(r, 0);
  }
  sh.lineTo(len / 2, 0);
  sh.lineTo(len / 2, h);
  sh.lineTo(-len / 2, h);
  sh.closePath();
  for (const o of openings) {
    if (!o.y) continue;
    const l = o.x - o.w / 2, r = o.x + o.w / 2;
    const p = new THREE.Path();
    p.moveTo(l, o.y);
    p.lineTo(r, o.y);
    if (o.arch) {
      const ry = o.y + o.h - o.w / 2;
      p.lineTo(r, ry);
      p.absarc(o.x, ry, o.w / 2, 0, Math.PI, false);
    } else {
      p.lineTo(r, o.y + o.h);
      p.lineTo(l, o.y + o.h);
    }
    p.closePath();
    sh.holes.push(p);
  }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 10 });
  geo.translate(0, 0, -thick / 2);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  return shadowed(new THREE.Mesh(geo, material));
}

// 半圆拱券的边饰,原点在拱心,朝 +z 凸出 depth
export function archTrim(w, t, depth, material) {
  const sh = new THREE.Shape();
  const R = w / 2 + t, r = w / 2;
  sh.moveTo(-R, 0);
  sh.absarc(0, 0, R, Math.PI, 0, true);
  sh.lineTo(r, 0);
  sh.absarc(0, 0, r, 0, Math.PI, false);
  sh.closePath();
  return shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 10 }), material));
}

// 任意截面的棱柱:pts 是 XY 平面上的轮廓,沿 z 拉伸 depth
export function prism(pts, depth, material) {
  const sh = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  sh.closePath();
  return shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), material));
}

// 四坡顶(庑殿):w×d 为墙身尺寸,屋脊沿 x。原点在墙顶中心。
export function hipRoof(w, d, rise, material, o = {}) {
  const { overhang = 0.7, tile = 1.2, trim } = o;
  const W = w + overhang * 2, D = d + overhang * 2, rl = Math.max(0.01, (W - D) / 2);
  const sl = Math.hypot(rise, D / 2);
  const A = [-W / 2, 0, D / 2], B = [W / 2, 0, D / 2], C = [W / 2, 0, -D / 2], E = [-W / 2, 0, -D / 2];
  const R1 = [-rl, rise, 0], R2 = [rl, rise, 0];
  const pos = [], uv = [];
  const tri = (p, q, r, a, b, c) => {
    pos.push(...p, ...q, ...r);
    uv.push(a[0] / tile, a[1] / tile, b[0] / tile, b[1] / tile, c[0] / tile, c[1] / tile);
  };
  const u1 = [W / 2 - rl, sl], u2 = [W / 2 + rl, sl];
  tri(A, B, R2, [0, 0], [W, 0], u2);
  tri(A, R2, R1, [0, 0], u2, u1);
  tri(C, E, R1, [0, 0], [W, 0], u2);
  tri(C, R1, R2, [0, 0], u2, u1);
  tri(B, C, R2, [0, 0], [D, 0], [D / 2, sl]);
  tri(E, A, R1, [0, 0], [D, 0], [D / 2, sl]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const g = new THREE.Group();
  g.add(shadowed(new THREE.Mesh(geo, material)));
  const tm = trim || material;
  g.add(at(box(W, 0.16, D, tm, tile), 0, -0.08, 0)); // 檐口
  g.add(at(box(rl * 2 + 0.4, 0.22, 0.32, tm, tile), 0, rise + 0.06, 0)); // 正脊
  for (const [corner, ridge] of [[A, R1], [B, R2], [C, R2], [E, R1]]) g.add(beam(corner, [ridge[0], ridge[1] + 0.04, ridge[2]], 0.2, tm));
  // 瓦垄:顺着每个坡面往上铺,到斜脊为止
  if (o.ridges) {
    const rr = 0.045, lift = 0.03, wx = W / 2 - rl;
    for (let x = -W / 2 + 0.075; x < W / 2; x += 0.3) {
      const t = Math.abs(x) <= rl ? 0 : (Math.abs(x) - rl) / wx;
      if (t > 0.94) continue;
      for (const s of [1, -1]) g.add(limb([x, lift, (s * D) / 2], [x, rise * (1 - t) + lift, (s * t * D) / 2], rr, rr, material, 5));
    }
    for (let z = -D / 2 + 0.075; z < D / 2; z += 0.3) {
      const t = Math.abs(z) / (D / 2);
      if (t > 0.94) continue;
      for (const s of [1, -1]) g.add(limb([(s * W) / 2, lift, z], [s * (rl + wx * t), rise * (1 - t) + lift, z], rr, rr, material, 5));
    }
  }
  return g;
}

// 连接两点的方梁
export function beam(p1, p2, thick, material) {
  const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2);
  const m = box(thick, thick, a.distanceTo(b), material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.lookAt(b);
  return m;
}

// 旋转体:pts 为 [半径, 高度] 轮廓
export function lathe(pts, material, seg = 12) {
  return shadowed(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), material));
}

// ---------- 建筑小件 ----------
const mats = {};
const M = (key, make) => (mats[key] ??= make());
const stoneM = () => M('stone', () => lam('#b8b2a4'));
// 把模型包一层再返回:调用方之后会直接改返回值的 position / rotation,不能冲掉模型自己的摆正和偏移
const wrap = (obj, dy = 0) => {
  if (!obj) return null;
  obj.position.y += dy;
  const g = new THREE.Group();
  g.add(obj);
  return g;
};
const whiteM = () => M('white', () => lam('#efe9dc'));
const darkWoodM = () => M('darkWood', () => lam('#4a2c1a'));
const redWoodM = () => M('redWood', () => lam('#7a2c20'));
const woodM = () => M('wood', () => photo('weathered_brown_planks', () => lamTex(texWood())));
const blackM = () => M('black', () => lam('#22201e'));
const goldM = () => M('gold', () => lam('#d9a93a'));

export function manchuMat() {
  return M('manchuDS', () => {
    const map = texManchu();
    return new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.4, side: THREE.DoubleSide });
  });
}
export function latticeMat(lit) {
  return M('lattice' + lit, () => {
    const map = texLattice(lit);
    return new THREE.MeshLambertMaterial({
      map, side: THREE.DoubleSide,
      ...(lit ? { emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.75 } : {}),
    });
  });
}

// 圆柱(罗马柱):带柱础和柱头
export function roundColumn(r, h, material = whiteM()) {
  return group(
    at(cyl(r, r * 1.08, h - 0.5, 14, material), 0, h / 2, 0),
    at(box(r * 2.8, 0.25, r * 2.8, material), 0, 0.125, 0),
    at(cyl(r * 1.25, r * 1.25, 0.12, 14, material), 0, 0.31, 0),
    at(cyl(r * 1.3, r * 1.05, 0.16, 14, material), 0, h - 0.33, 0),
    at(box(r * 2.9, 0.25, r * 2.9, material), 0, h - 0.125, 0)
  );
}

// 方柱:带石础和柱头线脚
export function pier(w, h, material, capMat = whiteM()) {
  return group(
    at(box(w, h, w, material), 0, h / 2, 0),
    at(box(w + 0.16, 0.5, w + 0.16, stoneM()), 0, 0.25, 0),
    at(box(w + 0.14, 0.16, w + 0.14, capMat), 0, h - 0.45, 0)
  );
}

// 宝瓶栏杆,沿 x 方向,原点在一端的地面
export function balustrade(len, material = stoneM()) {
  const g = new THREE.Group();
  g.add(at(box(len, 0.1, 0.26, material), len / 2, 0.05, 0));
  g.add(at(box(len, 0.12, 0.3, material), len / 2, 0.86, 0));
  const n = Math.max(1, Math.round(len / 0.36));
  const profile = [[0.05, 0], [0.09, 0.1], [0.1, 0.25], [0.05, 0.45], [0.07, 0.62], [0.05, 0.7]];
  for (let i = 0; i < n; i++) g.add(at(lathe(profile, material, 6), ((i + 0.5) * len) / n, 0.1, 0));
  for (const x of [0, len]) {
    g.add(at(box(0.3, 1.0, 0.3, material), x, 0.5, 0));
    g.add(at(box(0.38, 0.1, 0.38, material), x, 1.05, 0));
  }
  return g;
}

// 墙头的瓦顶压檐,沿 x 方向
export function wallCap(len, depth, material) {
  const g = new THREE.Group();
  for (const s of [1, -1]) {
    const slab = box(len, 0.07, depth * 0.62, material, 0.8);
    slab.position.set(0, 0.1, (s * depth) / 4);
    slab.rotation.x = s * 0.42;
    g.add(slab);
  }
  g.add(at(box(len, 0.1, 0.14, material, 0.8), 0, 0.24, 0));
  return g;
}

export function lantern(scale = 1) {
  const red = M('lantern', () => lam('#d4301f', { emissive: '#ff4a2a', emissiveIntensity: 0.7 }));
  const body = blob(0.24, red, 2);
  body.scale.set(1, 0.84, 1);
  const g = group(
    body,
    at(cyl(0.1, 0.1, 0.06, 8, goldM()), 0, 0.2, 0),
    at(cyl(0.1, 0.1, 0.06, 8, goldM()), 0, -0.2, 0),
    at(cyl(0.02, 0.012, 0.3, 4, red), 0, -0.38, 0),
    at(cyl(0.008, 0.008, 0.34, 4, blackM()), 0, 0.4, 0)
  );
  g.scale.setScalar(scale);
  return g;
}

// 瓷瓶 / 陶缸
export function vase(scale = 1, color = '#e9eef0', band = '#2f5fa0') {
  const real = wrap(prop('antique_ceramic_vase_01', { h: 0.74 * scale }));
  if (real) return real;
  const g = group(
    lathe([[0.1, 0], [0.2, 0.12], [0.24, 0.32], [0.16, 0.52], [0.08, 0.64], [0.12, 0.74]], M('vase' + color, () => lam(color)), 12),
    at(cyl(0.245, 0.245, 0.05, 12, M('band' + band, () => lam(band))), 0, 0.3, 0)
  );
  g.scale.setScalar(scale);
  return g;
}
export function jar(scale = 1, color = '#6a442e') {
  // 上了釉的陶缸:轮廓多取几个点更圆润,釉面略带反光
  const m = lathe([[0.2, 0], [0.28, 0.06], [0.36, 0.2], [0.4, 0.4], [0.38, 0.56], [0.3, 0.68], [0.22, 0.74], [0.24, 0.78], [0.27, 0.8], [0.25, 0.81]],
    M('jar' + color, () => lam(color, { roughness: 0.38 })), 28);
  m.scale.setScalar(scale);
  return m;
}

// ---------- 家具 ----------
export function tableSq(size = 1.2, h = 0.8, material = redWoodM()) {
  const real = wrap(prop('chinese_stool', { w: size, d: size, h }));
  if (real) return real;
  const g = group(at(box(size, 0.08, size, material), 0, h - 0.04, 0), at(box(size - 0.16, 0.1, size - 0.16, material), 0, h - 0.14, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(box(0.09, h - 0.08, 0.09, material), sx * (size / 2 - 0.1), (h - 0.08) / 2, sz * (size / 2 - 0.1)));
  return g;
}

export function stool(material = redWoodM()) {
  const real = wrap(prop('WoodenTable_02', { h: 0.48 }));
  if (real) return real;
  const g = group(at(cyl(0.2, 0.2, 0.06, 10, material), 0, 0.45, 0));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.283 + 0.785;
    g.add(at(box(0.05, 0.42, 0.05, material), Math.cos(a) * 0.15, 0.21, Math.sin(a) * 0.15));
  }
  return g;
}

// 靠背椅,椅面朝 +z
export function chair(material = redWoodM()) {
  const real = wrap(prop('chinese_armchair', { h: 1.15 }));
  if (real) return real;
  const g = group(at(box(0.5, 0.06, 0.48, material), 0, 0.47, 0), at(box(0.5, 0.5, 0.05, material), 0, 0.82, -0.22), at(box(0.56, 0.07, 0.07, material), 0, 1.1, -0.22));
  for (const sx of [-1, 1]) {
    g.add(at(box(0.05, 0.47, 0.05, material), sx * 0.21, 0.235, 0.2));
    g.add(at(box(0.05, 1.08, 0.05, material), sx * 0.21, 0.54, -0.22));
  }
  return g;
}

export function bench(len = 1.6, material = woodM()) {
  const real = wrap(prop('wooden_stool_02', { w: len, h: 0.46, d: 0.36 }));
  if (real) return real;
  return group(
    at(box(len, 0.07, 0.34, material, 1), 0, 0.44, 0),
    at(box(0.08, 0.44, 0.3, darkWoodM()), -len / 2 + 0.2, 0.22, 0),
    at(box(0.08, 0.44, 0.3, darkWoodM()), len / 2 - 0.2, 0.22, 0)
  );
}

export function crate(s = 0.6, material = woodM()) {
  const real = wrap(prop('wooden_crate_02', { h: s }), -s / 2); // 原来的木箱以中心为原点,保持一致
  if (real) return real;
  return group(box(s, s, s, material, 0.8), at(box(s + 0.04, 0.06, s + 0.04, darkWoodM()), 0, s / 2 - 0.06, 0), at(box(s + 0.04, 0.06, s + 0.04, darkWoodM()), 0, -s / 2 + 0.06, 0));
}

export function sack(color = '#c9b48a') {
  const m = blob(0.34, M('sack' + color, () => lam(color)), 1);
  m.scale.set(1, 0.7, 0.78);
  return m;
}

// 竹箩筐,可以装东西(fill 为内容物颜色)
export function basket(r = 0.32, h = 0.3, fill) {
  const real = prop('wicker_basket_02', { part: 0, w: r * 2, d: r * 2, h: Math.max(h, r * 1.2) });
  if (real) {
    const top = Math.max(h, r * 1.2);
    if (fill) real.add(at(cyl(r * 0.8, r * 0.8, 0.04, 14, M('fill' + fill, () => lam(fill))), 0, top * 0.86, 0));
    return wrap(real);
  }
  const g = group(at(cyl(r, r * 0.8, h, 12, M('basket', () => lam('#c9a55c'))), 0, h / 2, 0));
  if (fill) g.add(at(cyl(r * 0.92, r * 0.92, 0.04, 12, M('fill' + fill, () => lam(fill))), 0, h, 0));
  return g;
}

// 车轮:辐条木轮,轮面在 XY 平面
function wheel(R, material = blackM()) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 6, 22), material);
  rim.castShadow = true;
  g.add(rim);
  for (let i = 0; i < 6; i++) {
    const s = cyl(0.012, 0.012, R * 2, 4, material);
    s.rotation.z = (i / 6) * Math.PI;
    g.add(s);
  }
  const hub = cyl(0.06, 0.06, 0.1, 8, material);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  return g;
}

// 人力车(黄包车),车把朝 +x
export function rickshaw() {
  const black = blackM(), red = M('seatRed', () => lam('#8a2420'));
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(at(wheel(0.58), 0, 0.58, s * 0.52));
  const axle = cyl(0.03, 0.03, 1.04, 6, black);
  axle.rotation.x = Math.PI / 2;
  g.add(at(axle, 0, 0.58, 0));
  g.add(at(box(0.72, 0.34, 0.82, black), -0.02, 0.82, 0));
  g.add(at(box(0.6, 0.1, 0.72, red), 0.02, 1.03, 0));
  const back = box(0.1, 0.62, 0.82, black);
  back.rotation.z = 0.2;
  g.add(at(back, -0.42, 1.22, 0));
  g.add(at(box(0.52, 0.05, 0.72, black), 0.5, 0.6, 0));
  const hood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.86, 12, 1, true, 0, Math.PI),
    M('hood', () => lam('#2c2a28', { side: THREE.DoubleSide }))
  );
  hood.rotation.x = Math.PI / 2;
  hood.rotation.y = Math.PI / 2 + 0.5;
  hood.castShadow = true;
  g.add(at(hood, -0.18, 1.3, 0));
  for (const s of [-1, 1]) g.add(beam([0.3, 0.62, s * 0.4], [2.05, 0.82, s * 0.4], 0.045, black));
  g.add(beam([2.0, 0.82, -0.42], [2.0, 0.82, 0.42], 0.045, black));
  g.add(at(blob(0.06, goldM(), 1), 0.4, 0.98, 0.42));
  return g;
}

// 木板手推车,车把朝 +x
export function handcart() {
  const wood = woodM(), dark = darkWoodM();
  const g = group(at(box(1.6, 0.1, 0.9, wood, 1), 0, 0.62, 0), at(box(1.6, 0.26, 0.05, wood, 1), 0, 0.8, 0.45), at(box(1.6, 0.26, 0.05, wood, 1), 0, 0.8, -0.45), at(box(0.05, 0.26, 0.9, wood, 1), -0.8, 0.8, 0));
  for (const s of [-1, 1]) {
    g.add(at(wheel(0.46, dark), -0.15, 0.46, s * 0.52));
    g.add(beam([0.8, 0.62, s * 0.4], [1.7, 0.8, s * 0.4], 0.05, dark));
  }
  g.add(at(box(0.06, 0.6, 0.06, dark), 0.7, 0.3, 0));
  return g;
}

// 斜挑的布篷:沿 x 宽 w,朝 +z 挑出 depth,原点在靠墙的上沿
export function awning(w, depth, colors) {
  const tex = texStripes(colors, Math.max(4, Math.round(w / 0.5)));
  const mat = lamTex(tex, { side: THREE.DoubleSide });
  const top = box(w, 0.04, depth, mat);
  top.rotation.x = 0.32;
  top.position.set(0, -Math.sin(0.32) * depth * 0.5, Math.cos(0.32) * depth * 0.5);
  const val = box(w, 0.28, 0.03, mat);
  val.position.set(0, -Math.sin(0.32) * depth - 0.12, Math.cos(0.32) * depth);
  return group(top, val);
}

// 老式路灯
export function lampPost() {
  const real = wrap(prop('street_lamp_01', { h: 3.9 }));
  if (real) return real;
  const iron = blackM();
  const glow = M('lampGlow', () => lam('#fff0c0', { emissive: '#ffd27a', emissiveIntensity: 1.1 }));
  return group(
    at(cyl(0.05, 0.08, 3.6, 8, iron), 0, 1.8, 0),
    at(cyl(0.14, 0.16, 0.3, 8, iron), 0, 0.15, 0),
    beam([0, 3.5, 0], [0.5, 3.7, 0], 0.05, iron),
    at(cyl(0.2, 0.08, 0.12, 8, iron), 0.5, 3.66, 0),
    at(blob(0.13, glow, 1), 0.5, 3.52, 0)
  );
}

// 炊烟:几团往上飘、渐渐散开的白烟。返回的对象带 update(t)
export function smoke(n = 6, rise = 2.6) {
  const tex = M('smokeTex', () =>
    canvasTex(64, 64, (g) => {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,250,240,.9)');
      gr.addColorStop(1, 'rgba(255,250,240,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
    }, false)
  );
  const g = new THREE.Group();
  g.userData.keep = true;
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    s.layers.set(1);
    g.add(s);
    puffs.push(s);
  }
  g.update = (t) => {
    puffs.forEach((s, i) => {
      const p = (t * 0.22 + i / n) % 1;
      s.position.set(Math.sin(p * 5 + i * 2) * 0.22 * p, p * rise, Math.cos(p * 4 + i) * 0.18 * p);
      s.scale.setScalar(0.35 + p * 1.3);
      s.material.opacity = (1 - p) * 0.5 * Math.min(1, p * 6);
    });
  };
  return g;
}

// ---------- 合并静态模型 ----------
// 把 root 下所有同材质的静态网格合并成一个,把上千次绘制降到几十次。
// 带交互标记、地面标记或 keep 标记的子树保持原样(它们要被单独拾取或做动画)。
export function bake(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map();
  const dead = [];
  (function walk(o, skip) {
    if (o.userData.interactId || o.userData.ground || o.userData.keep) skip = true;
    if (o.isMesh && !skip && o.layers.mask === 1 && !Array.isArray(o.material)) {
      const key = `${o.material.uuid}|${+o.castShadow}${+o.receiveShadow}`;
      if (!buckets.has(key)) buckets.set(key, { mat: o.material, cast: o.castShadow, recv: o.receiveShadow, geos: [] });
      // 现成模型的顶点是压缩过的(16 位整数、交错存放),先统一摊成普通的浮点数组才能合并
      const src = o.geometry;
      const flat = (name, size) => {
        const at = src.attributes[name];
        if (!at) return null;
        const out = new Float32Array(at.count * size);
        for (let i = 0; i < at.count; i++) {
          out[i * size] = at.getX(i);
          out[i * size + 1] = at.getY(i);
          if (size > 2) out[i * size + 2] = at.getZ(i);
        }
        return new THREE.BufferAttribute(out, size);
      };
      let geo = new THREE.BufferGeometry();
      geo.setAttribute('position', flat('position', 3));
      const nor = flat('normal', 3);
      if (nor) geo.setAttribute('normal', nor);
      geo.setAttribute('uv', flat('uv', 2) || new THREE.BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
      if (src.index) {
        geo.setIndex(src.index.clone());
        geo = geo.toNonIndexed();
      }
      if (!nor) geo.computeVertexNormals();
      geo.applyMatrix4(o.matrixWorld);
      buckets.get(key).geos.push(geo);
      dead.push(o);
    }
    for (const c of o.children) walk(c, skip);
  })(root, false);
  for (const o of dead) o.parent.remove(o);
  const inv = root.matrixWorld.clone().invert();
  for (const b of buckets.values()) {
    const merged = mergeGeometries(b.geos);
    b.geos.forEach((g) => g.dispose());
    if (!merged) continue;
    merged.applyMatrix4(inv);
    const m = new THREE.Mesh(merged, b.mat);
    m.castShadow = b.cast;
    m.receiveShadow = b.recv;
    root.add(m);
  }
}
