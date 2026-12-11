// 细节件:晾晒的衣物和布、树台、水井、人力车、店铺里的货架和货物。
// 这些东西 Poly Haven 上没有现成的,都是用程序搭的,但用上了照片贴图(木、砖、石、亚麻、皮革)。
import * as THREE from 'three';
import { box, cyl, blob, plane, at, lam, lamTex, canvasTex, rng, photo, taperTube, gableRoof, texWood } from './kit.js';
import { group, beam, lathe } from './parts.js';
import { prop, pbr, rawTex } from '../assets.js';

const shadowed = (m) => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
const tone = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

// ======================================================================
// 晾晒的衣物和布
// ======================================================================
// 布面的图案:plain 素色 / stripe 条纹 / check 格子 / print 蓝印花
function paintFabric(g, w, h, pattern, color) {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  if (pattern === 'stripe') {
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = 'rgba(0,0,0,.22)';
      g.fillRect(x, 0, 12, h);
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(x + 20, 0, 2, h);
    }
  } else if (pattern === 'check') {
    g.fillStyle = 'rgba(0,0,0,.18)';
    for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, h);
    for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 14);
    g.fillStyle = 'rgba(255,255,255,.3)';
    for (let x = 24; x < w; x += 32) g.fillRect(x, 0, 2, h);
    for (let y = 24; y < h; y += 32) g.fillRect(0, y, w, 2);
  } else if (pattern === 'print') {
    const r = rng(color.length * 7 + color.charCodeAt(1));
    g.fillStyle = 'rgba(255,250,235,.9)';
    for (let i = 0; i < 46; i++) {
      const x = r() * w, y = r() * h;
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        g.arc(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 5, 2.6, 0, 7);
        g.fill();
      }
    }
  }
  // 几道竖向的暗纹,像布垂下来的褶
  for (const x of [0.18, 0.47, 0.71, 0.9]) {
    const gr = g.createLinearGradient(x * w - 14, 0, x * w + 14, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.5, 'rgba(0,0,0,.14)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x * w - 14, 0, 28, h);
  }
}

// 衣服的轮廓(透明底):唐装衫(竹竿从两只袖子穿过去晾)、唐装裤、旗袍
function paintGarment(g, w, h, kind, color) {
  g.save();
  g.beginPath();
  if (kind === 'shirt') {
    g.moveTo(4, 22); g.lineTo(w - 4, 22); g.lineTo(w - 4, 92); g.lineTo(186, 96);
    g.lineTo(194, h - 8); g.lineTo(62, h - 8); g.lineTo(70, 96); g.lineTo(4, 92);
    g.closePath();
  } else if (kind === 'pants') {
    g.moveTo(34, 8); g.lineTo(222, 8); g.lineTo(232, h - 6); g.lineTo(142, h - 6);
    g.lineTo(128, 104); g.lineTo(114, h - 6); g.lineTo(24, h - 6);
    g.closePath();
  } else {
    // 旗袍:立领、连肩短袖、收腰、下摆略收
    g.moveTo(106, 6); g.lineTo(150, 6); g.lineTo(152, 26); g.lineTo(196, 40); g.lineTo(190, 78);
    g.lineTo(168, 72); g.quadraticCurveTo(160, 110, 172, 150); g.lineTo(166, h - 4);
    g.lineTo(90, h - 4); g.lineTo(84, 150); g.quadraticCurveTo(96, 110, 88, 72);
    g.lineTo(66, 78); g.lineTo(60, 40); g.lineTo(104, 26);
    g.closePath();
  }
  g.clip();
  paintFabric(g, w, h, kind === 'qipao' ? 'print' : kind === 'pants' ? 'plain' : 'stripe', color);
  g.strokeStyle = 'rgba(0,0,0,.32)';
  g.lineWidth = 3;
  g.stroke(); // 轮廓线压一圈暗边
  g.lineWidth = 2;
  g.beginPath();
  if (kind === 'shirt') {
    g.moveTo(128, 22); g.lineTo(128, h - 8); // 对襟
    g.moveTo(70, 96); g.lineTo(70, 30); g.moveTo(186, 96); g.lineTo(186, 30); // 袖窿
    g.stroke();
    g.fillStyle = 'rgba(20,14,10,.7)';
    for (let i = 0; i < 5; i++) g.fillRect(116, 44 + i * 38, 24, 4); // 盘扣
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.beginPath(); g.arc(128, 22, 16, 0, Math.PI); g.fill(); // 领口
  } else if (kind === 'pants') {
    g.moveTo(34, 34); g.lineTo(222, 34); // 裤腰
    g.stroke();
  } else {
    g.strokeStyle = 'rgba(255,240,200,.75)';
    g.moveTo(128, 26); g.quadraticCurveTo(150, 46, 170, 74); // 斜襟滚边
    g.moveTo(106, 26); g.lineTo(150, 26);
    g.stroke();
    g.fillStyle = 'rgba(255,240,200,.85)';
    for (const [x, y] of [[138, 36], [152, 50], [164, 66]]) g.fillRect(x - 5, y - 2, 10, 4);
  }
  g.restore();
}

