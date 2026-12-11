// 场景二:骑楼街(太平街)。坐标:x 向东,z 向南。街道东西走向,两侧是连排的民国骑楼。
// 布局(参照"小巷总览图"):
//   北侧自西向东:蔡祝行、百草堂、泰和酒楼、〔巷口,通回大院〕、太平武馆、炳盛大押
//   南侧自西向东:太平茶楼、理发铺、麓都杂货铺、祥记布庄、照相馆
//   西端是"太平街"牌楼,东端是带喷水池的小广场,远处有山和瀑布
import * as THREE from 'three';
import { box, cyl, blob, plane, at, lam, lamTex, rng, setRepeat, stuccoMat, photo, texRoof, texWood, texPlaster, gableRoof, moonGateWall, bananaPlant, simpleTree, plaque } from './kit.js';
import {
  group, FACE, wallHoles, archTrim, prism, beam, lathe, latticeMat, roundColumn, pier, balustrade, lantern, vase, jar,
  tableSq, stool, chair, bench, crate, sack, basket, awning, lampPost, smoke, louverMat,
  texFloorTile, texStreet, texShelf, texDrawers, texPoster, texStripes,
} from './parts.js';

import { prop } from '../assets.js';
import { hanging, LAUNDRY, rickshaw, shelfWall, drawerCabinet, bulb } from './detail.js';

const GF = 4.0; // 骑楼底层(柱廊)的高度
const FH = 3.3; // 楼上每层的高度
const AD = 3.0; // 柱廊的进深
const DEPTH = 11;
const FRONT = 4.6; // 柱廊外沿到街心的距离

const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

// 山花(女儿墙中间凸起的装饰)
function pediment(type, W, wall, trim) {
  const g = new THREE.Group();
  if (type === 'arc') {
    const r = Math.min(1.5, W * 0.16), pts = [];
    for (let i = 0; i <= 12; i++) pts.push([Math.cos((i / 12) * Math.PI) * r, Math.sin((i / 12) * Math.PI) * r]);
    g.add(at(prism(pts, 0.22, wall), 0, 0, -0.11));
    g.add(at(cyl(r * 0.36, r * 0.36, 0.06, 14, trim), 0, r * 0.42, 0.13)).children.at(-1).rotation.x = Math.PI / 2;
  } else if (type === 'tri') {
    const w = Math.min(2.2, W * 0.22);
    g.add(at(prism([[-w, 0], [w, 0], [0, w * 0.6]], 0.22, wall), 0, 0, -0.11));
    g.add(at(box(w * 2 + 0.3, 0.1, 0.3, trim), 0, 0.02, 0));
  } else if (type === 'step') {
    g.add(at(box(W * 0.42, 0.45, 0.22, wall), 0, 0.22, 0));
    g.add(at(box(W * 0.22, 0.45, 0.22, wall), 0, 0.66, 0));
    g.add(at(box(W * 0.26, 0.08, 0.3, trim), 0, 0.92, 0));
  }
  return g;
}

const cloth = (c) => lam(c, { side: THREE.DoubleSide });
const IRON = lam('#2b2a2c');
const PIPE = lam('#6f6a62');
const TERRACOTTA = lam('#a85a3a');
let tankMat, backDoorMat; // 屋顶水箱和后门的木纹,各栋楼共用
const CLOTHES = ['#e3d9c0', '#3f68b0', '#c8372d', '#4f8a5b', '#e3c06a', '#d7c8a4', '#7a3a6a'];

