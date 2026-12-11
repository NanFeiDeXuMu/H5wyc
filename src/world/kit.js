// 低模"积木"库:程序化贴图 + 常用建筑部件。场景文件只负责摆放。
import * as THREE from 'three';
import { tr, getLang } from '../i18n.js';
import { pbr, prop, hasModel } from '../assets.js';

export const FONT = '"STKaiti","KaiTi","Kaiti SC","楷体","Songti SC",serif';

// 固定种子的随机数,保证每次打开场景长得一样
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- 贴图 ----------
export function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const rgb = (c, j = 0) => `rgb(${(c[0] + j) | 0},${(c[1] + j) | 0},${(c[2] + j) | 0})`;
const grey = (v) => `rgb(${v | 0},${v | 0},${v | 0})`;

// 一张颜色贴图配一张凹凸贴图(白高黑低)。lamTex() 会自动把凹凸图挂到材质上,
// 斜阳一照,砖缝、瓦垄、木板缝就有了立体感。
export function pair(w, h, drawColor, drawBump, bumpScale = 1, repeat = true) {
  const t = canvasTex(w, h, drawColor, repeat);
  t.anisotropy = 8;
  if (drawBump) {
    const bump = canvasTex(w, h, drawBump, repeat);
    bump.colorSpace = THREE.NoColorSpace;
    t.userData.bump = bump;
    t.userData.bumpScale = bumpScale;
  }
  return t;
}
// 改平铺次数时,颜色图和凹凸图要一起改
export function setRepeat(tex, x, y) {
  tex.repeat.set(x, y);
  tex.userData.bump?.repeat.set(x, y);
  return tex;
}

// 砖墙:每块砖深浅略有不同,上沿受光、下沿背光,偶尔有几块特别深或特别浅的
export function texBrick(base = [140, 146, 150], mortar = '#b7b4aa') {
  const S = 512, rh = 32, bw = 64, rows = S / rh, cols = S / bw;
  const r = rng(7);
  const jit = [];
  for (let row = 0; row < rows; row++) {
    jit.push([]);
    for (let c = 0; c < cols; c++) {
      const odd = r();
      jit[row].push((r() - 0.5) * 22 + (odd > 0.93 ? -30 : odd < 0.06 ? 22 : 0));
    }
  }
  const each = (fn) => {
    for (let row = 0; row < rows; row++) {
      const off = (row % 2) * (bw / 2);
      for (let c = -1; c <= cols; c++) fn(c * bw + off, row * rh, jit[row][(c + cols) % cols]);
    }
  };
  return pair(S, S, (g) => {
    g.fillStyle = mortar;
    g.fillRect(0, 0, S, S);
    each((x, y, j) => {
      g.fillStyle = rgb(base, j);
      g.fillRect(x + 2, y + 2, bw - 4, rh - 4);
      g.fillStyle = 'rgba(255,255,255,.13)';
      g.fillRect(x + 2, y + 2, bw - 4, 2);
      g.fillStyle = 'rgba(0,0,0,.16)';
      g.fillRect(x + 2, y + rh - 5, bw - 4, 3);
      g.fillStyle = 'rgba(0,0,0,.06)';
      g.fillRect(x + 8 + ((j * 7) & 31), y + 9, 9, 6);
    });
  }, (g) => {
    g.fillStyle = grey(40);
    g.fillRect(0, 0, S, S);
    each((x, y, j) => {
      g.fillStyle = grey(150);
      g.fillRect(x + 2, y + 2, bw - 4, rh - 4);
      g.fillStyle = grey(205 + j * 0.8);
      g.fillRect(x + 4, y + 4, bw - 8, rh - 8);
    });
  }, 2.2);
}

// 瓦顶:一垄垄筒瓦,每片瓦压着下一片,新旧深浅不一
export function texRoof(base = [150, 92, 60]) {
  const S = 512, n = 8, sw = S / n, th = 64;
  const r = rng(17);
  const jit = [];
  for (let i = 0; i < n; i++) {
    jit.push([]);
    for (let j = 0; j < S / th; j++) jit[i].push((r() - 0.5) * 26 + (r() > 0.9 ? -22 : 0));
  }
  return pair(S, S, (g) => {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < S / th; j++) {
        const gr = g.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
        const q = jit[i][j];
        gr.addColorStop(0, rgb(base, -52 + q));
        gr.addColorStop(0.18, rgb(base, -30 + q));
        gr.addColorStop(0.5, rgb(base, 20 + q));
        gr.addColorStop(0.82, rgb(base, -30 + q));
        gr.addColorStop(1, rgb(base, -52 + q));
        g.fillStyle = gr;
        g.fillRect(i * sw, j * th, sw, th);
        // 瓦片的下沿:一道暗影,上面一道受光的亮边
        g.fillStyle = 'rgba(0,0,0,.32)';
        g.fillRect(i * sw + 6, j * th, sw - 12, 5);
        g.fillStyle = 'rgba(255,255,255,.14)';
        g.fillRect(i * sw + 8, j * th + th - 4, sw - 16, 3);
      }
    }
  }, (g) => {
    for (let i = 0; i < n; i++) {
      const gr = g.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
      gr.addColorStop(0, grey(20));
      gr.addColorStop(0.5, grey(250));
      gr.addColorStop(1, grey(20));
      g.fillStyle = gr;
      g.fillRect(i * sw, 0, sw, S);
    }
    g.fillStyle = 'rgba(0,0,0,.4)';
    for (let y = 0; y < S; y += th) g.fillRect(0, y, S, 6);
  }, 3);
}