function fabricMat(kind, color) {
  return once('fabric|' + kind + color, () => {
    const cut = kind === 'shirt' || kind === 'pants' || kind === 'qipao';
    const map = canvasTex(256, 256, (g, w, h) => (cut ? paintGarment(g, w, h, kind, color) : paintFabric(g, w, h, kind, color)), false);
    const linen = rawTex('rough_linen_nor');
    let normalMap = null;
    if (linen) {
      normalMap = linen.clone();
      normalMap.repeat.set(cut ? 5 : 3, cut ? 5 : 4);
    }
    return new THREE.MeshStandardMaterial({
      map, roughness: 0.95, metalness: 0, side: THREE.DoubleSide,
      ...(normalMap ? { normalMap } : {}),
      ...(cut ? { alphaTest: 0.5 } : {}),
    });
  });
}

// 一块挂着的布或一件衣服:w×h 的面片,带垂坠的波浪。原点在面片中心(和原来的盒子一样,可以直接替换)。
// kind:plain / stripe / check / print(布),shirt / pants / qipao(衣服)
let drapeSeed = 0;
export function hanging(w, h, color, kind = 'plain') {
  const geo = new THREE.PlaneGeometry(w, h, 12, 10);
  const p = geo.attributes.position;
  const seed = (drapeSeed += 1.7);
  const cut = kind === 'shirt' || kind === 'pants' || kind === 'qipao';
  const amp = (cut ? 0.018 : 0.05) * Math.min(1.2, w / 0.6);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5, v = 0.5 - p.getY(i) / h;
    p.setZ(i, Math.sin(u * Math.PI * 4.2 + seed) * amp * (0.2 + 0.8 * v) + Math.sin(u * 9 + seed * 2) * amp * 0.3 * v);
  }
  geo.computeVertexNormals();
  return shadowed(new THREE.Mesh(geo, fabricMat(kind, color)));
}
// 一排晾着的衣服常用的搭配
export const LAUNDRY = [['shirt', '#e6dcc6'], ['pants', '#34435e'], ['print', '#2f4f86'], ['shirt', '#8fa9c4'], ['qipao', '#a8322a'], ['check', '#c9a45c'], ['pants', '#5a5048'], ['stripe', '#3f7a66']];

// ======================================================================
// 树台:砖砌的花基,石板压顶(也是街坊坐着乘凉的地方),里面是土和蕨
// ======================================================================
export function planter(size = 3.6, h = 0.5) {
  const g = new THREE.Group();
  const brick = photo('brick_wall_02', () => lam('#a8a094'));
  const stone = pbr('stone_pavers', { color: '#e8e0d2' }) || lam('#b8b2a4');
  const t = 0.42, half = size / 2;
  g.add(at(box(size + 0.12, 0.08, size + 0.12, stone, 1.6), 0, 0.04, 0)); // 勒脚
  for (const s of [-1, 1]) {
    g.add(at(box(size, h - 0.08, t, brick, 1.1), 0, 0.08 + (h - 0.08) / 2, s * (half - t / 2)));
    g.add(at(box(t, h - 0.08, size - t * 2, brick, 1.1), s * (half - t / 2), 0.08 + (h - 0.08) / 2, 0));
    // 压顶石:每边三块,略微出挑,石板之间留一道缝
    for (let i = 0; i < 3; i++) {
      const len = (size + 0.1) / 3 - 0.02;
      g.add(at(box(len, 0.09, t + 0.12, stone, 1.4), -size / 2 - 0.05 + (i + 0.5) * ((size + 0.1) / 3), h + 0.045, s * (half - t / 2)));
      if (i < 2) g.add(at(box(t + 0.12, 0.09, (size - 2 * t - 0.14) / 2 - 0.02, stone, 1.4), s * (half - t / 2), h + 0.045, (i - 0.5) * ((size - 2 * t - 0.14) / 2 + 0.02)));
    }
  }
  const soil = lam('#3d2d20', { roughness: 1 });
  g.add(at(box(size - t * 2, 0.1, size - t * 2, soil), 0, h - 0.1, 0));
  const r = rng(61);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.4, d = 0.85 + r() * 0.35;
    const fern = prop('fern_02', { part: i % 4, w: 0.55 + r() * 0.35, ry: r() * 6 });
    if (fern) g.add(at(fern, Math.cos(a) * d, h - 0.06, Math.sin(a) * d));
    const pebble = blob(0.05 + r() * 0.05, lam('#8f887c'), 1);
    pebble.scale.y = 0.6;
    g.add(at(pebble, Math.cos(a + 0.5) * (d + 0.15), h - 0.03, Math.sin(a + 0.5) * (d + 0.15)));
  }
  return g;
}