// 一栋骑楼。正面朝 +z,原点在柱廊外沿的地面中点。
// 可调的参数:面宽 w、层数 floors、开间数 bays、墙色 color、拱券式柱廊 arch、圆柱 round、拱窗 winArch、
// 山花 pediment、百叶窗颜色 shutters、带阳台的开间 balcony、伸出晾衣竿的开间 poles、临巷的一侧 side(+1 东 / -1 西)。
function qilou(o) {
  const { w: W, floors = 2, bays = 3, seed = 1 } = o;
  const r = rng(seed);
  const g = new THREE.Group();
  const wall = stuccoMat(o.color), inner = stuccoMat(shade(o.color, 0.78));
  const trim = lam(o.trim || '#efe9dc');
  const stone = lam('#b8b2a4');
  const nUp = floors - 1, yT = GF + nUp * FH;
  const bw = W / bays;
  const colX = [];
  for (let i = 0; i <= bays; i++) colX.push(-W / 2 + i * bw + (i === 0 ? 0.3 : i === bays ? -0.3 : 0));
  const bayX = (i) => (colX[i] + colX[i + 1]) / 2;

  // ---- 柱廊:拱券式或平梁式 ----
  if (o.arch) {
    const arches = [];
    for (let i = 0; i < bays; i++) arches.push({ x: bayX(i), w: colX[i + 1] - colX[i] - 0.62, h: GF - 0.5, arch: true });
    g.add(at(wallHoles(W, GF, 0.56, arches, wall, 2), 0, 0, -0.28));
    for (const q of arches) {
      g.add(at(archTrim(q.w, 0.12, 0.06, trim), q.x, q.h - q.w / 2, 0));
      g.add(at(box(0.3, 0.42, 0.64, trim), q.x, q.h + 0.08, -0.28)); // 拱顶石
    }
    colX.forEach((x) => g.add(at(box(0.74, 0.5, 0.7, stone), x, 0.25, -0.28)));
  } else {
    colX.forEach((x) => {
      g.add(at(o.round ? roundColumn(0.27, GF - 0.6, lam(o.colColor || '#efe9dc')) : pier(0.56, GF - 0.6, stuccoMat(o.colColor || o.color)), x, 0, -0.28));
      g.add(at(box(0.9, 0.16, 0.74, trim), x, GF - 0.68, -0.28)); // 柱头上的托板
    });
    g.add(at(box(W, 0.6, 0.6, wall, 2), 0, GF - 0.3, -0.28));
  }
  g.add(at(box(W, 0.16, AD, trim), 0, GF - 0.08, -AD / 2 - 0.3));
  colX.forEach((x) => g.add(at(box(0.3, 0.26, AD - 0.3, trim), x, GF - 0.29, -AD / 2 - 0.4))); // 廊顶的横梁
  for (let i = 0; i < bays; i += 2) g.add(at(lantern(0.8), bayX(i), 3.2, -1.3));

  // ---- 底层铺面:大开口,里面是一间浅浅的店堂 ----
  g.add(at(wallHoles(W, GF, 0.3, [{ x: 0, w: W - 1.5, h: 3.0 }], inner, 2), 0, 0, -AD));
  g.add(at(box(W - 1.5, 0.1, 0.5, stone), 0, 0.05, -AD + 0.1));
  // 后墙:一整面摆着货的货架(药铺是药柜),顶上吊两只灯泡。spans 可以只在某几段做货架,给镜子、相框留位置
  const fitW = W - 0.5;
  if (o.fit === 'herbal') {
    g.add(at(shelfWall(fitW, 'herbal', seed), 0, 0, -AD - 2.46)); // 药柜上方露出一层药罐
    g.add(at(drawerCabinet(fitW, 2.3, seed), 0, 0, -AD - 2.44));
  } else {
    for (const [a, b] of o.spans || [[0, 1]]) g.add(at(shelfWall(fitW, o.fit || 'grocery', seed + a * 10, { from: a * fitW, to: b * fitW }), 0, 0, -AD - 2.44));
  }
  for (const x of [-W / 4, W / 4]) g.add(at(bulb(), x, 2.55, -AD - 1.2));
  for (const s of [-1, 1]) g.add(at(box(0.2, GF, 2.5, inner, 2), s * (W / 2 - 0.1), GF / 2, -AD - 1.25));
  g.add(at(box(W, 0.9, 2.5, lam('#3a2a20')), 0, 3.5, -AD - 1.25));
  g.add(at(box(W, GF, DEPTH - AD - 2.5, inner, 2), 0, GF / 2, -(AD + 2.5) - (DEPTH - AD - 2.5) / 2));

  // ---- 楼上:每个开间两扇窗,带窗套、窗台,有的装着百叶窗扇、摆着花盆 ----
  const shutter = o.shutters ? louverMat(o.shutters) : null;
  for (let f = 0; f < nUp; f++) {
    const y0 = GF + f * FH;
    const wins = [];
    for (let i = 0; i < bays; i++) {
      const off = Math.min(0.85, bw * 0.24);
      for (const s of [-1, 1]) wins.push({ x: bayX(i) + s * off, w: 0.9, y: 0.8, h: 1.75, arch: !!o.winArch, bay: i });
    }
    g.add(at(wallHoles(W, FH, 0.3, wins, wall, 2), 0, y0, -0.15));
    for (const q of wins) {
      const cy = y0 + q.y + q.h / 2;
      g.add(at(plane(q.w, q.h, latticeMat(r() > 0.55)), q.x, cy, -0.15));
      g.add(at(box(q.w + 0.34, 0.09, 0.3, trim), q.x, y0 + q.y - 0.045, 0.06)); // 窗台
      if (o.winArch) g.add(at(archTrim(q.w, 0.1, 0.08, trim), q.x, y0 + q.y + q.h - q.w / 2, 0));
      else g.add(at(box(q.w + 0.3, 0.14, 0.16, trim), q.x, y0 + q.y + q.h + 0.07, 0.04)); // 窗楣
      const sh = q.h - (o.winArch ? q.w / 2 : 0);
      for (const s of [-1, 1]) g.add(at(box(0.07, sh, 0.1, trim), q.x + s * (q.w / 2 + 0.035), y0 + q.y + sh / 2, 0.03)); // 两侧窗套
      const onBalcony = f === 0 && q.bay === o.balcony;
      if (shutter && !onBalcony && r() > 0.2) {
        for (const s of [-1, 1]) {
          const leaf = box(q.w * 0.5, sh, 0.04, shutter);
          leaf.position.set(q.x + s * (q.w / 2 + q.w * 0.2), y0 + q.y + sh / 2, 0.2);
          leaf.rotation.y = s * -(0.5 + r() * 0.5);
          g.add(leaf);
        }
      } else if (!onBalcony && r() > 0.72) {
        g.add(at(box(q.w * 0.9, 0.16, 0.2, TERRACOTTA), q.x, y0 + q.y + 0.08, 0.14));
        for (let k = 0; k < 3; k++) g.add(at(blob(0.13, lam(k === 1 ? '#d77a9a' : '#5c8f3e', { flatShading: true })), q.x - 0.28 + k * 0.28, y0 + q.y + 0.24, 0.14));
      }
    }
    g.add(at(box(W + 0.1, 0.2, 0.42, trim), 0, y0 + 0.02, -0.08));
    colX.forEach((x) => g.add(at(box(0.34, FH, 0.1, trim), x, y0 + FH / 2, 0.03)));
  }
  // 阳台:挑出的楼板、牛腿、铁花栏杆
  if (o.balcony !== undefined && nUp > 0) {
    const cx = bayX(o.balcony), bl = bw - 0.5, y = GF + 0.12;
    g.add(at(box(bl, 0.14, 1.0, trim), cx, y, 0.5));
    for (const s of [-1, 1]) g.add(at(box(0.16, 0.42, 0.8, trim), cx + s * (bl / 2 - 0.2), y - 0.26, 0.38));
    g.add(at(box(bl, 0.06, 0.06, IRON), cx, y + 1.0, 0.96));
    g.add(at(box(bl, 0.05, 0.05, IRON), cx, y + 0.18, 0.96));
    for (let x = -bl / 2; x <= bl / 2 + 0.01; x += 0.17) g.add(at(box(0.03, 0.86, 0.03, IRON), cx + x, y + 0.58, 0.96));
    for (const s of [-1, 1]) {
      g.add(at(box(0.06, 0.06, 0.96, IRON), cx + s * bl / 2, y + 1.0, 0.5));
      for (let z = 0.2; z < 0.9; z += 0.2) g.add(at(box(0.03, 0.86, 0.03, IRON), cx + s * bl / 2, y + 0.58, z));
    }
    g.add(at(box(0.5, 0.3, 0.3, TERRACOTTA), cx - bl / 2 + 0.45, y + 0.22, 0.75));
    g.add(at(blob(0.3, lam('#5c8f3e', { flatShading: true })), cx - bl / 2 + 0.45, y + 0.6, 0.75));
  }
  // 从窗口伸出来的晾衣竿("万国旗")
  for (const [f, i] of o.poles || []) {
    if (f >= nUp) continue;
    const x = bayX(i), y = GF + f * FH + 2.75;
    g.add(beam([x, y, 0.05], [x, y + 0.18, 2.3], 0.045, lam('#c9a55c')));
    for (let k = 0; k < 3; k++) {
      const h = 0.6 + r() * 0.5;
      const [kind, col] = LAUNDRY[(seed + i + k) % LAUNDRY.length];
      const piece = hanging(0.56, h, col, kind);
      piece.rotation.y = Math.PI / 2;
      g.add(at(piece, x, y + 0.05 + k * 0.05 - h / 2, 0.6 + k * 0.62));
    }
  }
  // 落水管
  g.add(at(cyl(0.055, 0.055, nUp * FH + 0.6, 6, PIPE), colX[1] + 0.3, GF + (nUp * FH) / 2 - 0.3, 0.12));

  g.add(at(box(W, nUp * FH, DEPTH - 0.3, wall, 2), 0, GF + (nUp * FH) / 2, -0.3 - (DEPTH - 0.3) / 2));
  // ---- 檐口、女儿墙、山花,屋顶上的楼梯间和水箱 ----
  g.add(at(box(W + 0.3, 0.22, 0.5, trim), 0, yT + 0.11, -0.05));
  for (let x = -W / 2 + 0.3; x < W / 2; x += 0.5) g.add(at(box(0.2, 0.14, 0.14, trim), x, yT - 0.07, 0.12)); // 檐下的齿饰
  g.add(at(box(W, 0.75, 0.22, wall, 2), 0, yT + 0.6, -0.1));
  g.add(at(box(W + 0.1, 0.1, 0.3, trim), 0, yT + 1.0, -0.1));
  g.add(at(pediment(o.pediment, W, wall, trim), 0, yT + 1.02, -0.1));
  for (const s of [-1, 1]) g.add(at(box(0.22, 0.75, DEPTH - 0.3, wall, 2), s * (W / 2 - 0.11), yT + 0.6, -DEPTH / 2 - 0.1));
  g.add(at(box(W, 0.75, 0.22, wall, 2), 0, yT + 0.6, -DEPTH + 0.11));
  g.add(at(box(W, 0.12, DEPTH - 0.4, lam('#6b665e')), 0, yT + 0.06, -DEPTH / 2));
  g.add(at(box(2.4, 2.2, 3.0, inner, 2), W / 2 - 1.8, yT + 1.2, -DEPTH + 2.4));
  g.add(at(box(2.7, 0.14, 3.3, lam('#5f5a54')), W / 2 - 1.8, yT + 2.37, -DEPTH + 2.4));
  g.add(at(cyl(0.65, 0.65, 1.1, 10, (tankMat ??= lamTex(texWood([104, 78, 56])))), -W / 2 + 1.7, yT + 1.25, -DEPTH + 2.2));
  for (let k = 0; k < 4; k++) g.add(at(box(0.1, 0.7, 0.1, IRON), -W / 2 + 1.7 + Math.cos(k * 1.57 + 0.8) * 0.5, yT + 0.4, -DEPTH + 2.2 + Math.sin(k * 1.57 + 0.8) * 0.5));

  // ---- 背面(北排的背面从大院里看得见):一排排后窗、后门、水管 ----
  const back = new THREE.Group();
  back.position.z = -DEPTH - 0.01;
  back.rotation.y = Math.PI;
  for (let f = 0; f < nUp; f++) {
    for (let i = 0; i < bays; i++) {
      const x = bayX(i), y = GF + f * FH + 1.75;
      back.add(at(plane(0.9, 1.3, latticeMat(r() > 0.6)), x, y, 0.02));
      back.add(at(box(1.2, 0.08, 0.2, trim), x, y - 0.7, 0.06));
      back.add(at(box(1.16, 0.1, 0.12, trim), x, y + 0.7, 0.04));
    }
    back.add(at(box(W + 0.06, 0.16, 0.16, trim), 0, GF + f * FH, 0.05));
  }
  back.add(at(box(1.0, 2.1, 0.08, (backDoorMat ??= lamTex(texWood([84, 54, 34])))), W * 0.24, 1.05, 0.04));
  back.add(at(box(1.3, 0.06, 0.6, lam('#6b665e')), W * 0.24, 2.3, 0.3));
  for (const x of [-W * 0.26, 0]) back.add(at(plane(0.8, 0.6, latticeMat(false)), x, 2.7, 0.02));
  back.add(at(cyl(0.06, 0.06, yT, 6, PIPE), -W / 2 + 0.5, yT / 2, 0.1));
  g.add(back);

  // ---- 临巷的侧墙:几扇侧窗和一根水管 ----
  if (o.side) {
    const side = new THREE.Group();
    side.position.x = o.side * (W / 2 + 0.01);
    side.rotation.y = (o.side * Math.PI) / 2;
    for (let f = 0; f < nUp; f++) {
      for (const dz of [2.6, 5.6, 8.6]) {
        const x = o.side * dz, y = GF + f * FH + 1.75;
        side.add(at(plane(0.9, 1.3, latticeMat(r() > 0.5)), x, y, 0.02));
        side.add(at(box(1.2, 0.08, 0.2, trim), x, y - 0.7, 0.06));
      }
      side.add(at(box(DEPTH, 0.16, 0.14, trim), o.side * DEPTH / 2, GF + f * FH, 0.04));
    }
    side.add(at(cyl(0.06, 0.06, yT, 6, PIPE), o.side * 10.2, yT / 2, 0.1));
    g.add(side);
  }

  // ---- 招牌:梁上的横匾(老写法从右往左读)、店门上方的小匾、挑出来的竖招牌 ----
  if (o.sign) {
    const style = { text: o.sign, bg: o.signBg || '#2a1a12', fg: o.signFg || '#f2d68a', border: '#c99a45', rtl: true };
    g.add(at(plaque(Math.min(W * 0.52, 4.4), 0.62, style), 0, o.arch ? GF + 0.42 : GF - 0.3, 0.035));
    g.add(at(plaque(Math.min(W * 0.34, 2.6), 0.55, style), 0, 3.46, -AD + 0.17));
    if (o.vsign) {
      const vs = { text: o.vsign, bg: o.vsignBg || '#8a2a1e', fg: '#f6d98a', border: null, vertical: true };
      const x = W / 2 - 0.9;
      g.add(beam([x, 3.75, 0], [x, 3.75, 0.9], 0.05, lam('#3f2414')));
      const p1 = plaque(0.46, 1.9, vs), p2 = plaque(0.46, 1.9, vs);
      p1.rotation.y = Math.PI / 2;
      p2.rotation.y = -Math.PI / 2;
      g.add(at(p1, x + 0.01, 2.7, 0.55), at(p2, x - 0.01, 2.7, 0.55));
    }
  }
  o.dress?.(g, { W, colX, bw });
  g.userData.colX = colX;
  return g;
}