// 木板:带木纹和板缝
export function texWood(base = [128, 86, 52]) {
  const S = 512, n = 6, pw = S / n;
  const r = rng(11);
  const tone = Array.from({ length: n }, () => (r() - 0.5) * 30);
  return pair(S, S, (g) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = rgb(base, tone[i]);
      g.fillRect(i * pw, 0, pw, S);
      // 木纹:几条微微弯曲的细线
      for (let k = 0; k < 7; k++) {
        const x0 = i * pw + 8 + r() * (pw - 16), wob = (r() - 0.5) * 10;
        g.strokeStyle = r() > 0.5 ? 'rgba(40,20,8,.16)' : 'rgba(255,230,190,.08)';
        g.lineWidth = 1 + r() * 1.5;
        g.beginPath();
        g.moveTo(x0, 0);
        g.bezierCurveTo(x0 + wob, S * 0.33, x0 - wob, S * 0.66, x0, S);
        g.stroke();
      }
      g.fillStyle = 'rgba(30,14,6,.55)';
      g.fillRect(i * pw, 0, 3, S);
      g.fillStyle = 'rgba(255,235,200,.10)';
      g.fillRect(i * pw + 3, 0, 2, S);
    }
  }, (g) => {
    g.fillStyle = grey(200);
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < n; i++) {
      g.fillStyle = grey(190 + tone[i]);
      g.fillRect(i * pw + 4, 0, pw - 4, S);
      g.fillStyle = grey(30);
      g.fillRect(i * pw, 0, 4, S);
    }
  }, 1.4);
}

export function texThatch() {
  const S = 512;
  const strokes = (g, light, dark, n, seed) => {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = r() * S, y = r() * S, len = 24 + r() * 60;
      g.strokeStyle = r() > 0.5 ? light : dark;
      g.lineWidth = 1.5 + r() * 2.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 9, y + len);
      g.stroke();
    }
  };
  return pair(S, S, (g) => {
    g.fillStyle = '#c39a55';
    g.fillRect(0, 0, S, S);
    strokes(g, 'rgba(236,204,130,.55)', 'rgba(112,78,36,.45)', 2600, 5);
    // 一层层铺上去的茅草,每层下沿有一道暗影
    g.fillStyle = 'rgba(70,44,16,.22)';
    for (let y = 0; y < S; y += 128) g.fillRect(0, y, S, 10);
  }, (g) => {
    g.fillStyle = grey(120);
    g.fillRect(0, 0, S, S);
    strokes(g, 'rgba(255,255,255,.5)', 'rgba(0,0,0,.5)', 2600, 5);
    g.fillStyle = 'rgba(0,0,0,.5)';
    for (let y = 0; y < S; y += 128) g.fillRect(0, y, S, 10);
  }, 2.5);
}

// 麻石地面:大小不一的石板,板面有深浅和细裂纹,缝里偶尔长点青苔
export function texStone() {
  const S = 512, rh = 64;
  const r = rng(3);
  const slabs = [];
  for (let y = 0; y < S; y += rh) {
    let x = 0;
    while (x < S) {
      let sw = 90 + r() * 90;
      if (S - x - sw < 70) sw = S - x;
      slabs.push([x, y, sw, (r() - 0.5) * 24, r()]);
      x += sw;
    }
  }
  return pair(S, S, (g) => {
    g.fillStyle = '#8f846f';
    g.fillRect(0, 0, S, S);
    for (const [x, y, sw, j, k] of slabs) {
      g.fillStyle = rgb([204, 191, 168], j);
      g.fillRect(x + 2, y + 2, sw - 4, rh - 4);
      g.fillStyle = 'rgba(255,255,255,.12)';
      g.fillRect(x + 2, y + 2, sw - 4, 2);
      g.fillStyle = 'rgba(0,0,0,.10)';
      g.fillRect(x + 2, y + rh - 5, sw - 4, 3);
      if (k > 0.72) {
        g.strokeStyle = 'rgba(70,56,40,.35)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x + sw * 0.2, y + 8);
        g.lineTo(x + sw * 0.45, y + rh * 0.5);
        g.lineTo(x + sw * 0.4, y + rh - 8);
        g.stroke();
      }
      if (k < 0.2) {
        g.fillStyle = 'rgba(96,120,60,.5)';
        g.fillRect(x + sw * 0.3, y + rh - 3, sw * 0.3, 3);
      }
    }
  }, (g) => {
    g.fillStyle = grey(30);
    g.fillRect(0, 0, S, S);
    for (const [x, y, sw, j] of slabs) {
      g.fillStyle = grey(170);
      g.fillRect(x + 2, y + 2, sw - 4, rh - 4);
      g.fillStyle = grey(215 + j);
      g.fillRect(x + 5, y + 5, sw - 10, rh - 10);
    }
  }, 1.6);
}