// ======================================================================
// 水井:砖砌井圈、石井台、木架辘轳、小瓦顶,井口吊着一只木桶
// ======================================================================
export function well() {
  const g = new THREE.Group();
  const brick = pbr('whitewashed_brick', { repeat: [5, 1], color: '#b6b0a2' }) || lam('#a9a59c');
  const stone = pbr('stone_pavers', { repeat: [4, 0.5], color: '#e4dccb' }) || lam('#b8b2a4');
  const slab = pbr('stone_pavers', { color: '#d8d0c0' }) || lam('#a9a59c');
  const wood = photo('dark_wooden_planks', () => lamTex(texWood([84, 54, 34])), { color: '#c9a888' });
  const iron = lam('#2b2a2c', { roughness: 0.5, metalness: 0.6 });
  // 八角形的石井台
  const apron = cyl(1.4, 1.46, 0.1, 8, slab);
  apron.rotation.y = Math.PI / 8;
  g.add(at(apron, 0, 0.05, 0));
  // 井圈:内外壁一圈砖,顶上一圈压顶石
  g.add(lathe([[0.9, 0.1], [0.86, 0.2], [0.84, 0.8], [0.56, 0.8], [0.56, 0.1]], brick, 40)); // 轮廓从外壁往上、再沿内壁往下,面才朝外
  g.add(lathe([[0.89, 0.8], [0.88, 0.87], [0.82, 0.9], [0.6, 0.9], [0.55, 0.87], [0.54, 0.8]], stone, 40));
  g.add(at(cyl(0.555, 0.555, 0.02, 32, lam('#162428', { roughness: 0.06, metalness: 0.3 })), 0, 0.42, 0)); // 井水
  // 木架
  for (const s of [-1, 1]) {
    g.add(at(box(0.13, 2.3, 0.13, wood, 1), s * 1.08, 1.25, 0));
    g.add(at(box(0.3, 0.12, 0.5, slab), s * 1.08, 0.16, 0));
    g.add(beam([s * 1.08, 1.6, 0], [s * 0.75, 2.28, 0], 0.07, wood)); // 斜撑
  }
  g.add(at(box(2.5, 0.12, 0.14, wood, 1), 0, 2.34, 0));
  const roof = gableRoof(2.5, 1.1, 0.42, photo('grey_roof_tiles_02', () => lam('#6b665e')), { overhang: 0.14, thick: 0.07, tile: 0.9 });
  g.add(at(roof, 0, 2.4, 0));
  // 辘轳:横轴、缠着的井绳、摇把
  const axle = cyl(0.075, 0.075, 2.16, 14, wood);
  axle.rotation.z = Math.PI / 2;
  g.add(at(axle, 0, 1.58, 0));
  const rope = lam('#b79a68', { roughness: 1 });
  const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.46, 14), rope);
  coil.rotation.z = Math.PI / 2;
  coil.castShadow = true;
  g.add(at(coil, -0.1, 1.58, 0));
  for (let i = 0; i < 9; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16), rope);
    ring.rotation.y = Math.PI / 2;
    g.add(at(ring, -0.31 + i * 0.052, 1.58, 0));
  }
  g.add(beam([1.16, 1.58, 0], [1.34, 1.58, 0], 0.035, iron));
  g.add(beam([1.34, 1.58, 0], [1.34, 1.3, 0.12], 0.035, iron));
  g.add(beam([1.34, 1.3, 0.12], [1.52, 1.3, 0.12], 0.045, wood));
  // 吊着的木桶
  g.add(at(cyl(0.012, 0.012, 0.1, 6, rope), 0.05, 1.46, 0.1));
  const bucket = prop('wooden_bucket_01', { h: 0.46, ry: 0.6 }) || at(cyl(0.2, 0.16, 0.32, 10, wood), 0, 0, 0);
  g.add(at(bucket, 0.05, bucket.userData.size ? 0.96 : 1.1, 0.1)); // 桶悬在井口上方
  // 井台边长着几丛蕨
  for (const [x, z, k] of [[-1.1, 0.75, 0], [0.95, -0.9, 1], [-0.7, -1.1, 2]]) {
    const fern = prop('fern_02', { part: k, w: 0.6, ry: k * 2 });
    if (fern) g.add(at(fern, x, 0.08, z));
  }
  return g;
}