// ctx 的坐标已经整体平移过:这里写的都是骑楼街自己的局部坐标(街心是 z=0)
export function buildStreet(ctx) {
  const { solid, pillar, add, tag, ground, anim, proxy } = ctx;
  ctx.zone(-28.6, 35.2, -15.8, 8.2);

  const M = {
    wood: photo('weathered_brown_planks', () => lamTex(texWood())),
    woodDark: photo('dark_wooden_planks', () => lamTex(texWood([84, 54, 34]))),
    darkWood: lam('#3f2414'),
    redWood: lam('#7a2c20'),
    redPaint: lam('#a8281e'),
    stone: lam('#b8b2a4'),
    white: lam('#efe9dc'),
    dark: lam('#1c120c'),
    gold: lam('#d9a93a'),
    copper: lam('#b5763a', { metalness: 0.85, roughness: 0.32 }),
    plaster: lamTex(texPlaster()),
    roofGrey: photo('grey_roof_tiles_02', () => lamTex(texRoof([98, 94, 90]))),
    roofGreen: photo('grey_roof_tiles_02', () => lamTex(texRoof([78, 140, 96])), { color: '#6fb08a', rough: 0.5 }),
    leaf: lam('#5c8f3e', { flatShading: true }),
  };
  // 摆一个现成模型(来自 Poly Haven);素材缺失时返回 null
  const put = (name, opts, x, y, z, ry = 0) => {
    const m = prop(name, { ...opts, ry });
    if (m) add(m, x, y, z);
    return m;
  };
  // 同上,但摆进某栋骑楼自己的局部坐标里
  const putIn = (g, name, opts, x, y, z, ry = 0) => {
    const m = prop(name, { ...opts, ry });
    if (m) g.add(at(m, x, y, z));
    return m;
  };
  const rx = (o, a) => ((o.rotation.x = a), o);
  const ry = (o, a) => ((o.rotation.y = a), o);
  const rz = (o, a) => ((o.rotation.z = a), o);

  // ---- 地面:麻石街面 + 柱廊下的花阶砖 ----
  const roadTex = texStreet();
  setRepeat(roadTex, 20, 8.35);
  const road = ground(plane(80, 33.4, photo('stone_pavers', () => lamTex(roadTex), { repeat: [26, 11] })));
  road.rotation.x = -Math.PI / 2;
  add(road, 3, 0, 1.3);
  const tile = (x1, x2, z1, z2) => {
    const t = texFloorTile();
    t.repeat.set((x2 - x1) / 1.6, (z2 - z1) / 1.6);
    const p = ground(plane(x2 - x1, z2 - z1, lamTex(t)));
    p.rotation.x = -Math.PI / 2;
    add(p, (x1 + x2) / 2, 0.015, (z1 + z2) / 2);
  };
  tile(-27, 3, -7.6, -FRONT);
  tile(8, 27, -7.6, -FRONT);
  tile(-27, 27, FRONT, 7.6);

  // ---- 各家铺面里的陈设(坐标是骑楼自己的局部坐标:x 沿街,z=-AD 是店门) ----
  const counter = (g, x, w, mat = M.redWood) => g.add(at(box(w, 0.95, 0.55, mat), x, 0.475, -AD - 0.45));
  const dress = {
    // 蔡祝行:粥锅冒着热气,碗碟一摞
    congee(g) {
      counter(g, -1.2, 3.2, M.wood);
      const pot = putIn(g, 'brass_pot_01', { h: 0.52 }, -2.0, 0.95, -AD - 0.45);
      if (!pot) g.add(at(cyl(0.42, 0.34, 0.5, 14, lam('#2e2a28')), -2.0, 1.2, -AD - 0.45));
      putIn(g, 'standing_chalkboard_01', { h: 1.25 }, 3.3, 0, -AD + 0.75, -0.3);
      if (!pot) g.add(at(cyl(0.4, 0.4, 0.03, 14, lam('#f1ead2')), -2.0, 1.44, -AD - 0.45));
      anim(g.add(at(smoke(4, 1.1), -2.0, 1.5, -AD - 0.45)).children.at(-1));
      for (let i = 0; i < 4; i++) g.add(at(cyl(0.13, 0.09, 0.06, 10, lam('#e9eef0')), -0.9 + (i % 2) * 0.3, 0.98 + ((i / 2) | 0) * 0.06, -AD - 0.45));
      g.add(at(lantern(0.9), -3.4, 3.0, -1.6));
      g.add(at(lantern(0.9), 3.4, 3.0, -1.6));
    },
    // 百草堂:满墙药柜,柜台上三只铜葫芦凉茶壶
    herbal(g) {
      counter(g, 0, 4.4);
      const pot = [[0.16, 0], [0.26, 0.14], [0.2, 0.3], [0.1, 0.36], [0.17, 0.48], [0.06, 0.6]];
      for (const x of [-1.3, 0, 1.3]) {
        g.add(at(lathe(pot, M.copper, 12), x, 0.95, -AD - 0.45));
        g.add(at(cyl(0.07, 0.06, 0.08, 8, lam('#e9eef0')), x + 0.4, 0.99, -AD - 0.3));
      }
      for (let i = 0; i < 6; i++) g.add(at(blob(0.16, lam(i % 2 ? '#8a7a4a' : '#6f7d3f', { flatShading: true })), -2.6 + i * 1.04, 2.75, -AD - 0.2));
    },
    // 泰和酒楼:一排灯笼,门口立着屏风,里面摆着桌椅
    restaurant(g, { colX }) {
      for (let x = -4.5; x <= 4.6; x += 1.5) g.add(at(lantern(0.95), x, 3.15, -1.5));
      if (!putIn(g, 'chinese_screen_panels', { h: 2.2 }, 0, 0, -AD - 1.5)) for (let i = 0; i < 3; i++) g.add(at(box(0.8, 2.3, 0.06, latticeMat(false)), -0.8 + i * 0.8, 1.2, -AD - 1.5 + (i % 2) * 0.14));
      for (const x of [-3.4, 3.4]) {
        g.add(at(tableSq(1.0, 0.78), x, 0, -AD - 1.1));
        g.add(at(stool(), x - 0.8, 0, -AD - 0.9));
        g.add(at(stool(), x + 0.8, 0, -AD - 0.9));
      }
      for (const x of [colX[1], colX[3]]) {
        const b = plaque(0.5, 2.3, { text: { zh: '名茶美点', en: 'FINE TEA', yue: '名茶美点' }, bg: '#a8281e', fg: '#f6d98a', border: null, vertical: true });
        g.add(at(b, x, 5.6, 0.1));
      }
    },
    // 太平武馆:兵器架、木人桩、大鼓
    wuguan(g) {
      g.add(at(box(2.2, 0.1, 0.4, M.darkWood), -2.6, 0.5, -AD + 0.5));
      g.add(at(box(2.2, 0.1, 0.4, M.darkWood), -2.6, 1.5, -AD + 0.5));
      for (const sx of [-1.05, 1.05]) g.add(at(box(0.1, 1.6, 0.4, M.darkWood), -2.6 + sx, 0.8, -AD + 0.5));
      for (let i = 0; i < 5; i++) {
        g.add(at(cyl(0.025, 0.025, 2.5, 6, lam('#c9a55c')), -3.4 + i * 0.4, 1.3, -AD + 0.5));
        g.add(at(blob(0.08, M.redPaint, 1), -3.4 + i * 0.4, 2.3, -AD + 0.5));
        g.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.26, 6), lam('#c9ccd0')), -3.4 + i * 0.4, 2.62, -AD + 0.5));
      }
      // 木人桩
      g.add(at(cyl(0.14, 0.14, 1.7, 10, M.wood), 2.6, 0.95, -AD + 0.9));
      g.add(at(box(0.5, 0.1, 0.5, M.darkWood), 2.6, 0.05, -AD + 0.9));
      for (const [y, a] of [[1.5, 0.5], [1.5, -0.5], [1.1, 0]]) g.add(beam([2.6, y, -AD + 0.9], [2.6 + Math.sin(a) * 0.6, y + 0.05, -AD + 0.9 + Math.cos(a) * 0.6], 0.07, M.wood));
      g.add(beam([2.6, 0.55, -AD + 0.9], [2.75, 0.3, -AD + 1.5], 0.08, M.wood));
      g.add(at(rx(cyl(0.5, 0.5, 0.36, 16, M.redPaint), Math.PI / 2), 0.2, 1.6, -AD - 1.7));
      g.add(at(rx(cyl(0.48, 0.48, 0.02, 16, lam('#ecdcb8')), Math.PI / 2), 0.2, 1.6, -AD - 1.5));
      g.add(at(box(0.8, 1.1, 0.5, M.darkWood), 0.2, 0.55, -AD - 1.7));
    },
    // 炳盛大押:高高的柜台和铁栅栏,门口挑着"押"字招牌
    pawn(g, { W }) {
      g.add(at(box(W - 1.9, 1.7, 0.5, M.darkWood), 0, 0.85, -AD - 0.45));
      for (let x = -W / 2 + 1.2; x < W / 2 - 1.1; x += 0.28) g.add(at(cyl(0.02, 0.02, 1.25, 5, lam('#22201e')), x, 2.32, -AD - 0.45));
      g.add(at(box(W - 1.9, 0.08, 0.2, lam('#22201e')), 0, 2.96, -AD - 0.45));
      const ya = { text: { zh: '押', en: 'PAWN', yue: '押' }, bg: '#a8281e', fg: '#f6d98a', border: '#f6d98a' };
      g.add(beam([-W / 2 + 0.9, 3.75, 0], [-W / 2 + 0.9, 3.75, 1.0], 0.06, M.darkWood));
      g.add(at(ry(plaque(0.95, 0.95, ya), Math.PI / 2), -W / 2 + 0.91, 3.1, 0.6));
      g.add(at(ry(plaque(0.95, 0.95, ya), -Math.PI / 2), -W / 2 + 0.89, 3.1, 0.6));
    },
    // 太平茶楼:蒸笼、茶壶、鸟笼
    teahouse(g) {
      counter(g, 2.2, 3.0, M.wood);
      for (let i = 0; i < 4; i++) g.add(at(cyl(0.32, 0.32, 0.14, 14, lam('#c9a55c')), 2.8, 1.02 + i * 0.15, -AD - 0.45));
      g.add(at(cyl(0.2, 0.34, 0.12, 14, lam('#b08d4a')), 2.8, 1.65, -AD - 0.45));
      anim(g.add(at(smoke(4, 1.0), 2.8, 1.7, -AD - 0.45)).children.at(-1));
      g.add(at(blob(0.16, lam('#4a3b30'), 2), 1.6, 1.1, -AD - 0.45));
      for (const x of [-3.2, -1.4]) {
        g.add(at(tableSq(1.0, 0.78), x, 0, -AD - 1.2));
        g.add(at(stool(), x, 0, -AD - 0.45));
      }
      putIn(g, 'standing_chalkboard_01', { h: 1.25 }, 4.4, 0, -AD + 0.8, 0.35);
      putIn(g, 'wine_barrel_01', { h: 0.95 }, -4.8, 0, -AD + 0.55);
      for (const x of [-4.2, -2.2, 4.4]) {
        g.add(at(cyl(0.19, 0.19, 0.34, 10, lam('#c9a55c', { wireframe: true })), x, 2.95, -1.2));
        g.add(at(cyl(0.2, 0.2, 0.03, 10, lam('#8a6a3a')), x, 2.78, -1.2));
      }
    },
    // 理发铺:转灯、理发椅、镜子
    barber(g) {
      const pole = texStripes(['#c8372d', '#efe9dc', '#2f5fa0', '#efe9dc'], 8);
      pole.rotation = 0.6;
      g.add(at(cyl(0.1, 0.1, 0.9, 12, lamTex(pole)), -3.3, 2.2, -AD + 0.25));
      g.add(at(cyl(0.12, 0.12, 0.08, 12, M.gold), -3.3, 2.7, -AD + 0.25));
      g.add(at(cyl(0.12, 0.12, 0.08, 12, M.gold), -3.3, 1.72, -AD + 0.25));
      for (const x of [-1.4, 1.4]) {
        const seat = putIn(g, 'BarberShopChair_01', { h: 1.35 }, x, 0, -AD - 1.05, Math.PI);
        if (!seat) g.add(at(box(0.6, 0.14, 0.6, M.redPaint), x, 0.62, -AD - 1.1));
        if (!seat) g.add(at(box(0.6, 0.7, 0.1, M.redPaint), x, 1.0, -AD - 1.38));
        if (!seat) g.add(at(cyl(0.08, 0.2, 0.55, 8, lam('#c9ccd0')), x, 0.28, -AD - 1.1));
        // 镜子:木框里一块能映出店堂的镜面
        g.add(at(box(0.92, 1.24, 0.05, lam('#5a3a24')), x, 1.75, -AD - 2.39));
        g.add(at(plane(0.8, 1.1, lam('#dfe6e8', { metalness: 1, roughness: 0.04 })), x, 1.75, -AD - 2.36));
      }
    },
    // 麓都杂货铺:彩条布篷,门口堆着麻袋、木箱和箩筐
    grocery(g, { W }) {
      g.add(at(awning(W - 1.2, 1.5, ['#d23b2c', '#e8b83a', '#3f7a66', '#2f5fa0', '#efe9dc', '#d98a3a']), 0, 3.9, 0.02));
      counter(g, 2.4, 3.4, M.wood);
      for (let i = 0; i < 5; i++) g.add(at(jar(0.5, i % 2 ? '#6a442e' : '#8a5a3a'), 1.2 + i * 0.6, 0.95, -AD - 0.45));
      g.add(at(sack(), -3.6, 0.24, -AD + 0.6));
      g.add(at(sack('#b9a276'), -3.0, 0.24, -AD + 0.75));
      g.add(at(sack(), -3.3, 0.62, -AD + 0.65));
      g.add(at(crate(0.6), -1.8, 0.3, -AD + 0.55));
      g.add(at(crate(0.5), -1.75, 0.85, -AD + 0.55));
      [['#e8962a', -0.8], ['#c8372d', -0.1], ['#7fae3f', 0.6]].forEach(([c, x]) => g.add(at(basket(0.3, 0.3, c), x, 0, -AD + 0.55)));
      putIn(g, 'bananas', { part: 0, w: 0.3 }, -0.8, 0.34, -AD + 0.55, 0.6);
      putIn(g, 'food_pears_asian_01', { w: 0.34 }, -0.1, 0.34, -AD + 0.55);
      putIn(g, 'wine_barrel_01', { h: 0.95 }, 4.9, 0, -AD + 0.55);
      putIn(g, 'wooden_crate_01', { w: 0.9 }, -4.6, 0, -AD + 0.5, 0.2);
    },
    // 祥记布庄:一匹匹布料
    cloth(g) {
      counter(g, 0, 5.0, M.wood);
      ['#c8372d', '#2f5fa0', '#e3c06a', '#3f7a66', '#7a3a6a', '#e3d9c0', '#d98a3a'].forEach((c, i) => {
        g.add(at(rz(cyl(0.11, 0.11, 0.6, 10, lam(c)), Math.PI / 2), -2.0 + (i % 4) * 0.66, 1.06 + ((i / 4) | 0) * 0.22, -AD - 0.45));
        g.add(at(hanging(0.56, 1.5, c, ['print', 'stripe', 'check', 'plain'][i % 4]), -3.0 + i * 1.0, 2.2, -AD + 0.12));
      });
    },
    // 照相馆:三脚架相机,橱窗里挂着相片
    photo(g) {
      g.add(at(box(0.36, 0.3, 0.44, lam('#2a2624')), -2.4, 1.45, -AD - 0.9));
      g.add(at(rx(cyl(0.09, 0.11, 0.2, 10, M.gold), Math.PI / 2), -2.4, 1.45, -AD - 0.6));
      for (let i = 0; i < 3; i++) g.add(beam([-2.4, 1.3, -AD - 0.9], [-2.4 + Math.cos(i * 2.1) * 0.5, 0, -AD - 0.9 + Math.sin(i * 2.1) * 0.5], 0.04, M.darkWood));
      for (let i = 0; i < 4; i++) {
        const frame = putIn(g, 'fancy_picture_frame_01', { w: 0.72 }, 0.6 + i * 0.85, 1.45 + (i % 2) * 0.25, -AD - 2.32);
        if (!frame) g.add(at(box(0.62, 0.8, 0.05, M.darkWood), 0.6 + i * 0.85, 1.7, -AD - 2.3));
        if (!frame) g.add(at(plane(0.5, 0.68, lam(i % 2 ? '#d9c8a0' : '#cbbfa6', { emissive: '#8a7a60', emissiveIntensity: 0.4 })), 0.6 + i * 0.85, 1.7, -AD - 2.26));
      }
      g.add(at(vase(0.9), 4.6, 0, -AD - 0.6));
      putIn(g, 'vintage_suitcase', { w: 1.2 }, -4.4, 0, -AD + 0.45, 0.15);
    },
  };

  // ---- 两侧的骑楼 ----
  const drawerShelf = texDrawers();
  drawerShelf.wrapS = drawerShelf.wrapT = THREE.RepeatWrapping;
  drawerShelf.repeat.set(3, 1);
  const T = (zh, en) => ({ zh, en, yue: zh });
  const north = [
    { x: [-27, -18], floors: 2, bays: 3, color: '#e9d9a6', pediment: 'arc', shutters: '#3f6b52', poles: [[0, 2]], sign: T('蔡祝行', 'CHOI CHUK HONG'), vsign: T('艇仔粥', 'CONGEE'), fit: 'congee', dress: dress.congee, id: 'congee' },
    { x: [-18, -9], floors: 2, bays: 3, color: '#c9d6b4', pediment: 'step', arch: true, balcony: 1, sign: T('百草堂', 'HERBAL HALL'), vsign: T('凉茶', 'HERBAL TEA'), vsignBg: '#2f5a3a', shelf: drawerShelf, fit: 'herbal', dress: dress.herbal, id: 'herbal' },
    { x: [-9, 3], floors: 3, bays: 4, color: '#e6b9ad', pediment: 'tri', winArch: true, side: 1, balcony: 1, shutters: '#7a3a2a', sign: T('泰和酒楼', 'TAIHE RESTAURANT'), signBg: '#a8281e', fit: 'restaurant', dress: dress.restaurant, id: 'qilou' },
    { x: [8, 18], floors: 2, bays: 3, color: '#cfc9bb', pediment: 'step', colColor: '#a8281e', round: true, side: -1, poles: [[0, 0]], sign: T('太平武馆', 'MARTIAL ARTS HALL'), vsign: T('武', 'KUNG FU'), fit: 'wuguan', dress: dress.wuguan },
    { x: [18, 27], floors: 3, bays: 3, color: '#b9b4a6', pediment: 'none', shutters: '#4a4a4e', sign: T('炳盛大押', 'BINGSHENG PAWNSHOP'), fit: 'pawn', dress: dress.pawn },
  ];
  const south = [
    { x: [-27, -16], floors: 3, bays: 4, color: '#dcbf86', pediment: 'arc', winArch: true, balcony: 2, shutters: '#3f6b52', sign: T('太平茶楼', 'TAIPING TEAHOUSE'), vsign: T('茶', 'TEA'), vsignBg: '#2f5a3a', fit: 'tea', dress: dress.teahouse },
    { x: [-16, -7], floors: 2, bays: 3, color: '#ece6d8', pediment: 'tri', poles: [[0, 0], [0, 2]], sign: T('理发铺', 'BARBERSHOP'), fit: 'barber', spans: [[0, 0.24], [0.76, 1]], dress: dress.barber },
    { x: [-7, 5], floors: 2, bays: 4, color: '#efdcae', pediment: 'step', shutters: '#7a3a2a', sign: T('麓都', 'LUDU GROCERY STORE'), signBg: '#efe9dc', signFg: '#2a1a12', fit: 'grocery', dress: dress.grocery },
    { x: [5, 15], floors: 2, bays: 3, color: '#b9c9d0', pediment: 'arc', arch: true, balcony: 1, sign: T('祥记布庄', 'FABRIC SHOP'), vsign: T('绸缎', 'SILK'), fit: 'cloth', dress: dress.cloth },
    { x: [15, 27], floors: 3, bays: 4, color: '#bcd0b8', pediment: 'tri', shutters: '#3f6b52', poles: [[1, 1]], sign: T('照相馆', 'PHOTO STUDIO'), fit: 'photo', spans: [[0, 0.42]], dress: dress.photo },
  ];
  const place = (list, southSide) =>
    list.forEach((o, i) => {
      const cx = (o.x[0] + o.x[1]) / 2;
      const b = qilou({ ...o, w: o.x[1] - o.x[0], seed: (southSide ? 50 : 10) + i });
      if (o.id === 'qilou') proxy(o.id, [o.x[1] - o.x[0], 6.4, 0.4], [cx, GF + 3.3, -FRONT + 0.25]);
      else if (o.id) proxy(o.id, [o.x[1] - o.x[0] - 1.5, 3.4, 0.5], [cx, 1.7, -FRONT - AD + 0.3]);
      add(b, cx, 0, southSide ? FRONT : -FRONT, southSide ? Math.PI : 0);
      for (const lx of b.userData.colX) {
        const wx = southSide ? cx - lx : cx + lx;
        southSide ? solid(wx - 0.3, wx + 0.3, FRONT, FRONT + 0.56) : solid(wx - 0.3, wx + 0.3, -FRONT - 0.56, -FRONT);
      }
    });
  place(north, false);
  place(south, true);
  solid(-28.6, 3, -8.2, -7.6);
  solid(8, 27, -8.2, -7.6);
  solid(-28.6, 27, 7.6, 8.2);

  // 理发铺侧墙上的月份牌招贴
  add(plane(1.5, 2.25, lamTex(texPoster())), -11.5, 2.7, 7.42, Math.PI);

  // ---- 巷口:穿过"出入平安"拱门回大院 ----
  solid(2.6, 3.0, -15.8, -7.6);
  solid(8.0, 8.4, -15.8, -7.6);
  // 巷口挂一块指路的木牌:朝街的一面写大院,朝巷子的一面写街名
  add(beam([3, 3.95, -8.3], [8, 3.95, -8.3], 0.08, M.darkWood));
  add(plaque(2.6, 0.52, { text: T('七十二家大院', 'THE SEVENTY-TWO\nTENANTS COURTYARD'), bg: '#2a1a12', fg: '#f2d68a', border: '#c99a45', rtl: true }), 5.5, 3.6, -8.26);
  add(plaque(2.6, 0.52, { text: T('太平街', 'TAIPING STREET'), bg: '#2a1a12', fg: '#f2d68a', border: '#c99a45', rtl: true }), 5.5, 3.6, -8.34, Math.PI);
  // 巷子里:头顶的晾衣竿、墙边的杂物和盆栽
  [[-9.2, ['#e3d9c0', '#3f68b0', '#c8372d']], [-11.4, ['#4f8a5b', '#e3c06a']]].forEach(([z, cols]) => {
    add(beam([3, 3.6, z], [8, 3.6, z], 0.04, lam('#c9a55c')));
    cols.forEach((c, i) => {
      const [kind, col] = LAUNDRY[(i + (z < -10 ? 4 : 1)) % LAUNDRY.length];
      add(hanging(0.84, 1.0, col, kind), 4.2 + i * 1.1, 3.08, z);
    });
  });
  add(crate(0.6), 3.5, 0.3, -9.6);
  add(crate(0.5), 3.45, 0.85, -9.6);
  add(jar(0.9), 3.55, 0, -11.2);
  add(bananaPlant(1.1), 7.45, 0, -10.4);
  add(bananaPlant(0.9), 7.5, 0, -12.5);
  solid(3.0, 3.95, -11.7, -9.2);
  pillar(7.45, -10.4, 0.4);
  pillar(7.5, -12.5, 0.35);
  add(ry(lampPost(), Math.PI), 7.7, 0, -8.6);

  // ---- 街上的摆设 ----
  // 蔡祝行门前的两桌
  for (const [x, z] of [[-24.6, -2.9], [-21.9, -2.6]]) {
    add(tableSq(1.0, 0.78, M.redWood), x, 0, z);
    [[0.85, 0], [-0.85, 0], [0, 0.85], [0, -0.85]].forEach(([dx, dz]) => add(stool(), x + dx, 0, z + dz));
    if (!put('wooden_bowl_01', { w: 0.3 }, x + 0.15, 0.78, z + 0.1)) add(cyl(0.13, 0.09, 0.07, 10, lam('#e9eef0')), x + 0.2, 0.82, z);
    pillar(x, z, 1.1);
  }
  // 发仔的人力车档
  const stand = new THREE.Group();
  proxy('rickshaw', [6.6, 1.9, 1.5], [-1.6, 0.95, 2.9]);
  stand.add(at(ry(rickshaw(), Math.PI), -3.4, 0, 2.7));
  stand.add(at(ry(rickshaw(), Math.PI - 0.12), 0.3, 0, 3.0));
  stand.add(at(cyl(0.04, 0.05, 2.2, 6, M.darkWood), 2.0, 1.1, 3.6));
  stand.add(at(plaque(1.0, 0.42, { text: T('人力车', 'RICKSHAW'), bg: '#2a1a12', fg: '#f2d68a', rtl: true }), 2.0, 2.3, 3.6)).children.at(-1).rotation.y = Math.PI;
  stand.add(at(plaque(1.0, 0.42, { text: T('人力车', 'RICKSHAW'), bg: '#2a1a12', fg: '#f2d68a', rtl: true }), 2.0, 2.3, 3.62));
  add(stand);
  solid(-5.5, -2.4, 2.05, 3.35);
  solid(-1.8, 1.3, 2.35, 3.65);
  pillar(2.0, 3.6, 0.2);
  // 奀妹的烟仔档:带玻璃罩的木柜、一把大伞
  const stall = tag(new THREE.Group(), 'cigar');
  stall.add(at(box(1.2, 0.9, 0.6, M.wood, 1), 0, 0.45, 0));
  stall.add(at(rx(box(1.16, 0.06, 0.62, M.darkWood), 0.35), 0, 1.02, 0));
  ['#c8372d', '#e8b83a', '#2f5fa0', '#3f7a66', '#efe9dc', '#d98a3a', '#7a3a6a', '#c8372d'].forEach((c, i) =>
    stall.add(at(rx(box(0.2, 0.05, 0.14, lam(c)), 0.35), -0.42 + (i % 4) * 0.28, 1.08 - ((i / 4) | 0) * 0.07, -0.12 + ((i / 4) | 0) * 0.22))
  );
  for (let i = 0; i < 5; i++) {
    const pack = prop('cigarette_pack', { h: 0.2, ry: -0.3 + i * 0.15 });
    if (pack) stall.add(at(pack, -0.44 + i * 0.22, 1.1, 0.16));
  }
  stall.add(at(cyl(0.025, 0.025, 2.5, 6, M.darkWood), 0.75, 1.25, -0.2));
  stall.add(at(new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.45, 10, 1, true), lam('#d9b46a', { side: THREE.DoubleSide })), 0.75, 2.6, -0.2));
  add(stall, 1.5, 0, -3.5);
  solid(0.8, 2.5, -3.95, -3.1);
  // 布庄门前的报摊
  add(tableSq(1.1, 0.7, M.wood), 10.5, 0, 3.4);
  for (let i = 0; i < 4; i++) add(box(0.36, 0.03 + i * 0.01, 0.5, lam(i % 2 ? '#e9e2d2' : '#d9d2c0')), 10.2 + (i % 2) * 0.55, 0.73, 3.25 + ((i / 2) | 0) * 0.3);
  pillar(10.5, 3.4, 0.75);
  // 路灯
  for (const x of [-20, -6, 12, 23]) {
    add(lampPost(), x, 0, 4.25, -Math.PI / 2);
    add(lampPost(), x + 3, 0, -4.25, Math.PI / 2);
    pillar(x, 4.25, 0.14);
    pillar(x + 3, -4.25, 0.14);
  }
  // 横跨街道的几串灯笼
  for (const x of [-15, 5.5, 20]) {
    add(beam([x, 5.3, -FRONT + 0.1], [x, 5.3, FRONT - 0.1], 0.03, M.dark));
    for (let i = 0; i < 5; i++) add(lantern(0.85), x, 4.85, -3 + i * 1.5);
  }
  // 柱廊外沿的盆栽
  for (const [x, z] of [[-9.4, -4.3], [18.4, -4.3], [-16.4, 4.3], [5.4, 4.3], [15.4, 4.3]]) {
    add(bananaPlant(0.9), x, 0, z);
    pillar(x, z, 0.35);
  }

  // ---- 西端:"太平街"牌楼 ----
  const pf = new THREE.Group();
  for (const z of [-4.3, 4.3]) {
    pf.add(at(box(0.7, 5.4, 0.7, M.redPaint), 0, 2.7, z));
    pf.add(at(box(0.95, 0.7, 0.95, M.stone), 0, 0.35, z));
  }
  pf.add(at(box(0.6, 0.6, 9.6, M.redPaint), 0, 4.5, 0));
  pf.add(at(box(0.5, 0.3, 9.9, M.darkWood), 0, 5.2, 0));
  pf.add(at(ry(gableRoof(10.4, 1.4, 0.55, M.roofGreen, { overhang: 0.3 }), Math.PI / 2), 0, 5.35, 0));
  const pfSign = { text: T('太平街', 'TAIPING STREET'), bg: '#2a1a12', fg: '#f2d68a', border: '#c99a45', rtl: true };
  pf.add(at(ry(plaque(3.0, 0.62, pfSign), Math.PI / 2), 0.32, 4.5, 0));
  pf.add(at(ry(plaque(3.0, 0.62, pfSign), -Math.PI / 2), -0.32, 4.5, 0));
  add(pf, -27.8, 0, 0);
  solid(-28.2, -27.4, -4.7, -3.9);
  solid(-28.2, -27.4, 3.9, 4.7);
  // 牌楼外的街景
  for (const [x, z, c, h] of [[-35, -10, '#dcbf86', 8], [-35, 10, '#c9d6b4', 7], [-45, -10, '#e6b9ad', 9], [-45, 10, '#ece6d8', 8]]) add(box(9.6, h, 10, lam(c)), x, h / 2, z);
  for (const z of [-3.4, 3.4]) add(box(0.3, 1.0, 0.3, M.stone), -28.9, 0.5, z);
  add(simpleTree(6), -31, 0, -4.5);
  add(simpleTree(5.5, '#77a044'), -32, 0, 4.4);

  // ---- 东端:小广场和喷水池 ----
  add(cyl(2.0, 2.1, 0.5, 20, M.stone), 31, 0.25, 0);
  add(cyl(1.75, 1.75, 0.06, 20, lam('#5f9fb0', { emissive: '#3f7f90', emissiveIntensity: 0.25 })), 31, 0.48, 0);
  add(cyl(0.22, 0.34, 1.2, 10, M.stone), 31, 0.9, 0);
  add(cyl(0.8, 0.3, 0.2, 14, M.stone), 31, 1.55, 0);
  add(cyl(0.7, 0.7, 0.04, 14, lam('#5f9fb0', { emissive: '#3f7f90', emissiveIntensity: 0.25 })), 31, 1.64, 0);
  add(blob(0.18, lam('#dff1f5', { emissive: '#bfe1ea', emissiveIntensity: 0.5 }), 1), 31, 1.85, 0);
  pillar(31, 0, 2.2);
  add(ry(balustrade(16), -Math.PI / 2), 35.4, 0, -8);
  add(balustrade(8.4), 27, 0, -8.2);
  add(balustrade(8.4), 27, 0, 8.2);
  solid(27, 35.6, -8.5, -8.0);
  solid(27, 35.6, 8.0, 8.5);
  for (const z of [-6.2, 6.2]) {
    if (!put('painted_wooden_bench', { w: 1.8 }, 33, 0, z, z > 0 ? Math.PI : 0)) add(bench(1.8, M.wood), 33, 0, z);
    solid(32.1, 33.9, z - 0.25, z + 0.25);
    add(lampPost(), 28.4, 0, z, z > 0 ? -Math.PI / 2 : Math.PI / 2);
    pillar(28.4, z, 0.14);
  }
  // 广场外的树、远处的山崖和瀑布
  [[38, -10, 7], [39, 9, 6.5], [44, -2, 8], [30, -13, 6], [31, 13, 6.5], [46, 14, 7]].forEach(([x, z, h], i) => add(simpleTree(h, i % 2 ? '#77a044' : '#5f8f3a'), x, 0, z));
  // 山崖:几块棱角分明的大石头堆在一起,顶上长着树;瀑布从正面挂下来,落进崖脚的水潭
  const rocks = ['#8d8a94', '#7f7c88', '#9a96a0'].map((c) => lam(c, { flatShading: true }));
  [[100, -4, 15, 1.5], [94, 10, 11, 1.25], [106, -20, 13, 1.7], [92, -16, 9, 1.3], [110, 14, 14, 1.2], [88, 22, 7, 1.1]].forEach(([x, z, r, sy], i) => {
    const real = prop(i % 2 ? 'rock_face_02' : 'rock_face_01', { h: r * sy, ry: i * 1.3 + 2.6 });
    if (real) {
      real.traverse((o) => o.isMesh && (o.castShadow = false));
      add(real, x, -1, z);
      return;
    }
    const m = blob(r, rocks[i % 3]);
    m.scale.y = sy;
    m.rotation.y = i * 1.3;
    add(m, x, r * sy * 0.45, z);
    const top = blob(r * 0.55, lam('#6f8f4a', { flatShading: true }));
    top.scale.y = 0.4;
    add(top, x + 1, r * sy * 1.42, z);
  });
  const water = new THREE.MeshBasicMaterial({ color: '#d5e6ec', transparent: true, opacity: 0.82 });
  for (const [z, w, h] of [[-3.5, 2.2, 17], [-6.0, 0.7, 13], [-1.6, 0.6, 10]]) {
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), water);
    fall.layers.set(1);
    add(fall, 87.5, h / 2, z, -Math.PI / 2);
  }
  add(cyl(6, 6, 0.1, 18, lam('#6fa9b8', { roughness: 0.1 })), 83, 0.05, -4).castShadow = false;
  for (const [x, z, r] of [[86.3, -3, 1.6], [85.8, -5.5, 1.2], [86.3, -1.4, 1.0]]) add(blob(r, lam('#f2f8fa', { transparent: true, opacity: 0.5 }), 2), x, 0.8, z).castShadow = false;

}