// 抹灰墙:有深浅不匀的斑驳、雨水冲下来的淡痕和几道细裂缝
export function texPlaster(base = [226, 218, 202]) {
  return canvasTex(512, 512, (g, w, h) => {
    const r = rng(9);
    g.fillStyle = rgb(base);
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const x = r() * w, y = r() * h, rad = 40 + r() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(90,70,50,.08)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 16; i++) {
      const x = r() * w, len = 120 + r() * 300, sw = 4 + r() * 10;
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, 'rgba(70,56,40,.10)');
      gr.addColorStop(1, 'rgba(70,56,40,0)');
      g.fillStyle = gr;
      g.fillRect(x, 0, sw, len);
    }
    g.strokeStyle = 'rgba(60,48,36,.16)';
    g.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      let x = r() * w, y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) g.lineTo((x += (r() - 0.5) * 50), (y += 20 + r() * 30));
      g.stroke();
    }
  });
}

// 水刷石外墙:近乎白色的底子,配合材质的颜色使用(同一张图可以染成各家骑楼的颜色)。
// 有横向的分格缝、窗下的雨痕和修补过的色块。
let stucco;
export function texStucco() {
  return (stucco ??= pair(512, 512, (g, w, h) => {
    const r = rng(23);
    g.fillStyle = '#f6f3ec';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = r() * h, rad = 30 + r() * 80;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, r() > 0.45 ? 'rgba(120,100,80,.09)' : 'rgba(255,255,255,.35)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 22; i++) {
      const x = r() * w, y0 = Math.floor(r() * 4) * 128, len = 60 + r() * 200, sw = 3 + r() * 9;
      const gr = g.createLinearGradient(0, y0, 0, y0 + len);
      gr.addColorStop(0, 'rgba(60,48,36,.22)');
      gr.addColorStop(1, 'rgba(60,48,36,0)');
      g.fillStyle = gr;
      g.fillRect(x, y0, sw, len);
    }
    for (let y = 0; y < h; y += 128) {
      g.fillStyle = 'rgba(40,30,20,.22)';
      g.fillRect(0, y, w, 3);
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.fillRect(0, y + 3, w, 2);
    }
  }, (g, w, h) => {
    g.fillStyle = grey(200);
    g.fillRect(0, 0, w, h);
    g.fillStyle = grey(60);
    for (let y = 0; y < h; y += 128) g.fillRect(0, y, w, 4);
  }, 0.8));
}
// 染成某个颜色的水刷石墙面材质
export const stuccoMat = (color) => {
  const photo = pbr('plastered_wall', { color });
  if (photo) return photo;
  const map = texStucco();
  return new THREE.MeshStandardMaterial({ color, map, bumpMap: map.userData.bump, bumpScale: 0.8, roughness: 0.9 });
};
// 照片贴图材质;素材没打包进来时退回到程序画的贴图
export const photo = (name, fallback, opts) => pbr(name, opts) || fallback();

// 满洲窗:木格 + 彩色玻璃
export function texManchu() {
  return canvasTex(256, 352, (g, w, h) => {
    const glass = ['#c8372d', '#2d62ad', '#e8b83a', '#3f9a5a', '#f1e3bd'];
    g.fillStyle = '#4a2a18';
    g.fillRect(0, 0, w, h);
    const cols = 4, rows = 6, m = 14, gap = 6;
    const cw = (w - m * 2 - gap * (cols - 1)) / cols;
    const ch = (h - m * 2 - gap * (rows - 1)) / rows;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const edge = i === 0 || i === cols - 1 || j === 0 || j === rows - 1;
        const k = edge ? (i + j) % 4 : (i + j) % 2 ? 4 : 2;
        const x = m + i * (cw + gap), y = m + j * (ch + gap);
        g.fillStyle = glass[k];
        g.fillRect(x, y, cw, ch);
        g.fillStyle = 'rgba(255,255,255,.22)';
        g.fillRect(x, y, cw, ch * 0.35);
      }
    }
    // 中央菱形花心
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(Math.PI / 4);
    g.fillStyle = '#4a2a18';
    g.fillRect(-40, -40, 80, 80);
    g.fillStyle = glass[0];
    g.fillRect(-31, -31, 62, 62);
    g.fillStyle = glass[2];
    g.fillRect(-14, -14, 28, 28);
    g.restore();
  }, false);
}