// ======================================================================
// 人力车(黄包车),车把朝 +x
// ======================================================================
export function rickshaw() {
  const g = new THREE.Group();
  const lacquer = lam('#17130f', { roughness: 0.26, metalness: 0.25 });
  const maroon = lam('#4a1712', { roughness: 0.35, metalness: 0.1 });
  const brass = lam('#c9a243', { roughness: 0.28, metalness: 0.9 });
  const tire = lam('#1a1a1a', { roughness: 0.9 });
  const iron = lam('#242326', { roughness: 0.45, metalness: 0.6 });
  const wood = pbr('wood_planks', { color: '#8a5a34', rough: 0.5 }) || lam('#6b4426', { roughness: 0.5 });
  const leather = pbr('fabric_leather_01', { color: '#b02a1e', repeat: [2, 2], rough: 0.55 }) || lam('#8a2420', { roughness: 0.5 });
  const canvas = pbr('rough_linen', { color: '#4a473c', repeat: [5, 5], side: THREE.DoubleSide }) || lam('#2c2a28', { side: THREE.DoubleSide });
  const R = 0.62, HZ = 0.6; // 轮半径、轮距的一半

  // ---- 车轮:胶胎、木辋、十四根辐条、铜轴帽,上面罩着挡泥板 ----
  for (const s of [-1, 1]) {
    const w = new THREE.Group();
    w.add(shadowed(new THREE.Mesh(new THREE.TorusGeometry(R, 0.028, 10, 48), tire)));
    w.add(shadowed(new THREE.Mesh(new THREE.TorusGeometry(R - 0.04, 0.02, 8, 48), maroon)));
    for (let i = 0; i < 7; i++) {
      const spoke = cyl(0.011, 0.011, (R - 0.05) * 2, 6, maroon);
      spoke.rotation.z = (i / 7) * Math.PI;
      w.add(spoke);
    }
    const hub = cyl(0.065, 0.065, 0.16, 14, maroon);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    const cap = blob(0.045, brass, 2);
    w.add(at(cap, 0, 0, s * 0.09));
    g.add(at(w, 0, R, s * HZ));
    // 挡泥板:罩住车轮上半圈的一条弧板
    const arc = new THREE.Shape();
    arc.absarc(0, 0, R + 0.085, 0.25, Math.PI * 0.92, false);
    arc.absarc(0, 0, R + 0.07, Math.PI * 0.92, 0.25, true);
    const fender = shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(arc, { depth: 0.11, bevelEnabled: false, curveSegments: 20 }), lacquer));
    g.add(at(fender, 0, R, s * HZ - 0.055));
    // 椭圆钢板弹簧
    const spring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.013, 6, 28), iron);
    spring.scale.y = 0.34;
    g.add(at(spring, -0.02, R + 0.13, s * 0.4));
  }
  const axle = cyl(0.024, 0.024, HZ * 2, 8, iron);
  axle.rotation.x = Math.PI / 2;
  g.add(at(axle, 0, R, 0));

  // ---- 车斗:两侧是带弧线扶手的侧板,黑漆描金线 ----
  const side = new THREE.Shape();
  side.moveTo(-0.5, 0.86);
  side.lineTo(0.42, 0.86);
  side.lineTo(0.47, 1.0);
  side.quadraticCurveTo(0.2, 1.04, -0.08, 1.2);
  side.quadraticCurveTo(-0.3, 1.32, -0.52, 1.34);
  side.closePath();
  for (const s of [-1, 1]) {
    const panel = shadowed(new THREE.Mesh(new THREE.ExtrudeGeometry(side, { depth: 0.03, bevelEnabled: false, curveSegments: 14 }), lacquer));
    g.add(at(panel, 0, 0, s * 0.44 - 0.015));
    g.add(taperTube([[0.47, 1.0, s * 0.44], [0.2, 1.05, s * 0.44], [-0.08, 1.21, s * 0.44], [-0.3, 1.325, s * 0.44], [-0.52, 1.35, s * 0.44]], [0.014, 0.014, 0.014, 0.014, 0.014], brass, { seg: 16, radial: 6 }));
    // 车灯:黄铜灯座、透出暖光的玻璃罩
    g.add(at(cyl(0.035, 0.045, 0.1, 10, brass), 0.38, 1.1, s * 0.5));
    g.add(at(cyl(0.03, 0.03, 0.07, 10, lam('#ffe6a8', { emissive: '#ffcf70', emissiveIntensity: 0.9, roughness: 0.2 })), 0.38, 1.185, s * 0.5));
    g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.05, 10), brass), 0.38, 1.245, s * 0.5));
  }
  g.add(at(box(0.94, 0.05, 0.88, lacquer), -0.04, 0.86, 0)); // 底板
  const back = box(0.045, 0.74, 0.9, lacquer);
  back.rotation.z = 0.16;
  g.add(at(back, -0.55, 1.26, 0)); // 靠背板
  // 皮坐垫和靠垫
  g.add(at(box(0.52, 0.11, 0.8, leather, 0.5), -0.18, 0.96, 0));
  const roll = cyl(0.06, 0.06, 0.8, 12, leather);
  roll.rotation.x = Math.PI / 2;
  g.add(at(roll, 0.09, 0.955, 0));
  const pad = box(0.09, 0.5, 0.78, leather, 0.5);
  pad.rotation.z = 0.16;
  g.add(at(pad, -0.47, 1.27, 0));
  // 脚踏板
  g.add(at(box(0.035, 0.2, 0.86, lacquer), 0.44, 0.77, 0));
  const foot = box(0.52, 0.035, 0.84, lacquer);
  foot.rotation.z = -0.08;
  g.add(at(foot, 0.68, 0.66, 0));
  g.add(at(box(0.44, 0.012, 0.74, lam('#2f2f2f', { roughness: 0.95 })), 0.68, 0.682, 0)).children.at(-1).rotation.z = -0.08;
  g.add(at(box(0.03, 0.09, 0.84, brass), 0.94, 0.67, 0));

  // ---- 车篷:四道篷骨撑着帆布,两侧是扇形的侧幅 ----
  const pivot = [-0.5, 1.32];
  const arcPts = [[-0.74, 1.2], [-0.72, 1.62], [-0.5, 1.96], [-0.1, 2.1], [0.32, 2.06], [0.6, 1.92]];
  const curve = new THREE.CatmullRomCurve3(arcPts.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const N = 22, HW = 0.5;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const c = curve.getPoint(i / N);
    pos.push(c.x, c.y, -HW, c.x, c.y, HW);
    uv.push(0, i / N, 1, i / N);
    if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const top = new THREE.BufferGeometry();
  top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  top.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  top.setIndex(idx);
  top.computeVertexNormals();
  g.add(shadowed(new THREE.Mesh(top, canvas)));
  for (const s of [-1, 1]) {
    const fan = new THREE.Shape();
    fan.moveTo(pivot[0], pivot[1]);
    for (let i = 0; i <= N; i++) {
      const c = curve.getPoint(i / N);
      fan.lineTo(c.x, c.y);
    }
    fan.closePath();
    g.add(at(shadowed(new THREE.Mesh(new THREE.ShapeGeometry(fan), canvas)), 0, 0, s * HW));
    for (const f of [0.12, 0.42, 0.72, 1]) {
      const c = curve.getPoint(f);
      g.add(beam([pivot[0], pivot[1], s * (HW + 0.012)], [c.x, c.y, s * (HW + 0.012)], 0.022, iron));
      if (s > 0) g.add(beam([c.x, c.y, -HW], [c.x, c.y, HW], 0.02, iron));
    }
    g.add(at(blob(0.03, brass, 1), pivot[0], pivot[1], s * (HW + 0.02)));
  }

  // ---- 车把:两根微微上翘的长木杆,前端一根横档 ----
  for (const s of [-1, 1]) {
    g.add(taperTube([[-0.3, 0.82, s * 0.4], [0.6, 0.8, s * 0.4], [1.6, 0.85, s * 0.39], [2.5, 0.97, s * 0.38]], [0.03, 0.028, 0.025, 0.021], wood, { seg: 18, radial: 10 }));
    g.add(at(cyl(0.026, 0.026, 0.07, 10, brass), 2.5, 0.97, s * 0.38)).children.at(-1).rotation.z = Math.PI / 2 - 0.13;
    g.add(beam([0.82, 0.62, s * 0.3], [0.9, 0.02, s * 0.33], 0.025, iron)); // 停车时撑地的支脚
  }
  const bar = cyl(0.02, 0.02, 0.78, 10, wood);
  bar.rotation.x = Math.PI / 2;
  g.add(at(bar, 2.42, 0.96, 0));
  return g;
}