// ---------- 材质与基础几何 ----------
// 纯色材质。同样的颜色和参数只建一份,这样合并模型时才能并到一起、少画几次。
const lamCache = new Map();
export const lam = (color, extra = {}) => {
  const key = color + JSON.stringify(extra);
  if (!lamCache.has(key)) lamCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra }));
  return lamCache.get(key);
};
export const lamTex = (map, extra = {}) =>
  new THREE.MeshStandardMaterial({
    map, roughness: 0.9, metalness: 0,
    ...(map.userData.bump ? { bumpMap: map.userData.bump, bumpScale: map.userData.bumpScale } : {}),
    ...extra,
  });

function shadowed(m) {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// tile:贴图每重复一次对应多少米。不传则不平铺。
export function box(w, h, d, material, tile) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (tile) {
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) {
      for (let i = 0; i < 4; i++) {
        const k = f * 4 + i;
        uv.setXY(k, (uv.getX(k) * dims[f][0]) / tile, (uv.getY(k) * dims[f][1]) / tile);
      }
    }
  }
  return shadowed(new THREE.Mesh(g, material));
}

export function cyl(rTop, rBot, h, seg, material) {
  return shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material));
}

export function blob(r, material, detail = 1) {
  return shadowed(new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), material));
}

export function plane(w, h, material) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.receiveShadow = true;
  return m;
}

export function at(obj, x, y, z) {
  obj.position.set(x, y, z);
  return obj;
}

// ---------- 建筑部件 ----------
// 人字坡屋顶:屋脊沿 x 方向,长 w;两坡朝 ±z,跨度 d。原点在墙顶中心。
export function gableRoof(w, d, rise, material, o = {}) {
  // ridges:在瓦面上铺一垄垄凸起的筒瓦(茅草顶厚,默认不铺)
  const { overhang = 0.45, thick = 0.14, tile = 1.2, gableMat, ridges = false } = o;
  const g = new THREE.Group();
  const a = Math.atan2(rise, d / 2);
  const s = d / 2 + overhang;
  const len = s / Math.cos(a);
  const W = w + overhang * 2;
  for (const sgn of [1, -1]) {
    const slab = box(W, thick, len, material, tile);
    slab.position.set(0, rise - (s / 2) * Math.tan(a) + thick / 2, (sgn * s) / 2);
    slab.rotation.x = sgn * a;
    if (ridges) {
      const geo = new THREE.CylinderGeometry(0.045, 0.045, len, 5, 1, false);
      geo.rotateX(Math.PI / 2);
      for (let x = -W / 2 + 0.075; x < W / 2; x += 0.3) {
        const c = new THREE.Mesh(geo, material);
        c.castShadow = true;
        c.position.set(x, thick / 2 + 0.012, 0);
        slab.add(c);
      }
    }
    g.add(slab);
  }
  g.add(at(box(w + overhang * 2 + 0.06, 0.16, 0.3, material, tile), 0, rise + thick, 0));
  if (gableMat) {
    const sh = new THREE.Shape();
    sh.moveTo(-d / 2, 0);
    sh.lineTo(d / 2, 0);
    sh.lineTo(0, rise);
    sh.closePath();
    for (const sx of [1, -1]) {
      const m = shadowed(new THREE.Mesh(new THREE.ShapeGeometry(sh), gableMat));
      m.rotation.y = Math.PI / 2;
      m.position.x = (sx * w) / 2;
      g.add(m);
    }
  }
  return g;
}

// 带圆形月洞的墙:墙面在 XY 平面,长 len,洞心高 cy、半径 r
export function moonGateWall(len, h, thick, r, cy, material) {
  const fw = Math.sqrt(r * r - cy * cy);
  const sh = new THREE.Shape();
  sh.moveTo(-len / 2, 0);
  sh.lineTo(-fw, 0);
  sh.absarc(0, cy, r, Math.atan2(-cy, -fw), Math.atan2(-cy, fw), true);
  sh.lineTo(len / 2, 0);
  sh.lineTo(len / 2, h);
  sh.lineTo(-len / 2, h);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: false, curveSegments: 28 });
  geo.translate(0, 0, -thick / 2);
  return shadowed(new THREE.Mesh(geo, material));
}

// 满洲窗:木框 + 彩色玻璃(带一点自发光,黄昏里透亮),朝 +z
let manchuMat, frameMat;
export function manchuWindow(w, h) {
  manchuMat ??= (() => {
    const map = texManchu();
    return new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35 });
  })();
  frameMat ??= lam('#3f2414');
  const g = new THREE.Group();
  g.add(box(w + 0.22, h + 0.22, 0.12, frameMat));
  g.add(at(plane(w, h, manchuMat), 0, 0, 0.065));
  return g;
}

// 盆栽芭蕉
export function bananaPlant(scale = 1) {
  const real = prop('potted_plant_02', { h: 1.25 * scale });
  if (real) return real;
  const g = new THREE.Group();
  g.add(at(cyl(0.3, 0.22, 0.42, 8, lam('#a85a3a')), 0, 0.21, 0));
  const leafGeo = new THREE.SphereGeometry(1, 6, 4);
  const mats = [lam('#4f9a45'), lam('#6fb24e')];
  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    pivot.position.y = 0.42;
    pivot.rotation.y = (i / 6) * Math.PI * 2 + 0.3;
    const leaf = shadowed(new THREE.Mesh(leafGeo, mats[i % 2]));
    leaf.scale.set(0.2, 0.03, 0.62);
    leaf.position.set(0, 0.62 + (i % 3) * 0.14, 0.3);
    leaf.rotation.x = -1.0 + (i % 2) * 0.25;
    pivot.add(leaf);
    g.add(pivot);
  }
  g.scale.setScalar(scale);
  return g;
}

// 两点之间的一段枝干(可以一头粗一头细)
export function limb(p1, p2, r1, r2, material, seg = 6) {
  const a = new THREE.Vector3(...p1), b = new THREE.Vector3(...p2);
  const d = b.clone().sub(a);
  const m = cyl(r2, r1, d.length(), seg, material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}

// 榕树:几股绞在一起的主干、板根、伸展的大枝、层层树冠和垂下来的气根
export function banyan() {
  if (hasModel('tree_big')) {
    // 现成的大树模型,再补上榕树特有的、从枝上垂下来的气根
    const r = rng(21);
    const g = new THREE.Group();
    g.add(prop('tree_big', { h: 10.5, ry: 0.8 }));
    const bark = photo('japanese_camphor_bark', () => lam('#5a3d28'), { color: '#8a7460' });
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2, d = 1.4 + r() * 2.6, len = 1.2 + r() * 2.2;
      g.add(at(cyl(0.018, 0.024, len, 5, bark), Math.cos(a) * d, 5.2 - len / 2, Math.sin(a) * d));
    }
    return g;
  }
  const r = rng(21);
  const g = new THREE.Group();
  const bark = lam('#6b4a32'), barkDark = lam('#5a3d28');
  [[0, 0, 0.55, 0.92, 3.7], [0.38, 0.22, 0.3, 0.5, 3.3], [-0.32, -0.26, 0.28, 0.48, 3.1], [0.1, -0.42, 0.22, 0.4, 2.9]].forEach(
    ([x, z, rt, rb, h], i) => {
      const t = cyl(rt, rb, h, 7, i % 2 ? barkDark : bark);
      t.position.set(x, h / 2, z);
      t.rotation.z = (i - 1.5) * 0.05;
      g.add(t);
    }
  );
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    g.add(limb([Math.cos(a) * 0.45, 1.0, Math.sin(a) * 0.45], [Math.cos(a) * 1.25, 0.3, Math.sin(a) * 1.25], 0.2, 0.07, i % 2 ? bark : barkDark, 5));
  }
  const spots = [[0, 6.6, 0, 2.7], [2.4, 5.7, 0.7, 2.1], [-2.4, 5.8, -0.6, 2.2], [0.6, 5.5, 2.5, 2.0], [-0.7, 5.6, -2.5, 2.1],
    [2.1, 7.0, -1.7, 1.7], [-1.9, 7.1, 1.6, 1.8], [3.8, 5.1, -0.9, 1.5], [-3.7, 5.0, 1.0, 1.5], [1.6, 4.9, 3.6, 1.3],
    [-1.8, 5.0, -3.6, 1.4], [3.2, 5.4, 2.4, 1.4], [-3.1, 5.5, -2.5, 1.4], [0, 7.9, 0.2, 1.5]];
  const shade = ['#4f7d33', '#5f8f3a', '#557f36'].map((c) => lam(c, { flatShading: true }));
  const sunny = ['#8fb548', '#a7c252', '#79a645'].map((c) => lam(c, { flatShading: true }));
  spots.forEach(([x, y, z, rad], i) => {
    // 朝西(迎着夕阳)的几团颜色亮一些
    const b = blob(rad, (x < -0.5 || y > 6.9 ? sunny : shade)[i % 3]);
    b.position.set(x, y, z);
    b.rotation.set(r() * 3, r() * 3, r() * 3);
    b.scale.y = 0.76;
    g.add(b);
    if (i > 0 && i < 9) g.add(limb([x * 0.12, 3.1, z * 0.12], [x * 0.85, y - 0.9, z * 0.85], 0.2, 0.09, bark, 5));
  });
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, d = 1.2 + r() * 2.2, len = 1.0 + r() * 1.9;
    g.add(at(cyl(0.02, 0.025, len, 4, barkDark), Math.cos(a) * d, 4.7 - len / 2, Math.sin(a) * d));
  }
  return g;
}