// ======================================================================
// 店铺里的货架和货物
// ======================================================================
// 店堂在背阴处,没有单独打灯;货物的材质带一点自发光,当作店里的灯光照着
const lit = (color, o = {}) => lam(color, { emissive: color, emissiveIntensity: 0.16, roughness: 0.6, ...o });
const glazed = (color) => lit(color, { roughness: 0.25, emissiveIntensity: 0.12 });
const glassy = (color) => lit(color, { roughness: 0.08, metalness: 0.2, emissiveIntensity: 0.22 });
const metal = (color) => lit(color, { roughness: 0.3, metalness: 0.85, emissiveIntensity: 0.1 });
const PAPER = '#efe6cf';

// 各种货物。原点都在底面中心,返回 [物件, 占的宽度]
const goods = {
  // 上釉的陶罐,带盖
  jar(r, h = 0.26 + r() * 0.14) {
    const col = ['#6a442e', '#4f5f3a', '#8a5a3a', '#3a4a52', '#7a3026'][(r() * 5) | 0];
    const s = h / 0.3;
    const body = lathe([[0.05, 0], [0.085, 0.03], [0.105, 0.12], [0.1, 0.2], [0.07, 0.25], [0.06, 0.27], [0.075, 0.28]].map(([x, y]) => [x * s, y * s]), glazed(col), 10);
    return [group(body, at(cyl(0.062 * s, 0.07 * s, 0.03 * s, 10, glazed(tone(col, 0.8))), 0, 0.295 * s, 0)), 0.23 * s];
  },
  // 玻璃瓶:墨绿、琥珀、淡蓝,软木塞
  bottle(r, h = 0.24 + r() * 0.1) {
    const col = ['#2f5a3a', '#8a5a1e', '#6f9aa8', '#5a2f1e'][(r() * 4) | 0];
    const s = h / 0.28;
    const body = lathe([[0.03, 0], [0.045, 0.01], [0.045, 0.16], [0.02, 0.21], [0.016, 0.27], [0.02, 0.28]].map(([x, y]) => [x * s, y * s]), glassy(col), 8);
    const label = cyl(0.0465 * s, 0.0465 * s, 0.07 * s, 8, lit(PAPER));
    return [group(body, at(label, 0, 0.09 * s, 0), at(cyl(0.014 * s, 0.014 * s, 0.03 * s, 8, lit('#b08a5a')), 0, 0.29 * s, 0)), 0.11 * s];
  },
  // 铁皮罐:彩色罐身、贴一圈纸标
  tin(r) {
    const col = ['#a8281e', '#2f5f8a', '#c99a2e', '#2f6a4a', '#7a3a6a'][(r() * 5) | 0];
    const rad = 0.05 + r() * 0.03, h = 0.14 + r() * 0.12;
    return [group(at(cyl(rad, rad, h, 10, metal(col)), 0, h / 2, 0), at(cyl(rad + 0.002, rad + 0.002, h * 0.45, 10, lit(PAPER)), 0, h * 0.5, 0), at(cyl(rad + 0.004, rad + 0.004, 0.015, 10, metal('#c9c2b0')), 0, h, 0)), rad * 2 + 0.03];
  },
  // 纸盒:正面贴标签
  carton(r) {
    const col = ['#b98a4a', '#8a3a2a', '#3a5a7a', '#c9b48a', '#4a6a4a'][(r() * 5) | 0];
    const w = 0.14 + r() * 0.12, h = 0.1 + r() * 0.12, d = 0.2;
    return [group(at(box(w, h, d, lit(col)), 0, h / 2, 0), at(plane(w * 0.6, h * 0.5, lit(PAPER)), 0, h * 0.52, d / 2 + 0.002)), w + 0.02];
  },
  // 一摞青花碗
  bowls(r) {
    const n = 3 + ((r() * 4) | 0), g2 = new THREE.Group();
    for (let i = 0; i < n; i++) {
      g2.add(at(lathe([[0.03, 0], [0.04, 0.008], [0.085, 0.05], [0.09, 0.055]], glazed('#e9eef0'), 10), 0, i * 0.022, 0));
      g2.add(at(cyl(0.089, 0.089, 0.008, 10, glazed('#2f5fa0')), 0, i * 0.022 + 0.046, 0));
    }
    return [g2, 0.21];
  },
  // 一摞蒸笼
  steamers(r) {
    const n = 2 + ((r() * 3) | 0), g2 = new THREE.Group();
    for (let i = 0; i < n; i++) g2.add(at(cyl(0.13, 0.13, 0.075, 12, lit('#c9a55c')), 0, 0.04 + i * 0.08, 0));
    g2.add(at(cyl(0.05, 0.135, 0.05, 12, lit('#b08d4a')), 0, n * 0.08 + 0.025, 0));
    return [g2, 0.3];
  },
  // 一卷卷布料:圆头朝外码放
  bolts(r) {
    const cols = ['#a8322a', '#2f4f86', '#c9a45c', '#3f7a66', '#7a3a6a', '#e3d9c0', '#d98a3a', '#4a5a7a'];
    const g2 = new THREE.Group();
    const rad = 0.075;
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 3 - (row % 2); i++) {
        const col = cols[(r() * cols.length) | 0];
        const mat = once('bolt' + col, () => pbr('rough_linen', { color: col, repeat: [2, 2] }) || lit(col));
        const roll = cyl(rad, rad, 0.34, 10, mat);
        roll.rotation.x = Math.PI / 2;
        g2.add(at(roll, (i - (2 - (row % 2)) / 2) * rad * 2.1, rad + row * rad * 1.8, 0));
        g2.add(at(cyl(0.02, 0.02, 0.345, 8, lit('#b08a5a')), (i - (2 - (row % 2)) / 2) * rad * 2.1, rad + row * rad * 1.8, 0)).children.at(-1).rotation.x = Math.PI / 2;
      }
    }
    return [g2, rad * 6.6];
  },
  // 当铺里用布包着、捆着绳子的当物
  bundle(r) {
    const col = ['#3a4a6a', '#6a5a4a', '#5a3a3a', '#c9b48a'][(r() * 4) | 0];
    const w = 0.2 + r() * 0.14, h = 0.12 + r() * 0.1;
    return [group(at(box(w, h, 0.24, lit(col)), 0, h / 2, 0), at(box(0.015, h + 0.006, 0.246, lit('#b79a68')), 0, h / 2, 0), at(box(w + 0.006, 0.015, 0.246, lit('#b79a68')), 0, h / 2, 0), at(plane(0.07, 0.05, lit('#b3261e')), w * 0.25, h * 0.7, 0.123)), w + 0.03];
  },
  // 一排账簿
  books(r) {
    const g2 = new THREE.Group();
    let x = 0;
    const n = 4 + ((r() * 4) | 0);
    for (let i = 0; i < n; i++) {
      const t = 0.025 + r() * 0.02, h = 0.2 + r() * 0.06;
      g2.add(at(box(t, h, 0.17, lit(['#2f3f5a', '#5a3a2a', '#3a4a3a', '#6a2a22'][(r() * 4) | 0])), x + t / 2, h / 2, 0));
      x += t + 0.003;
    }
    g2.children.forEach((c) => (c.position.x -= x / 2));
    return [g2, x + 0.03];
  },
  // 酒埕:陶坛、红布封口、贴一方红纸
  wine(r) {
    const s = 1 + r() * 0.3;
    const body = lathe([[0.07, 0], [0.12, 0.04], [0.15, 0.16], [0.13, 0.28], [0.08, 0.34], [0.085, 0.36]].map(([x, y]) => [x * s, y * s]), glazed('#5d3d2a'), 10);
    return [group(body, at(blob(0.085 * s, lit('#a8281e'), 1), 0, 0.37 * s, 0), at(plane(0.11 * s, 0.11 * s, lit('#b3261e')), 0, 0.17 * s, 0.152 * s)), 0.33 * s];
  },
  // 茶壶(现成茶具里的那一只)
  teapot() {
    const pot = prop('tea_set_01', { part: 5, h: 0.14 });
    return pot ? [pot, 0.3] : goods.jar(() => 0.5, 0.18);
  },
  // 叠好的毛巾
  towels(r) {
    const n = 2 + ((r() * 3) | 0), g2 = new THREE.Group();
    for (let i = 0; i < n; i++) g2.add(at(box(0.24, 0.035, 0.18, lit(i % 2 ? '#e9e2d2' : '#c9d6dc')), 0, 0.02 + i * 0.037, 0));
    return [g2, 0.27];
  },
};
// 各类铺子的货架上摆什么(按层从下到上)
const STOCK = {
  grocery: [['jar', 'wine', 'jar'], ['tin', 'carton', 'bottle', 'tin'], ['bottle', 'jar', 'tin', 'bowls'], ['carton', 'tin', 'carton']],
  congee: [['wine', 'jar'], ['bowls', 'bowls', 'jar'], ['bowls', 'tin', 'bottle'], ['steamers', 'carton']],
  tea: [['wine', 'jar'], ['tin', 'tin', 'teapot'], ['teapot', 'tin', 'bowls'], ['steamers', 'tin']],
  restaurant: [['wine', 'wine'], ['wine', 'bowls'], ['bottle', 'bowls', 'tin'], ['steamers', 'jar']],
  herbal: [['jar', 'jar'], ['jar', 'tin'], ['jar', 'bottle'], ['jar', 'carton']],
  cloth: [['bolts'], ['bolts'], ['bolts'], ['bolts']],
  pawn: [['bundle', 'bundle'], ['bundle', 'books'], ['books', 'bundle'], ['bundle', 'carton']],
  barber: [['towels', 'towels'], ['bottle', 'tin', 'bottle'], ['bottle', 'towels', 'tin'], ['carton', 'tin']],
  wuguan: [['wine', 'jar'], ['bottle', 'bottle', 'jar'], ['bottle', 'jar', 'carton'], ['carton', 'jar']],
  photo: [['carton', 'books'], ['carton', 'tin'], ['books', 'carton'], ['carton']],
};