// 远处的普通树
let treeTurn = 0, treeCount = 0;
export function simpleTree(h = 5, color = '#5f8f3a') {
  // 写实的树面数多,远景只隔一棵种一棵,种下的那棵大一些
  if (hasModel('tree_far') && treeCount++ % 2) return new THREE.Group();
  const real = prop('tree_far', { h: h * 1.7, ry: (treeTurn += 2.1) });
  if (real) {
    real.traverse((o) => o.isMesh && (o.castShadow = false)); // 远处的树不投影,省一遍绘制
    return real;
  }
  const g = new THREE.Group();
  g.add(at(cyl(0.2, 0.3, h * 0.55, 6, lam('#6b4a32')), 0, h * 0.27, 0));
  const m = lam(color, { flatShading: true });
  g.add(at(blob(h * 0.32, m), 0, h * 0.72, 0));
  g.add(at(blob(h * 0.24, m), h * 0.18, h * 0.92, h * 0.08));
  return g;
}

// 大鸡公摆件
// 粗细渐变的管子:沿 pts 连成的平滑曲线走,各处半径由 radii 插值;flat < 1 时压扁成羽毛的样子
export function taperTube(pts, radii, material, { seg = 18, radial = 10, flat = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(seg, false);
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curve.getPointAt(t);
    const rt = t * (radii.length - 1), q = Math.min(radii.length - 2, Math.floor(rt));
    const r = radii[q] + (radii[q + 1] - radii[q]) * (rt - q);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const ang = (j / radial) * Math.PI * 2, cx = Math.cos(ang) * r, cy = Math.sin(ang) * r * flat;
      pos.push(c.x + N.x * cx + B.x * cy, c.y + N.y * cx + B.y * cy, c.z + N.z * cx + B.z * cy);
      uv.push(j / radial, t);
    }
  }
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < radial; j++) {
      const p = i * (radial + 1) + j, n = p + radial + 1;
      idx.push(p, p + 1, n, n, p + 1, n + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return shadowed(new THREE.Mesh(geo, material));
}

// 一片羽毛:从 p 出发、朝 dir 方向伸出去的扁椭球
const featherGeo = new THREE.SphereGeometry(1, 10, 8);
function feather(p, dir, len, width, material) {
  const m = shadowed(new THREE.Mesh(featherGeo, material));
  const d = new THREE.Vector3(...dir).normalize();
  m.scale.set(width, len / 2, width * 0.32);
  m.position.set(p[0] + (d.x * len) / 2, p[1] + (d.y * len) / 2, p[2] + (d.z * len) / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  return m;
}

// 大鸡公摆件:昂首挺胸的白公鸡立在一只漆木鼓墩上,头朝 +z。
// 没有找到可用的现成公鸡模型,这只是用曲面一点点拼出来的:
// 蛋形的身子、S 形的脖子、锯齿状的肉冠和肉垂、披在肩上的金色颈羽、收拢的翅膀、高高翘起的镰刀状尾羽、带趾的黄脚。
export function rooster() {
  const g = new THREE.Group();
  const mat = (color, o = {}) => lam(color, { roughness: 0.62, side: THREE.DoubleSide, ...o });
  const white = mat('#f3eee2'), cream = mat('#ecdcb4'), gold = mat('#d9a441'), amber = mat('#c9822e');
  const red = mat('#c5261c', { roughness: 0.42 }), yellow = mat('#dfa42c', { roughness: 0.5 });
  const teal = mat('#1f4a44', { roughness: 0.32, metalness: 0.35 }), ink = mat('#15201f', { roughness: 0.3, metalness: 0.3 });
  const black = mat('#101010', { roughness: 0.2 });
  const ball = (r, m, sx = 1, sy = 1, sz = 1) => {
    const o = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m));
    o.scale.set(sx, sy, sz);
    return o;
  };

  // 鼓墩:朱漆、两道金箍
  const lacquer = mat('#8a2a1e', { roughness: 0.35 });
  g.add(shadowed(new THREE.Mesh(new THREE.LatheGeometry(
    [[0.3, 0], [0.36, 0.02], [0.385, 0.07], [0.36, 0.12], [0.335, 0.16], [0.33, 0.34], [0.36, 0.39], [0.385, 0.44], [0.36, 0.485], [0.3, 0.5], [0, 0.5]].map(([r, y]) => new THREE.Vector2(r, y)), 36), lacquer)));
  for (const y of [0.07, 0.44]) {
    const ring = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.387, 0.014, 8, 40), mat('#d9a93a', { roughness: 0.3, metalness: 0.7 })));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    g.add(ring);
  }

  const R = new THREE.Group(); // 鸡身,立在鼓墩上
  R.position.y = 0.5;
  R.scale.setScalar(1.18);
  g.add(R);

  // 身子:把球拉成前胸饱满、后腰收窄、两头微微上翘的蛋形
  const bg = new THREE.SphereGeometry(1, 36, 24), bp = bg.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    const f = z > 0 ? 1 + 0.1 * z : 1 + 0.32 * z;
    bp.setXYZ(i, x * 0.225 * f, y * 0.235 * f + 0.13 * z * z + (z > 0 ? 0.05 * z : 0), z * 0.42);
  }
  bg.computeVertexNormals();
  R.add(at(shadowed(new THREE.Mesh(bg, white)), 0, 0.62, 0));

  // 脖子和头
  R.add(taperTube([[0, 0.7, 0.24], [0, 0.9, 0.37], [0, 1.07, 0.35], [0, 1.17, 0.38]], [0.175, 0.125, 0.09, 0.08], white, { radial: 14 }));
  R.add(at(ball(0.088, white, 0.95, 1, 1.12), 0, 1.2, 0.39));
  // 颈羽:三层,从脖子披到肩背,越往下越金
  [[1.02, 0.1, cream, 0.2], [0.9, 0.125, gold, 0.23], [0.78, 0.15, amber, 0.24]].forEach(([y, rad, m, len], layer) => {
    const n = 13 + layer * 2;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + layer * 0.2;
      const cx = Math.sin(ang), cz = Math.cos(ang);
      if (cz > 0.72) continue; // 胸前不披
      const zc = 0.36 - layer * 0.055;
      R.add(feather([cx * rad, y, zc + cz * rad], [cx * 0.5, -1, cz * 0.5 - 0.35], len, 0.034 + layer * 0.004, m));
    }
  });
  // 喙
  const beakUp = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 10), yellow));
  beakUp.rotation.x = Math.PI / 2 + 0.22;
  R.add(at(beakUp, 0, 1.2, 0.52));
  const beakLow = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.085, 10), mat('#c98f22')));
  beakLow.rotation.x = Math.PI / 2 + 0.05;
  R.add(at(beakLow, 0, 1.175, 0.5));
  // 肉冠:一片带五个圆齿的薄片
  const comb = new THREE.Shape();
  const valleys = [[-0.1, 0], [-0.055, 0.022], [-0.015, 0.03], [0.03, 0.03], [0.07, 0.022], [0.105, 0]];
  const peaks = [0.085, 0.125, 0.145, 0.125, 0.085];
  comb.moveTo(...valleys[0]);
  for (let i = 0; i < 5; i++) comb.quadraticCurveTo((valleys[i][0] + valleys[i + 1][0]) / 2, peaks[i] * 1.75, valleys[i + 1][0], valleys[i + 1][1]);
  comb.quadraticCurveTo(0, -0.04, valleys[0][0], valleys[0][1]);
  const combGeo = new THREE.ExtrudeGeometry(comb, { depth: 0.022, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 10 });
  combGeo.translate(0, 0, -0.011);
  const combMesh = shadowed(new THREE.Mesh(combGeo, red));
  combMesh.rotation.y = -Math.PI / 2;
  combMesh.rotation.z = 0.0;
  R.add(at(combMesh, 0, 1.265, 0.385));
  // 肉垂、耳垂、眼睛
  for (const s of [-1, 1]) {
    R.add(at(ball(0.034, red, 0.8, 1.85, 0.95), s * 0.028, 1.1, 0.465));
    R.add(at(ball(0.026, mat('#f7f2e8'), 0.35, 1.1, 0.85), s * 0.082, 1.165, 0.385));
    R.add(at(ball(0.02, mat('#d98a2a', { roughness: 0.3 }), 0.45, 1, 1), s * 0.076, 1.222, 0.43));
    R.add(at(ball(0.012, black, 0.5, 1, 1), s * 0.083, 1.222, 0.434));
  }

  // 翅膀:收在身侧,后缘露出一排飞羽
  for (const s of [-1, 1]) {
    const wing = ball(1, white, 0.055, 0.17, 0.3);
    wing.rotation.x = 0.28;
    R.add(at(wing, s * 0.205, 0.66, -0.02));
    for (let i = 0; i < 6; i++) R.add(feather([s * 0.215, 0.7 - i * 0.03, -0.12 - i * 0.022], [s * 0.1, -0.5, -1], 0.27 - i * 0.015, 0.036, i > 3 ? cream : white));
    R.add(at(ball(0.115, white, 0.95, 1.25, 1), s * 0.1, 0.44, 0.02)); // 腿上蓬松的绒羽
  }
  // 腰上的蓑羽:金色,垂向尾根两侧
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1, q = (i >> 1) / 5;
    R.add(feather([s * (0.05 + q * 0.11), 0.82 - q * 0.05, -0.2 - q * 0.05], [s * (0.35 + q * 0.3), -0.75, -0.9], 0.26, 0.03, i % 3 ? gold : amber));
  }
  // 尾羽:几根高高翘起再向后弯下去的镰刀羽,墨绿间着白色,外加几根短的覆羽
  const sickles = [[0, 1, ink], [0.05, 0.92, teal], [-0.05, 0.9, white], [0.1, 0.8, teal], [-0.1, 0.78, ink], [0.14, 0.66, white], [-0.14, 0.64, teal]];
  sickles.forEach(([sx, sc, m], i) => {
    const top = 0.78 + 0.74 * sc, back = 0.34 + 0.98 * sc;
    R.add(taperTube([[sx * 0.4, 0.76, -0.33], [sx * 0.9, 0.78 + (top - 0.78) * 0.72, -0.34 - (back - 0.34) * 0.3], [sx * 1.5, top, -0.34 - (back - 0.34) * 0.62],
      [sx * 1.9, top - 0.22 * sc, -back + 0.06], [sx * 2.2, top - 0.6 * sc, -back - 0.02]],
      [0.03, 0.062, 0.058, 0.04, 0.008], m, { seg: 22, radial: 8, flat: 0.22 }));
  });
  for (let i = 0; i < 7; i++) {
    const s = (i - 3) / 3;
    R.add(feather([s * 0.09, 0.78, -0.32], [s * 0.5, 0.9, -0.95], 0.34, 0.04, i % 2 ? white : cream));
  }

  // 脚:黄色的跗跖,三趾朝前一趾朝后,还有一根距
  for (const s of [-1, 1]) {
    R.add(taperTube([[s * 0.1, 0.4, 0.0], [s * 0.1, 0.2, 0.02], [s * 0.1, 0.03, 0.0]], [0.03, 0.02, 0.024], yellow, { seg: 8, radial: 8 }));
    for (const [dx, dz, len] of [[0, 1, 0.13], [0.7, 0.75, 0.11], [-0.7, 0.75, 0.11], [0, -1, 0.07]]) {
      R.add(taperTube([[s * 0.1, 0.03, 0], [s * 0.1 + dx * len * 0.5, 0.028, dz * len * 0.5], [s * 0.1 + dx * len, 0.008, dz * len]], [0.02, 0.014, 0.005], yellow, { seg: 6, radial: 6 }));
    }
    R.add(taperTube([[s * 0.1, 0.13, -0.015], [s * 0.1, 0.15, -0.07]], [0.012, 0.003], yellow, { seg: 4, radial: 6 }));
  }
  return g;
}