// 一整面货架墙:宽 W、高 3 米,贴着店堂的后墙,正面朝 +z,原点在墙脚中心。
// kind 决定摆什么货;from / to 可以只做其中一段(单位:米,从左边算起)。
export function shelfWall(W, kind = 'grocery', seed = 1, { from = 0, to = W } = {}) {
  const g = new THREE.Group();
  const r = rng(seed * 13 + kind.length);
  const wood = once('shelfWood', () => {
    const m = (pbr('dark_wooden_planks', { color: '#c9a888' }) || lam('#5a3a24')).clone();
    m.emissive = new THREE.Color('#2a1a10');
    m.emissiveIntensity = 0.5;
    return m;
  });
  const backing = once('shelfBack', () => lam('#2b1c12', { emissive: '#2b1c12', emissiveIntensity: 0.35, roughness: 0.9 }));
  g.add(at(box(W, 3.0, 0.05, backing), 0, 1.5, 0)); // 整面后墙的衬板
  const levels = [0.42, 1.06, 1.7, 2.34], depth = 0.36;
  const span = to - from, n = Math.max(1, Math.round(span / 1.5)), bay = span / n, x0 = -W / 2 + from;
  for (let i = 0; i <= n; i++) g.add(at(box(0.06, 2.95, depth, wood, 1), x0 + i * bay, 1.475, depth / 2 + 0.02));
  g.add(at(box(span + 0.06, 0.07, depth + 0.02, wood, 1), x0 + span / 2, 2.96, depth / 2 + 0.02));
  g.add(at(box(span + 0.06, 0.4, depth, wood, 1), x0 + span / 2, 0.2, depth / 2 + 0.02)); // 底柜
  const stock = STOCK[kind] || STOCK.grocery;
  levels.forEach((y, li) => {
    g.add(at(box(span, 0.04, depth, wood, 1), x0 + span / 2, y, depth / 2 + 0.02));
    for (let i = 0; i < n; i++) {
      // 一格里从左往右摆,摆满为止
      let x = x0 + i * bay + 0.08;
      const end = x0 + (i + 1) * bay - 0.08, list = stock[li];
      for (let k = 0; k < 14; k++) {
        const [obj, wdt] = goods[list[(k + i + li) % list.length]](r);
        if (x + wdt > end) break;
        obj.rotation.y = (r() - 0.5) * 0.3;
        g.add(at(obj, x + wdt / 2, y + 0.02, depth * 0.55 + (r() - 0.5) * 0.06));
        x += wdt + 0.015 + r() * 0.03;
      }
    }
  });
  g.traverse((o) => o.isMesh && (o.castShadow = false)); // 店堂深处晒不到太阳,不用投影
  return g;
}