// ---------- 招牌(文字用画布实时绘制,切换语言时重画) ----------
const signs = [];

export function sign(w, h, draw) {
  const W = Math.min(1024, Math.round(w * 256));
  const H = Math.max(32, Math.round((W * h) / w));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const entry = { g: c.getContext('2d'), W, H, draw, tex };
  signs.push(entry);
  paint(entry);
  return plane(w, h, new THREE.MeshLambertMaterial({ map: tex }));
}

function paint(s) {
  s.g.clearRect(0, 0, s.W, s.H);
  s.draw(s.g, s.W, s.H, getLang());
  s.tex.needsUpdate = true;
}

export const redrawSigns = () => signs.forEach(paint);

function fitText(g, text, maxW, maxH, cx, cy) {
  let size = maxH;
  g.font = `bold ${size}px ${FONT}`;
  const m = g.measureText(text).width;
  if (m > maxW) size *= maxW / m;
  g.font = `bold ${size}px ${FONT}`;
  g.fillText(text, cx, cy);
}

// 牌匾:text 为三语对象;vertical 竖排;rtl 中文从右往左读(老牌匾的写法)
export function plaque(w, h, o) {
  const { text, bg = '#3a2416', fg = '#f2d68a', border = '#c99a45', vertical = false, rtl = false } = o;
  return sign(w, h, (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    if (border) {
      const lw = Math.max(4, Math.min(W, H) * 0.06);
      g.strokeStyle = border;
      g.lineWidth = lw;
      g.strokeRect(lw, lw, W - lw * 2, H - lw * 2);
    }
    let s = tr(text);
    if (!s) return;
    const latin = /^[\x00-\x7f\n]+$/.test(s);
    if (rtl && !latin) s = [...s].reverse().join('');
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (vertical && !latin) {
      const chars = [...s];
      const size = Math.min(W * 0.66, (H * 0.84) / chars.length);
      g.font = `bold ${size}px ${FONT}`;
      const top = (H - size * chars.length) / 2;
      chars.forEach((ch, i) => g.fillText(ch, W / 2, top + size * (i + 0.5)));
    } else if (vertical) {
      g.save();
      g.translate(W / 2, H / 2);
      g.rotate(Math.PI / 2);
      fitText(g, s, H * 0.84, W * 0.5, 0, 0);
      g.restore();
    } else {
      const lines = s.split('\n');
      const lh = (H * 0.8) / lines.length;
      lines.forEach((ln, i) =>
        fitText(g, ln, W * 0.84, lh * (i === 0 && lines.length > 1 ? 0.95 : 0.78), W / 2, H * 0.1 + lh * (i + 0.5))
      );
    }
  });
}