// 店堂顶上吊着的灯泡(只是发亮的小球,不是真的光源)
export function bulb() {
  return group(
    at(cyl(0.004, 0.004, 0.5, 4, lam('#1c1410')), 0, 0.25, 0),
    at(cyl(0.02, 0.028, 0.05, 8, lam('#3a3228')), 0, -0.02, 0),
    at(blob(0.045, lam('#fff0c0', { emissive: '#ffd27a', emissiveIntensity: 1.6 }), 2), 0, -0.08, 0)
  );
}

// 药柜:一格格带铜拉手的小抽屉,真的有凹凸
export function drawerCabinet(W, H = 2.2, seed = 1) {
  const g = new THREE.Group();
  const wood = once('drawerWood', () => {
    const m = (pbr('wood_planks', { color: '#b0764a' }) || lam('#7c4f2c')).clone();
    m.emissive = new THREE.Color('#2a1a10');
    m.emissiveIntensity = 0.45;
    return m;
  });
  const dark = once('drawerDark', () => lam('#3a2416', { emissive: '#1c120c', emissiveIntensity: 0.4 }));
  const cols = Math.max(4, Math.round(W / 0.36)), rows = Math.round((H - 0.3) / 0.3), cw = W / cols, ch = (H - 0.3) / rows;
  g.add(at(box(W, H, 0.4, dark), 0, H / 2, 0.2));
  const knob = metal('#d9b04a');
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = -W / 2 + (i + 0.5) * cw, y = 0.28 + (j + 0.5) * ch;
      g.add(at(box(cw - 0.03, ch - 0.03, 0.03, wood, 0.9), x, y, 0.41));
      g.add(at(plane(cw * 0.5, ch * 0.28, lit(PAPER)), x, y + ch * 0.16, 0.427));
      g.add(at(blob(0.014, knob, 1), x, y - ch * 0.2, 0.432));
    }
  }
  g.add(at(box(W + 0.06, 0.06, 0.46, wood, 0.9), 0, H + 0.03, 0.22));
  return g;
}
