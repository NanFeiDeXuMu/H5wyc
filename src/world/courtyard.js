// 场景一:七十二家大院。坐标:x 向东,z 向南,单位米。
// 布局(参照"大院总览图"和各家的参考图):
//   北  包租公包租婆的两层青砖洋楼,坐在 0.9 米高的露台上,有台阶;一楼客厅可以走进去
//   西北 瑞记洗衣铺(兰姨、瑞叔)      西  "出入平安"月洞拱门,穿过去是骑楼街
//   东北 鸡公福的茅草吊脚屋            东南 戏台
//   中  榕树头、四方饭桌、茅草车棚      南  灶台、水井、柴房
//   东  小巷:惠民诊所(金医生)在北侧,巷子尽头是西洋蔡的家(可以走进去)
import * as THREE from 'three';
import {
  box, cyl, blob, plane, at, lam, lamTex, rng, setRepeat, photo,
  texBrick, texRoof, texWood, texThatch, texStone, texPlaster,
  gableRoof, moonGateWall, bananaPlant, banyan, simpleTree, rooster, plaque,
} from './kit.js';
import {
  group, FACE, wallHoles, archTrim, prism, hipRoof, beam, lathe,
  manchuMat, latticeMat, roundColumn, balustrade, wallCap, lantern, vase, jar,
  tableSq, stool, chair, bench, crate, sack, basket, handcart, smoke, lampPost,
  texFishScale, texDrawers, texCurtain, texRug, texClock, texRedSquare, texPanel, texStripes,
} from './parts.js';

import { prop } from '../assets.js';
import { hanging, LAUNDRY, planter, well } from './detail.js';

const TY = 0.9; // 露台(和洋楼室内地面)的高度

export function buildCourtyard(ctx) {
  const { solid, pillar, add, tag, ground, anim, proxy } = ctx;
  ctx.zone(-15.2, 36, -21.4, 12.2); // 大院、小巷
  ctx.zone(-20, -14.6, -6, 13.7); // 拱门外通往骑楼街的夹道

  // ---- 材质 ----
  const stoneTex = texStone();
  const M = {
    // 照片贴图(Poly Haven);括号里的函数是素材缺失时的退路——程序画的贴图
    brick: photo('whitewashed_brick', () => lamTex(texBrick()), { color: '#aeb6ba' }), // 青砖
    brickWarm: photo('brick_wall_02', () => lamTex(texBrick([168, 160, 148], '#c9c2b2'))),
    brickRed: photo('brick_4', () => lamTex(texBrick([150, 96, 72], '#c0a890'))),
    roofBrown: photo('clay_roof_tiles_02', () => lamTex(texRoof())),
    roofGrey: photo('grey_roof_tiles_02', () => lamTex(texRoof([98, 94, 90]))),
    roofGreen: photo('grey_roof_tiles_02', () => lamTex(texRoof([78, 140, 96])), { color: '#6fb08a', rough: 0.5 }), // 绿琉璃瓦
    wood: photo('weathered_brown_planks', () => lamTex(texWood())),
    woodDark: photo('dark_wooden_planks', () => lamTex(texWood([84, 54, 34]))),
    woodFloor: photo('wood_planks', () => lamTex(texWood([156, 98, 52]))),
    panel: photo('wood_planks', () => lamTex(texPanel()), { color: '#eab676' }),
    thatch: photo('reed_roof_03', () => lamTex(texThatch())),
    plaster: photo('white_plaster_02', () => lamTex(texPlaster())),
    cream: photo('plastered_wall', () => lamTex(texPlaster([236, 222, 190])), { color: '#f2e2c4' }),
    cement: photo('white_plaster_02', () => lamTex(texPlaster([166, 164, 158])), { color: '#bdbab2' }),
    paving: photo('mixed_stone_tiles', () => lamTex(stoneTex), { repeat: [15, 6] }), // 麻石
    stone: lam('#a9a59c'),
    trim: lam('#ddd6c6'),
    white: lam('#efe9dc'),
    dark: lam('#1c120c'),
    darkWood: lam('#3f2414'),
    redWood: lam('#7a2c20'),
    shutter: lam('#8a3a26'),
    redPaint: lam('#a8452e'),
    soil: lam('#6b4a35'),
    gold: lam('#d9a93a'),
    gable: lam('#b9b4a8', { side: THREE.DoubleSide }),
    gableWood: lam('#7a5234', { side: THREE.DoubleSide }),
    fishScale: lamTex(texFishScale()),
    curtain: lamTex(texCurtain(), { side: THREE.DoubleSide }),
  };
  const manchu = manchuMat();
  const cloth = (c) => lam(c, { side: THREE.DoubleSide });
  // 摆一个现成模型(来自 Poly Haven);素材缺失时返回 null,调用处会退回程序搭的版本
  const put = (name, opts, x, y, z, ry = 0) => {
    const m = prop(name, { ...opts, ry });
    if (m) add(m, x, y, z);
    return m;
  };

  // ---- 地面 ----
  setRepeat(stoneTex, 15, 6);
  const paving = ground(plane(60, 24.2, M.paving));
  paving.rotation.x = -Math.PI / 2;
  add(paving, 8.5, 0, 1.6);
  // 院子中央的圆形石雕地漏
  const disc = cyl(0.9, 0.9, 0.02, 24, lam('#8f887a'));
  disc.castShadow = false;
  add(disc, 4.2, 0.012, -3.2);
  add(cyl(0.6, 0.6, 0.03, 20, lam('#b5ad9c')), 4.2, 0.015, -3.2).castShadow = false;

  // 带瓦顶压檐的围墙:沿 x 或沿 z 的一段
  const wallRun = (x1, z1, x2, z2, h = 3) => {
    const alongX = z1 === z2;
    const len = alongX ? x2 - x1 : z2 - z1;
    const g = group(
      at(box(len, h, 0.4, M.plaster, 2), 0, h / 2, 0),
      at(box(len, 0.5, 0.46, M.stone), 0, 0.25, 0),
      at(wallCap(len, 0.8, M.roofGrey), 0, h, 0)
    );
    add(g, (x1 + x2) / 2, 0, (z1 + z2) / 2, alongX ? 0 : Math.PI / 2);
  };

  // ======================================================================
  // 北:包租公包租婆的家
  // ======================================================================
  const MX = 4, MZ = -17, MW = 16, MD = 8, WH = 8.2, CEIL = TY + 3.6;
  const FZ = MZ + MD / 2, BZ = MZ - MD / 2, WX = MX - MW / 2, EX = MX + MW / 2;

  // 露台和台阶
  add(box(MW, TY, 3.5, M.brick, 1.4), MX, TY / 2, -11.25);
  stoneTex.needsUpdate = true;
  const terraceTex = texStone();
  setRepeat(terraceTex, 4, 1);
  add(ground(box(MW + 0.2, 0.08, 4.0, photo('mixed_stone_tiles', () => lamTex(terraceTex), { repeat: [4, 1] }))), MX, TY - 0.04, -11.45);
  const steps = ground(new THREE.Group());
  for (let i = 0; i < 6; i++) steps.add(at(box(3.2, (i + 1) * 0.15, 0.3, M.stone), 4, ((i + 1) * 0.15) / 2, -7.85 - i * 0.3));
  add(steps);
  for (const x of [2.05, 5.6]) {
    // 台阶两侧的斜垂带
    const cheek = prism([[0, 0], [1.85, 0], [1.85, TY + 0.35], [0, 0.4]], 0.35, M.stone);
    add(cheek, x, 0, -7.65, Math.PI / 2);
    add(jar(0.9, '#5d3d2a'), x + 0.17, 0, -7.2);
    const plant = prop('potted_plant_01', { part: 3, h: 0.9 }) || blob(0.3, lam('#5c8f3e', { flatShading: true }));
    add(plant, x + 0.17, plant.isMesh ? 0.95 : 0.62, -7.2);
    pillar(x + 0.17, -7.2, 0.3);
  }
  solid(2.05, 2.4, -9.5, -7.7);
  solid(5.6, 5.95, -9.5, -7.7);
  add(balustrade(6.1), -4, TY, -9.62);
  add(balustrade(6.1), 5.9, TY, -9.62);
  solid(-4.3, 2.4, -9.78, -9.5);
  solid(5.6, 12.4, -9.78, -9.5);
  solid(-4.3, -4, -13, -9.5);
  solid(12, 12.4, -13, -9.5);
  wallRun(12.2, -13, 12.2, -9.5, TY + 2.2);
  for (const x of [-3.2, 11.2]) {
    add(bananaPlant(1.1), x, TY, -10.3);
    pillar(x, -10.3, 0.4);
  }

  // 正立面:中间拱门,两侧各两扇拱窗;楼上五扇拱窗
  const door = { x: 0, w: 1.9, h: TY + 3.1, arch: true };
  const gWins = [-6.4, -3.2, 3.2, 6.4].map((x) => ({ x, w: 1.3, y: TY + 1.0, h: 2.3, arch: true }));
  const uWins = [-6.4, -3.2, 0, 3.2, 6.4].map((x) => ({ x, w: 1.2, y: TY + 4.6, h: 1.9, arch: true }));
  add(wallHoles(MW, WH, 0.4, [door, ...gWins, ...uWins], M.brick), MX, 0, FZ);
  for (const o of [...gWins, ...uWins]) {
    const g = group(
      plane(o.w, o.h, manchu),
      at(archTrim(o.w, 0.14, 0.12, M.trim), 0, o.h / 2 - o.w / 2, 0.2),
      at(box(o.w + 0.4, 0.1, 0.32, M.trim), 0, -o.h / 2 - 0.05, 0.24)
    );
    if (o.y > 4) {
      for (const sx of [-1, 1]) {
        const sh = box(o.w * 0.48, o.h - o.w / 2, 0.05, M.shutter);
        sh.position.set(sx * (o.w / 2 + o.w * 0.22), -o.w / 4, 0.32);
        sh.rotation.y = sx * -0.6;
        g.add(sh);
      }
    }
    if (o.x === -3.2 && o.y < 4) tag(g, 'window'); // 包租公要你擦的那扇满洲窗
    add(g, MX + o.x, o.y + o.h / 2, FZ);
  }
  add(archTrim(door.w, 0.2, 0.14, M.trim), MX, door.h - door.w / 2, FZ + 0.2);
  for (const sx of [-1, 1]) {
    // 向内敞开的门扇、门口的灯笼
    add(box(0.92, 2.9, 0.06, M.woodDark, 1), MX + sx * 1.0, TY + 1.45, FZ - 0.62, sx * 1.35);
    add(beam([MX + sx * 1.55, TY + 3.5, FZ + 0.2], [MX + sx * 1.55, TY + 3.5, FZ + 0.75], 0.05, M.darkWood));
    add(lantern(1.1), MX + sx * 1.55, TY + 3.0, FZ + 0.7);
  }
  for (const x of [-7.8, -4.8, -1.6, 1.6, 4.8, 7.8]) add(box(0.4, WH, 0.1, M.brickWarm, 1.4), MX + x, WH / 2, FZ + 0.24);
  add(box(MW + 0.14, 0.2, 0.22, M.trim), MX, TY + 4.0, FZ + 0.25);
  add(box(MW + 0.5, 0.3, 0.6, M.trim), MX, WH - 0.15, FZ + 0.2);
  for (let i = 0; i < 26; i++) add(box(0.22, 0.16, 0.12, M.trim), WX + 0.5 + i * 0.6, WH - 0.4, FZ + 0.42);
  // 门廊:两根罗马柱托着二楼的小阳台
  for (const sx of [-1, 1]) {
    add(roundColumn(0.2, 3.85, M.white), MX + sx * 1.7, TY, FZ + 1.55);
    pillar(MX + sx * 1.7, FZ + 1.55, 0.3);
  }
  add(box(4.4, 0.22, 2.0, M.trim), MX, TY + 3.96, FZ + 1.0);
  add(box(4.6, 0.1, 2.2, M.trim), MX, TY + 4.1, FZ + 1.0);
  add(balustrade(4.0, M.trim), MX - 2.0, TY + 4.15, FZ + 1.92);
  for (const sx of [-1, 1]) add(balustrade(1.6, M.trim), MX + sx * 2.08, TY + 4.15, FZ + 1.9, Math.PI / 2);
  // 转角的隅石、屋顶的烟囱、檐下的落水管
  for (const cx of [WX + 0.12, EX - 0.12]) {
    for (let i = 0; i < 15; i++) add(box(i % 2 ? 0.62 : 0.42, 0.34, 0.14, M.trim), cx + (cx < MX ? 1 : -1) * (i % 2 ? 0.19 : 0.09), TY + 0.35 + i * 0.5, FZ + 0.27);
    add(cyl(0.06, 0.06, WH - TY - 0.4, 6, lam('#6f6a62')), cx + (cx < MX ? 0.75 : -0.75), (WH + TY) / 2 - 0.2, FZ + 0.3);
  }
  for (const sx of [-1, 1]) {
    add(box(0.8, 1.9, 0.8, M.brickWarm, 1.4), MX + sx * 4.2, WH + 1.9, MZ - 0.8);
    add(box(1.0, 0.14, 1.0, M.trim), MX + sx * 4.2, WH + 2.9, MZ - 0.8);
    add(box(0.5, 0.3, 0.5, lam('#3a3432')), MX + sx * 4.2, WH + 3.1, MZ - 0.8);
  }
  // 晾在楼前的布
  for (const [x0, cols] of [[-3.2, ['#d98a3a', '#4f8a5b', '#e3d9c0']], [5.0, ['#3f68b0', '#c8372d']]]) {
    add(beam([MX + x0 - 0.4, TY + 3.75, FZ + 0.5], [MX + x0 + cols.length * 0.85, TY + 3.75, FZ + 0.5], 0.05, M.darkWood));
    cols.forEach((c, i) => add(hanging(0.74, 1.3, c, ['stripe', 'print', 'check'][i % 3]), MX + x0 + i * 0.85, TY + 3.08, FZ + 0.5));
  }
  // 爬墙的藤
  const vine = lam('#5c8f3e', { flatShading: true });
  (prop('fern_02') ? [] : [[11.4, 2.2], [11.7, 3.4], [11.2, 4.5], [11.6, 5.8], [-3.5, 2.4], [-3.7, 3.6], [-3.3, 4.9]]).forEach(([x, y], i) => {
    const v = blob(0.42 + (i % 3) * 0.08, vine);
    v.scale.z = 0.35;
    add(v, x, y, FZ + 0.26);
  });

  // 另外三面墙:西墙上是那扇三联满洲窗
  const westWin = { x: 0, w: 3.3, y: TY + 1.0, h: 2.3 };
  const eastWin = { x: 0, w: 1.4, y: TY + 1.0, h: 2.3, arch: true };
  add(wallHoles(MD, WH, 0.4, [westWin], M.brick), WX + 0.2, 0, MZ, Math.PI / 2);
  add(wallHoles(MD, WH, 0.4, [eastWin], M.brick), EX - 0.2, 0, MZ, Math.PI / 2);
  add(box(MW, WH, 0.4, M.brick, 1.4), MX, WH / 2, BZ + 0.2);
  const tripleTex = manchu.map.clone();
  tripleTex.wrapS = THREE.RepeatWrapping;
  tripleTex.repeat.set(3, 1);
  tripleTex.needsUpdate = true;
  const triple = new THREE.MeshLambertMaterial({
    map: tripleTex, emissive: 0xffffff, emissiveMap: tripleTex, emissiveIntensity: 0.55, side: THREE.DoubleSide,
  });
  add(plane(westWin.w, westWin.h, triple), WX + 0.2, westWin.y + westWin.h / 2, MZ, Math.PI / 2);
  add(plane(eastWin.w, eastWin.h, manchu), EX - 0.2, eastWin.y + eastWin.h / 2, MZ, Math.PI / 2);
  add(hipRoof(MW, MD, 2.6, M.roofBrown, { overhang: 0.8 }), MX, WH, MZ);
  solid(WX - 0.3, MX - 0.9, FZ - 0.25, FZ + 0.25);
  solid(MX + 0.9, EX + 0.3, FZ - 0.25, FZ + 0.25);
  solid(WX - 0.3, WX + 0.45, BZ, FZ);
  solid(EX - 0.45, EX + 0.3, BZ, FZ);
  solid(WX, EX, BZ - 0.2, BZ + 0.45);

  // ---- 一楼客厅(参照"包租公包租婆的家·内部")----
  add(box(MW, TY - 0.12, MD, M.stone), MX, (TY - 0.12) / 2, MZ);
  const floorTex = texWood([156, 98, 52]);
  setRepeat(floorTex, 4, 2);
  add(ground(box(MW - 0.8, 0.12, MD - 0.8, photo('wood_planks', () => lamTex(floorTex), { repeat: [7, 3.2], rough: 0.55 }))), MX, TY - 0.06, MZ);
  add(box(MW - 0.8, 0.2, MD - 0.8, M.darkWood), MX, CEIL + 0.1, MZ);
  for (let x = WX + 1.5; x < EX - 1; x += 2.2) add(box(0.18, 0.22, MD - 0.8, M.woodDark, 1), x, CEIL - 0.11, MZ);
  // 四壁的木板墙
  add(wallHoles(MW - 0.8, CEIL, 0.06, [door, ...gWins], M.panel, 1.6), MX, 0, FZ - 0.24);
  add(wallHoles(MD - 0.8, CEIL, 0.06, [westWin], M.panel, 1.6), WX + 0.44, 0, MZ, Math.PI / 2);
  add(wallHoles(MD - 0.8, CEIL, 0.06, [eastWin], M.panel, 1.6), EX - 0.44, 0, MZ, Math.PI / 2);
  add(box(MW - 0.8, CEIL, 0.06, M.panel, 1.6), MX, CEIL / 2, BZ + 0.44);
  // 西窗的窗框和洒在地上的彩色光斑
  add(box(0.14, 0.14, westWin.w + 0.3, M.darkWood), WX + 0.5, westWin.y - 0.07, MZ);
  add(box(0.14, 0.14, westWin.w + 0.3, M.darkWood), WX + 0.5, westWin.y + westWin.h + 0.07, MZ);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 3.0),
    new THREE.MeshBasicMaterial({ map: tripleTex, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.layers.set(1);
  add(glow, WX + 2.4, TY + 0.012, MZ);
  // 红地毯、八仙桌、四把椅子
  const rug = plane(4.2, 3.2, lamTex(texRug()));
  rug.rotation.x = -Math.PI / 2;
  add(rug, 2.4, TY + 0.008, -16.6);
  add(tableSq(1.3, 0.82), 2.4, TY, -16.6);
  [[0, -1.05, 0], [0, 1.05, Math.PI], [-1.05, 0, Math.PI / 2], [1.05, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) =>
    add(chair(), 2.4 + dx, TY, -16.6 + dz, ry)
  );
  if (!put('tea_set_01', { w: 0.85 }, 2.4, TY + 0.82, -16.6, 0.3)) add(cyl(0.16, 0.12, 0.16, 10, lam('#e9eef0')), 2.4, TY + 0.9, -16.6);
  solid(1.2, 3.6, -17.8, -15.4);
  // 北墙:雕花屏风、两侧花几上的瓷瓶、挂钟
  if (put('chinese_screen_panels', { h: 2.5 }, 1.0, TY, -19.95)) put('chinese_screen_panels', { h: 2.5 }, 3.0, TY, -19.95);
  else for (let i = 0; i < 4; i++) add(box(0.86, 2.7, 0.06, latticeMat(false)), 0.7 + i * 0.84, TY + 1.4, -20.0 + (i % 2) * 0.16, i % 2 ? 0.2 : -0.2);
  solid(0.2, 3.7, -20.4, -19.7);
  for (const x of [-0.6, 4.6]) {
    add(tableSq(0.5, 1.0, M.redWood), x, TY, -20.0);
    add(vase(0.9), x, TY + 1.0, -20.0);
    pillar(x, -20.0, 0.32);
  }
  const clock = plane(0.7, 0.7, new THREE.MeshLambertMaterial({ map: texClock(), transparent: true }));
  add(clock, 6.2, TY + 2.6, BZ + 0.48);
  add(box(0.12, 0.7, 0.06, M.darkWood), 6.2, TY + 1.95, BZ + 0.48);
  // 西窗下的罗汉床和小炕几
  const sofa = put('chinese_sofa', { w: 2.7 }, -2.85, TY, MZ, Math.PI / 2);
  if (!sofa) add(box(1.3, 0.45, 2.8, M.redWood), -2.75, TY + 0.225, MZ);
  if (!sofa) add(box(0.1, 0.5, 2.8, M.redWood), -3.35, TY + 0.7, MZ);
  if (!sofa) add(tableSq(0.6, 0.3, M.redWood), -2.7, TY + 0.45, MZ);
  put('fancy_picture_frame_01', { w: 1.3 }, -1.9, TY + 1.9, BZ + 0.5);
  // 北墙挂钟下面的柜子
  if (put('chinese_commode', { w: 1.7 }, 6.2, TY, BZ + 0.95)) {
    solid(5.3, 7.1, BZ + 0.4, BZ + 1.45);
    put('wooden_candlestick', { h: 0.32 }, 5.7, TY + 0.76, BZ + 0.95);
  }
  solid(-3.6, -2.0, MZ - 1.5, MZ + 1.5);
  // 东侧:白色罗马柱门洞,里面是偏厅
  const PX = 8.0;
  add(box(0.36, 0.6, MD - 0.8, M.white), PX, CEIL - 0.3, MZ);
  for (const z of [MZ - 1.3, MZ + 1.3]) {
    add(roundColumn(0.2, CEIL - TY - 0.6, M.white), PX, TY, z);
    pillar(PX, z, 0.26);
  }
  for (const s of [-1, 1]) {
    add(box(0.08, CEIL - TY - 0.6, 2.1, latticeMat(false)), PX, TY + (CEIL - TY - 0.6) / 2, MZ + s * 2.55);
  }
  solid(PX - 0.15, PX + 0.15, BZ, MZ - 1.5);
  solid(PX - 0.15, PX + 0.15, MZ + 1.5, FZ);
  const cabinet = put('chinese_cabinet', { h: 2.3 }, 10.85, TY, -19.98);
  if (!cabinet) add(box(1.1, 1.9, 0.5, M.redWood), 10.9, TY + 0.95, -19.9);
  if (!cabinet) add(lathe([[0.14, 0], [0.2, 0.12], [0.1, 0.28], [0.06, 0.4]], M.gold, 10), 10.9, TY + 1.9, -19.9);
  solid(10.3, 11.6, -20.4, -19.6);
  const round = put('round_wooden_table_02', { w: 1.25, d: 1.25, h: 0.78 }, 10.0, TY, -15.2);
  if (round) {
    put('wooden_bowl_01', { w: 0.36 }, 10.0, TY + 0.78, -15.2);
    put('food_pears_asian_01', { w: 0.24 }, 10.0, TY + 0.81, -15.2);
  } else add(cyl(0.6, 0.6, 0.07, 16, M.redWood), 10.0, TY + 0.78, -15.2);
  if (!round) add(cyl(0.12, 0.3, 0.78, 10, M.redWood), 10.0, TY + 0.39, -15.2);
  for (const a of [0.6, 2.7, 4.6]) add(stool(), 10.0 + Math.cos(a) * 0.95, TY, -15.2 + Math.sin(a) * 0.95);
  pillar(10.0, -15.2, 0.9);
  // 吊灯(暖黄的点光源)
  for (const [x, z, power] of [[2.4, -16.6, 26], [9.8, -17, 14]]) {
    add(cyl(0.01, 0.01, 0.5, 4, M.dark), x, CEIL - 0.25, z);
    if (!put('chinese_chandelier', { h: 0.85 }, x, CEIL - 1.33, z)) add(lantern(1.3), x, CEIL - 0.75, z); // 宫灯
    const lamp = new THREE.PointLight('#ffcf8a', power, 14, 1.6);
    add(lamp, x, CEIL - 0.9, z);
  }

  // ======================================================================
  // 西北:瑞记洗衣铺(兰姨、瑞叔的家),门朝南
  // ======================================================================
  const RX = -9.65, RW = 10.7, RFZ = -9.5; // 中心 x、面宽、正面的 z
  const rDoor = { x: 1.15, w: 1.4, h: 2.6 };
  const rWin = { x: -2.6, w: 2.0, y: 1.1, h: 1.4 };
  const shopG = new THREE.Group();
  proxy('laundry', [RW, 4.2, 0.6], [RX, 2.1, RFZ + 0.1]);
  shopG.add(at(wallHoles(RW, 4.2, 0.3, [rDoor, rWin], M.cement, 2), 0, 0, -0.15));
  shopG.add(at(box(RW, 4.2, 4.7, M.cement, 2), 0, 2.1, -5.15));
  shopG.add(at(box(0.3, 4.2, 2.6, M.cement, 2), -RW / 2 + 0.15, 2.1, -1.5));
  shopG.add(at(box(0.3, 4.2, 2.6, M.cement, 2), RW / 2 - 0.15, 2.1, -1.5));
  shopG.add(at(box(RW, 0.2, 2.6, M.darkWood), 0, 4.1, -1.5));
  shopG.add(at(box(RW, 0.5, 0.36, M.stone), 0, 0.25, -0.12));
  shopG.add(at(plane(rWin.w, rWin.h, manchu), rWin.x, rWin.y + rWin.h / 2, -0.15));
  shopG.add(at(box(rWin.w + 0.3, 0.1, 0.4, M.trim), rWin.x, rWin.y - 0.05, 0));
  shopG.add(at(gableRoof(RW + 0.3, 7.5, 1.5, M.roofGrey, { gableMat: M.gable }), 0, 4.2, -3.75));
  shopG.add(at(plaque(2.5, 0.95, {
    text: { zh: '瑞记\n洋唐洗熨', en: "RUI'S\nTAILOR & LAUNDRY", yue: '瑞记\n洋唐洗熨' },
    bg: '#efe8d8', fg: '#8a2a1e', border: '#3a2416',
  }), rDoor.x, 3.3, 0.02));
  // 对联是常见的吉祥联,文案定了可以直接换
  const couplet = (text) => plaque(0.34, 2.0, { text, bg: '#b3261e', fg: '#f6d98a', border: null, vertical: true });
  shopG.add(at(couplet({ zh: '生意兴隆通四海', en: '', yue: '生意兴隆通四海' }), rDoor.x + 1.05, 1.55, 0.02));
  shopG.add(at(couplet({ zh: '财源茂盛达三江', en: '', yue: '财源茂盛达三江' }), rDoor.x - 1.05, 1.55, 0.02));
  shopG.add(at(box(1.8, 0.12, 0.6, M.stone), rDoor.x, 0.06, 0.3));
  // 门里:挂着的旗袍、熨衣台
  shopG.add(beam([rDoor.x - 1.6, 2.2, -1.4], [rDoor.x + 1.6, 2.2, -1.4], 0.05, M.darkWood));
  ['#c8372d', '#2f5fa0', '#3f7a66', '#e3c06a', '#7a3a6a'].forEach((c, i) => {
    shopG.add(at(hanging(0.62, 1.32, c, 'qipao'), rDoor.x - 1.2 + i * 0.6, 1.52, -1.4)); // 挂着的旗袍
  });
  shopG.add(at(box(1.4, 0.8, 0.6, M.wood, 1), rDoor.x - 0.2, 0.4, -2.2));
  add(shopG, RX, 0, RFZ);
  solid(-15, -4.3, -17, RFZ);
  // 门外:长凳和大茶壶、洗衣盆和搓衣板、晾衣竿
  add(bench(1.5), -5.5, 0, -8.95);
  add(blob(0.2, lam('#4a3b30'), 2), -5.5, 0.67, -8.95);
  solid(-6.3, -4.7, -9.2, -8.7);
  for (const [x, z] of [[-12.4, -8.6], [-13.4, -8.3]]) {
    const tub = put('wooden_bucket_02', { w: 0.95 }, x, 0, z);
    if (!tub) add(cyl(0.46, 0.4, 0.34, 14, M.wood), x, 0.17, z);
    add(cyl(0.4, 0.4, 0.02, 14, lam('#7fa3ad', { roughness: 0.15 })), x, tub ? 0.36 : 0.3, z);
    pillar(x, z, 0.48);
  }
  add(box(0.34, 0.6, 0.04, M.woodDark, 0.5), -12.2, 0.42, -8.52).rotation.x = -0.45;
  for (const x of [-14.2, -10.4]) {
    add(cyl(0.05, 0.05, 2.7, 6, M.darkWood), x, 1.35, -7.3);
    add(beam([x - 0.3, 2.6, -7.3], [x + 0.3, 2.6, -7.3], 0.05, M.darkWood));
  }
  add(beam([-14.4, 2.62, -7.3], [-10.2, 2.62, -7.3], 0.04, lam('#c9a55c')));
  const laundryLine = new THREE.Group();
  laundryLine.userData.keep = true;
  [['#c8372d', 1.25], ['#e3d9c0', 0.9], ['#2f5fa0', 1.3], ['#4f8a5b', 1.0], ['#e3c06a', 1.2]].forEach(([c, h], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(-13.9 + i * 0.78, 2.6, -7.3);
    pivot.add(at(hanging(0.76, h, c, ['qipao', 'shirt', 'print', 'pants', 'shirt'][i]), 0, -h / 2, 0));
    pivot.userData.phase = i * 1.3;
    laundryLine.add(pivot);
  });
  laundryLine.update = (t) => laundryLine.children.forEach((p) => (p.rotation.x = Math.sin(t * 1.3 + p.userData.phase) * 0.07));
  anim(add(laundryLine));
  solid(-14.35, -10.25, -7.45, -7.15);

  // ======================================================================
  // 西:围墙和"出入平安"月洞拱门,穿过去是骑楼街
  // ======================================================================
  const GZ = -3;
  const gate = tag(new THREE.Group(), 'gate');
  const gateMat = photo('white_plaster_02', () => {
    const m = lamTex(texPlaster());
    m.map.repeat.set(0.5, 0.5);
    return m;
  }, { repeat: [0.5, 0.5] });
  gate.add(rotYOf(moonGateWall(6.9, 4.6, 0.45, 1.9, 1.6, gateMat), Math.PI / 2));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.14, 6, 40), M.stone);
  ring.rotation.y = Math.PI / 2;
  ring.position.y = 1.6;
  ring.castShadow = true;
  gate.add(ring);
  const cap = gableRoof(7.2, 1.0, 0.42, M.roofGreen, { overhang: 0.2, thick: 0.1, tile: 0.8 });
  cap.rotation.y = Math.PI / 2;
  cap.position.y = 4.6;
  gate.add(cap);
  const gateSign = plaque(1.9, 0.52, {
    text: { zh: '出入平安', en: 'SAFE TRAVELS', yue: '出入平安' },
    bg: '#e9e2d2', fg: '#3a2416', border: '#8a8378', rtl: true,
  });
  gateSign.rotation.y = Math.PI / 2;
  gateSign.position.set(0.24, 3.98, 0);
  gate.add(gateSign);
  add(gate, -15, 0, GZ);
  wallRun(-15, -9.5, -15, -6.45);
  wallRun(-15, 0.45, -15, 6.8);
  solid(-15.4, -14.7, -9.5, -4.0);
  solid(-15.4, -14.7, -2.0, 12);
  for (const z of [-6.2, 0.2]) {
    add(bananaPlant(1.1), -13.9, 0, z);
    pillar(-13.9, z, 0.4);
  }
  // 拱门外的夹道:出门左转,贴着院墙一直往南走,就是骑楼街的巷口
  wallRun(-20.2, -6.2, -20.2, 13.6, 3.4);
  wallRun(-20.2, -6.2, -15.2, -6.2, 3.4);
  wallRun(-15, 11.9, -15, 13.7);
  solid(-20.6, -20, -6.5, 13.7);
  solid(-20.6, -14.7, -6.6, -6.0);
  solid(-15.4, -14.7, 12, 13.8);
  // 正对拱门的墙上有块指路牌
  add(plaque(1.8, 0.5, { text: { zh: '← 骑楼街', en: '← ARCADE STREET', yue: '← 骑楼街' }, bg: '#8a2a1e' }), -19.97, 2.15, -3, Math.PI / 2);
  add(lampPost(), -19.7, 0, -0.6);
  pillar(-19.7, -0.6, 0.14);
  add(bananaPlant(1.2), -19.3, 0, -5.3);
  pillar(-19.3, -5.3, 0.4);
  add(jar(1.0), -19.4, 0, 3.4);
  add(jar(0.75, '#5d3d2a'), -19.45, 0, 4.2);
  pillar(-19.4, 3.8, 0.6);
  add(bench(1.6), -19.55, 0, 8.4, Math.PI / 2);
  solid(-19.8, -19.3, 7.6, 9.2);
  [[5.6, ['#e3d9c0', '#3f68b0', '#c8372d']], [10.6, ['#4f8a5b', '#e3c06a', '#d7c8a4']]].forEach(([z, cols]) => {
    add(beam([-20, 3.5, z], [-15.2, 3.5, z], 0.04, lam('#c9a55c')));
    cols.forEach((c, i) => {
      const [kind, col] = LAUNDRY[(i + (z > 8 ? 3 : 0)) % LAUNDRY.length];
      add(hanging(0.84, 1.0, col, kind), -18.9 + i * 1.1, 2.98, z);
    });
  });

  // ======================================================================
  // 中:榕树头、石桌、茅草车棚、四方饭桌
  // ======================================================================
  const tree = banyan();
  proxy('banyan', [3.6, 4.6, 3.6], [-7.5, 2.3, -2.6]);
  tree.add(at(lantern(1.0), 2.3, 3.3, 0.9));
  tree.add(at(lantern(1.0), -1.9, 3.5, 1.6));
  // 挂在枝上的画眉笼
  const cage = group(at(cyl(0.2, 0.2, 0.36, 10, lam('#c9a55c', { wireframe: true })), 0, 0, 0), at(cyl(0.22, 0.22, 0.03, 10, lam('#8a6a3a')), 0, -0.18, 0), at(blob(0.06, lam('#6a4a2a'), 1), 0, -0.08, 0));
  tree.add(at(cage, 1.2, 3.0, -1.8));
  add(tree, -7.5, 0.4, -2.6); // 树栽在树台的土里
  add(planter(3.6, 0.5), -7.5, 0, -2.6);
  solid(-9.25, -5.75, -4.35, -0.85);
  add(cyl(0.55, 0.55, 0.1, 12, M.stone), -4.3, 0.7, 0.3);
  add(cyl(0.16, 0.22, 0.66, 8, M.stone), -4.3, 0.33, 0.3);
  for (const a of [0.4, 2.5, 4.4]) add(cyl(0.2, 0.2, 0.42, 8, M.stone), -4.3 + Math.cos(a) * 0.9, 0.21, 0.3 + Math.sin(a) * 0.9);
  pillar(-4.3, 0.3, 1.05);

  // 茅草车棚:手推车、麻袋、箩筐
  const shed = new THREE.Group();
  for (const sx of [-1.6, 1.6]) for (const sz of [-1.1, 1.1]) shed.add(at(cyl(0.08, 0.1, 2.3, 6, M.darkWood), sx, 1.15, sz));
  shed.add(at(gableRoof(3.4, 2.4, 0.9, M.thatch, { overhang: 0.4, thick: 0.26, tile: 1.6, gableMat: M.gableWood }), 0, 2.3, 0));
  shed.add(at(handcart(), -0.3, 0, 0.1));
  shed.add(at(sack(), -0.6, 0.92, 0.1));
  shed.add(at(sack('#b9a276'), 0.0, 0.92, -0.1));
  shed.add(at(basket(0.3, 0.32, '#d9c06a'), 1.25, 0, 0.7));
  shed.add(at(basket(0.26, 0.28, '#7b8c3a'), 1.3, 0, -0.5));
  add(shed, -1.5, 0, -7.6);
  solid(-3.3, 0.35, -8.9, -6.3);

  // 四方饭桌
  const table = new THREE.Group();
  const realTable = prop('WoodenTable_01', { w: 2.2, h: 0.78, d: 1.3 });
  if (realTable) {
    table.add(realTable);
    const tea = prop('tea_set_01', { w: 0.9 });
    if (tea) table.add(at(tea, -0.3, 0.78, 0));
    for (const [x, z, what] of [[0.6, 0.25, 'food_pears_asian_01'], [0.75, -0.3, null]]) {
      const bowl = prop('wooden_bowl_01', { w: 0.34 });
      if (bowl) table.add(at(bowl, x, 0.78, z));
      const fruit = what && prop(what, { w: 0.22 });
      if (fruit) table.add(at(fruit, x, 0.81, z));
    }
  } else table.add(at(box(2.2, 0.1, 1.5, M.wood, 1.2), 0, 0.78, 0));
  if (!realTable) for (const sx of [-0.95, 0.95]) for (const sz of [-0.6, 0.6]) table.add(at(box(0.1, 0.74, 0.1, M.woodDark), sx, 0.37, sz));
  for (const sz of [-1.15, 1.15]) table.add(at(bench(2.0), 0, 0, sz));
  ['#e9dfc8', '#c8372d', '#e8b83a', '#5c8f3e', '#e9dfc8', '#d98a3a'].forEach((c, i) =>
    !realTable && table.add(at(cyl(0.16, 0.11, 0.07, 10, lam(c)), -0.7 + (i % 3) * 0.7, 0.87, i < 3 ? -0.3 : 0.32))
  );
  if (!realTable) table.add(at(blob(0.13, lam('#4a3b30'), 2), 0.9, 0.93, 0.0));
  add(table, 2.6, 0, 2.6);
  solid(1.4, 3.8, 1.2, 4.0);

  // ======================================================================
  // 东北:鸡公福的家(茅草吊脚屋),正面朝南
  // ======================================================================
  const hut = new THREE.Group();
  const DECK = 1.0;
  for (const px of [-2.6, 0, 2.6]) for (const pz of [-2.4, 0.2, 2.5]) hut.add(at(cyl(0.11, 0.13, DECK, 6, M.darkWood), px, DECK / 2, pz));
  hut.add(at(box(5.6, 0.14, 5.3, M.wood, 1.2), 0, DECK + 0.07, 0));
  const hDoor = { x: -1.0, w: 0.95, h: 1.9 };
  const hWin = { x: 0.9, w: 0.9, y: 0.8, h: 0.8 };
  hut.add(at(wallHoles(4.4, 2.3, 0.12, [hDoor, hWin], M.wood, 1.2), 0.5, DECK + 0.14, 0.9));
  hut.add(at(box(4.4, 2.3, 0.12, M.wood, 1.2), 0.5, DECK + 0.14 + 1.15, -2.5));
  hut.add(at(box(0.12, 2.3, 3.4, M.wood, 1.2), -1.7, DECK + 0.14 + 1.15, -0.8));
  hut.add(at(box(0.12, 2.3, 3.4, M.wood, 1.2), 2.7, DECK + 0.14 + 1.15, -0.8));
  hut.add(at(plane(4.2, 2.2, M.dark), 0.5, DECK + 1.25, 0.6));
  hut.add(at(plane(hWin.w, hWin.h, latticeMat(true)), 0.5 + hWin.x, DECK + 0.14 + hWin.y + hWin.h / 2, 0.88));
  // 两层茅草顶
  hut.add(at(gableRoof(5.6, 5.4, 1.9, M.thatch, { overhang: 0.6, thick: 0.34, tile: 1.6, gableMat: M.gableWood }), 0, DECK + 2.44, -0.1));
  hut.add(at(gableRoof(5.2, 3.2, 1.25, M.thatch, { overhang: 0.3, thick: 0.3, tile: 1.6 }), 0, DECK + 3.3, -0.1));
  hut.add(beam([-3.4, DECK + 4.55, -0.1], [3.4, DECK + 4.55, -0.1], 0.1, M.darkWood));
  // 前廊栏杆、上廊的楼梯
  hut.add(at(box(3.9, 0.07, 0.07, M.darkWood), -0.85, DECK + 1.0, 2.55));
  for (let i = 0; i < 6; i++) hut.add(at(box(0.06, 0.9, 0.06, M.darkWood), -2.75 + i * 0.76, DECK + 0.58, 2.55));
  for (let i = 0; i < 4; i++) hut.add(at(box(1.3, 0.06, 0.34, M.wood, 1.2), 1.95, 0.22 + i * 0.25, 3.7 - i * 0.34));
  for (const sx of [1.3, 2.6]) hut.add(beam([sx, 0, 3.95], [sx, DECK + 0.1, 2.6], 0.07, M.darkWood));
  hut.add(beam([2.62, 0.95, 3.95], [2.62, DECK + 1.0, 2.6], 0.05, M.darkWood));
  // 廊上:灯笼、墙上的草帽、晒着的竹匾
  hut.add(at(lantern(1.0), -2.3, DECK + 1.95, 2.3));
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.16, 14), lam('#d9b46a'));
  hat.rotation.x = Math.PI / 2;
  hut.add(at(hat, 2.0, DECK + 1.6, 1.0));
  hut.add(at(cyl(0.45, 0.42, 0.05, 14, lam('#d2b06a')), -2.0, DECK + 0.2, 1.7));
  hut.add(at(cyl(0.38, 0.38, 0.03, 14, lam('#c9862a')), -2.0, DECK + 0.23, 1.7));
  // 屋下:石磨、陶缸、柴堆
  hut.add(at(cyl(0.42, 0.42, 0.2, 12, lam('#8f8a80')), 0.6, 0.5, 1.2));
  hut.add(at(cyl(0.46, 0.5, 0.4, 12, lam('#7d786e')), 0.6, 0.2, 1.2));
  hut.add(at(jar(0.8), -1.7, 0, 1.4));
  hut.add(at(jar(0.65, '#5d3d2a'), -1.0, 0, 1.8));
  for (let i = 0; i < 7; i++) {
    const log = cyl(0.09, 0.09, 0.9, 6, M.woodDark);
    log.rotation.z = Math.PI / 2;
    hut.add(at(log, -1.6, 0.1 + ((i / 4) | 0) * 0.18, -0.4 - (i % 4) * 0.2));
  }
  // 东侧的灰瓦小偏屋,屋顶上晒着竹匾
  hut.add(at(box(1.6, 2.3, 2.4, M.wood, 1.2), 3.6, 1.15, 1.3));
  const lean = box(2.0, 0.12, 2.9, M.roofGrey, 1.0);
  lean.rotation.z = -0.3;
  hut.add(at(lean, 3.65, 2.58, 1.3));
  const dry = cyl(0.42, 0.42, 0.04, 14, lam('#d2b06a'));
  dry.rotation.z = -0.3;
  hut.add(at(dry, 3.6, 2.7, 1.0));
  add(hut, 8.7, 0, -6.3);
  solid(5.95, 13, -9.5, -3.6);
  solid(9.9, 11.4, -3.6, -2.25);
  if (put('wooden_ladder_02', { h: 2.6 }, 5.35, 0, -5.2, 1.3)) pillar(5.35, -5.2, 0.55);
  put('wooden_broom', { h: 1.5 }, -4.75, 0, -9.25, 0.4);
  // 屋前:大鸡公摆件、晒橄榄的竹匾、晒谷的席子
  add(tag(rooster(), 'rooster'), 6.8, 0, -2.4, -0.5);
  pillar(6.8, -2.4, 0.62);
  const rack = new THREE.Group();
  rack.add(at(box(1.5, 0.06, 0.9, M.woodDark), 0, 0.72, 0));
  for (const sx of [-0.68, 0.68]) for (const sz of [-0.38, 0.38]) rack.add(at(box(0.07, 0.72, 0.07, M.woodDark), sx, 0.36, sz));
  const tray = cyl(0.62, 0.58, 0.07, 16, lam('#d2b06a'));
  tray.rotation.x = 0.22;
  rack.add(at(tray, 0, 0.86, 0));
  const olive = lam('#7b8c3a');
  const ro = rng(8);
  for (let i = 0; i < 14; i++) {
    const a = ro() * 6.28, d = ro() * 0.42;
    const o = blob(0.055, olive, 1);
    o.scale.y = 1.4;
    rack.add(at(o, Math.cos(a) * d, 0.93 - Math.sin(a) * d * 0.22, Math.sin(a) * d));
  }
  add(rack, 8.7, 0, -1.9);
  solid(7.9, 9.5, -2.4, -1.4);
  const mat = box(1.8, 0.02, 1.2, lam('#d9b24a'));
  mat.castShadow = false;
  add(mat, 11.3, 0.012, -0.6);
  add(box(1.9, 0.015, 1.3, lam('#8a6a3a')), 11.3, 0.008, -0.6).castShadow = false;

  // ======================================================================
  // 东南:戏台,台口朝西
  // ======================================================================
  const stage = new THREE.Group();
  proxy('stage', [3.4, 4.6, 4.8], [11.2, 2.3, 9.3]);
  stage.add(at(box(4.6, 0.6, 3.2, M.wood, 1.2), 0, 0.3, 0));
  stage.add(at(box(4.7, 0.1, 3.3, M.redPaint), 0, 0.6, 0));
  for (const sx of [-2.15, 2.15]) for (const sz of [-1.45, 1.45]) stage.add(at(cyl(0.11, 0.11, 3.4, 10, M.redPaint), sx, 0.6 + 1.7, sz));
  stage.add(at(gableRoof(4.9, 3.5, 0.95, M.roofGreen, { overhang: 0.45, gableMat: M.gable }), 0, 4.0, 0));
  stage.add(at(box(4.5, 0.3, 0.14, M.redPaint), 0, 3.85, 1.45));
  stage.add(at(plaque(1.7, 0.5, { text: { zh: '戏台', en: 'OPERA STAGE', yue: '戏台' }, bg: '#2a1a12', fg: '#f2d68a' }), 0, 3.85, 1.53));
  stage.add(at(plane(4.3, 0.55, M.curtain), 0, 3.42, 1.46));
  stage.add(at(plane(4.3, 2.8, M.curtain), 0, 0.6 + 1.5, -1.45));
  for (const sx of [-1.9, 1.9]) stage.add(at(plane(0.7, 2.7, M.curtain), sx, 0.6 + 1.5, 1.4));
  stage.add(at(rotXOf(cyl(0.55, 0.55, 0.03, 20, M.gold), Math.PI / 2), 0, 2.3, -1.42));
  for (const sx of [-2.15, 2.15]) stage.add(at(lantern(1.1), sx, 3.3, 1.75));
  // 大鼓和铜锣
  const drum = cyl(0.36, 0.36, 0.42, 14, lam('#a8281e'));
  stage.add(at(drum, -1.2, 1.26, -0.4));
  stage.add(at(cyl(0.37, 0.37, 0.02, 14, lam('#ecdcb8')), -1.2, 1.48, -0.4));
  for (let i = 0; i < 3; i++) stage.add(at(box(0.05, 0.5, 0.05, M.darkWood), -1.2 + Math.cos(i * 2.1) * 0.25, 0.85, -0.4 + Math.sin(i * 2.1) * 0.25));
  stage.add(at(box(0.06, 1.3, 0.06, M.darkWood), 0.95, 1.25, -0.6));
  stage.add(at(box(0.06, 1.3, 0.06, M.darkWood), 1.75, 1.25, -0.6));
  stage.add(at(box(0.9, 0.06, 0.06, M.darkWood), 1.35, 1.9, -0.6));
  stage.add(at(rotXOf(cyl(0.28, 0.28, 0.03, 16, M.gold), Math.PI / 2), 1.35, 1.5, -0.6));
  stage.add(at(box(1.3, 0.3, 0.4, M.wood, 1.2), 0, 0.15, 1.8));
  add(stage, 11.2, 0, 9.3, FACE.W);
  solid(9.5, 13, 6.9, 11.7);
  solid(9.1, 9.5, 8.55, 10.05);

  // ======================================================================
  // 南:灶台、水井、柴房
  // ======================================================================
  add(box(3.6, 0.85, 1.1, M.brickRed, 1.2), -6.8, 0.425, 11.25);
  add(box(0.5, 2.6, 0.5, M.brickRed, 1.2), -8.3, 1.3, 11.5);
  for (const x of [-7.4, -6.0]) {
    if (!put('brass_pan_01', { w: 0.8 }, x, 0.85, 11.2)) add(cyl(0.42, 0.3, 0.2, 12, lam('#2e2a28')), x, 0.93, 11.2);
  }
  for (let i = 0; i < 3; i++) add(cyl(0.34, 0.34, 0.16, 12, lam('#c9a55c')), -6.0, 1.1 + i * 0.17, 11.2);
  add(cyl(0.2, 0.36, 0.14, 12, lam('#b08d4a')), -6.0, 1.66, 11.2);
  anim(add(smoke(6, 2.6), -8.3, 2.7, 11.5));
  anim(add(smoke(4, 1.2), -7.4, 1.05, 11.2));
  add(jar(1.2), -4.4, 0, 11.3);
  add(jar(1.0, '#5d3d2a'), -3.5, 0, 11.1);
  solid(-8.7, -3.0, 10.6, 12);
  // 水井:石井圈、木架、辘轳、水桶
  add(well(), -5.2, 0, 8.0);
  if (!put('wooden_bucket_01', { h: 0.5 }, -3.5, 0, 9.3, 1.1)) add(cyl(0.2, 0.16, 0.32, 8, M.wood), -3.5, 0.16, 9.3);
  // 井边蹲着一只石猫,灶台旁放一只木桶
  if (put('concrete_cat_statue', { h: 0.52 }, -3.2, 0, 6.5, 2.4)) pillar(-3.2, 6.5, 0.22);
  if (put('wine_barrel_01', { h: 0.95 }, -2.5, 0, 11.25)) pillar(-2.5, 11.25, 0.5);
  put('ceramic_pot', { w: 0.5 }, -6.7, 0.85, 11.2);
  pillar(-5.2, 8.0, 1.3);
  // 柴房
  add(box(4.5, 3, 5.1, M.brickWarm, 1.4), -12.75, 1.5, 9.35);
  add(rotYOf(gableRoof(5.4, 4.5, 1.2, M.roofGrey, { gableMat: M.gable }), Math.PI / 2), -12.75, 3, 9.35);
  add(box(0.08, 2.1, 1.1, M.woodDark, 1), -10.46, 1.05, 8.6);
  for (let i = 0; i < 12; i++) {
    const log = cyl(0.1, 0.1, 1.0, 6, M.woodDark);
    log.rotation.x = Math.PI / 2;
    add(log, -10.1 + ((i / 4) | 0) * 0.02, 0.1 + ((i / 4) | 0) * 0.2, 10.2 + (i % 4) * 0.22);
  }
  solid(-15, -10.45, 6.8, 12);
  solid(-10.45, -9.5, 9.6, 11.3);
  wallRun(-10.5, 12, 13, 12);
  solid(-15, 13.3, 11.85, 12.4);

  // ======================================================================
  // 东:围墙、巷口,以及小巷
  // ======================================================================
  wallRun(13, -3.6, 13, 2.75);
  wallRun(13, 6.25, 13, 12);
  solid(12.75, 13.3, -3.6, 2.8);
  solid(12.75, 13.3, 6.2, 12);
  // 巷口的门楼
  for (const z of [2.8, 6.2]) add(box(0.5, 3.4, 0.5, M.brickWarm, 1.4), 13, 1.7, z);
  add(box(0.6, 0.4, 3.9, M.darkWood), 13, 3.5, 4.5);
  add(rotYOf(wallCap(4.3, 1.0, M.roofGrey), Math.PI / 2), 13, 3.7, 4.5);
  add(rotYOf(plaque(1.5, 0.42, { text: { zh: '惠民里', en: 'HUIMIN LANE', yue: '惠民里' }, bg: '#2a1a12', fg: '#f2d68a', rtl: true }), FACE.W), 12.68, 3.5, 4.5);

  const fence = (x1, x2, z, h = 2.6) => {
    add(box(x2 - x1, h, 0.1, M.wood, 1.2), (x1 + x2) / 2, h / 2, z);
    add(box(x2 - x1, 0.12, 0.16, M.woodDark, 1.2), (x1 + x2) / 2, h - 0.3, z);
    for (let x = x1; x <= x2 + 0.01; x += 2.2) add(box(0.16, h + 0.15, 0.18, M.woodDark, 1.2), x, (h + 0.15) / 2, z);
  };
  solid(13.3, 31.3, 2.4, 2.8);
  solid(13.3, 31.3, 6.2, 6.6);
  fence(13.25, 14.5, 2.75);
  fence(26, 31, 2.75);
  fence(13.25, 31, 6.25);
  // 篱笆上的簕杜鹃、篱笆后的树
  const bloom = [lam('#c2569a', { flatShading: true }), lam('#d977b3', { flatShading: true }), lam('#5c8f3e', { flatShading: true })];
  const rb = rng(77);
  for (const [x, h] of [[15.5, 5.5], [20.5, 6.5], [25, 5], [29.5, 6]]) {
    const t = prop('tree_far', { h, ry: x });
    if (t) {
      t.traverse((o) => o.isMesh && (o.castShadow = false));
      add(t, x, 0, 8.2);
    }
  }
  for (let i = 0; i < (prop('tree_far') ? 0 : 22); i++) {
    const b = blob(0.35 + rb() * 0.3, bloom[i % 3]);
    b.scale.y = 0.7;
    add(b, 13.8 + rb() * 17, 2.55 + rb() * 0.5, 6.35 + rb() * 0.5);
  }
  [[17, 9.2], [22.5, 9.8], [28, 9.0], [33, 9.5], [15, -7], [29, -8]].forEach(([x, z], i) => add(simpleTree(5.5 + (i % 3), i % 2 ? '#5f8f3a' : '#77a044'), x, 0, z));
  // 篱笆上的一道小门
  add(box(1.3, 2.2, 0.14, M.woodDark, 1), 27.2, 1.1, 6.2);
  add(plane(1.0, 1.9, latticeMat(false)), 27.2, 1.05, 6.12).rotation.y = Math.PI;
  add(gableRoof(1.7, 0.9, 0.35, M.roofGrey, { overhang: 0.15, thick: 0.08, tile: 0.8 }), 27.2, 2.3, 6.2);

  // ---- 惠民诊所(金医生的家),门朝南 ----
  const CX = 20.25, CW = 11.5, CFZ = 2.8;
  const cDoor = { x: 1.75, w: 1.3, h: 2.5 };
  const cWin = { x: -2.0, w: 1.3, y: 1.15, h: 1.3 };
  const clinic = new THREE.Group();
  proxy('clinic', [CW, 3.4, 0.5], [CX, 1.7, CFZ + 0.05]);
  clinic.add(at(wallHoles(CW, 3.4, 0.3, [cDoor, cWin], M.wood, 1.2), 0, 0, -0.15));
  clinic.add(at(box(CW, 0.55, 0.1, M.stone), 0, 0.275, 0.03));
  clinic.add(at(box(7.3, 3.4, 6.7, M.wood, 1.2), -2.1, 1.7, -3.65));
  clinic.add(at(box(2.0, 3.4, 6.7, M.wood, 1.2), 4.75, 1.7, -3.65));
  clinic.add(at(box(2.2, 3.4, 4.2, M.wood, 1.2), 2.65, 1.7, -4.9));
  clinic.add(at(box(2.2, 0.8, 2.5, M.darkWood), 2.65, 3.0, -1.55));
  // 门里:药柜和柜台
  const drawers = texDrawers();
  clinic.add(at(plane(2.2, 2.6, new THREE.MeshLambertMaterial({ map: drawers, emissive: 0xffffff, emissiveMap: drawers, emissiveIntensity: 0.35 })), cDoor.x + 0.9, 1.3, -2.78));
  clinic.add(at(box(1.7, 0.95, 0.5, M.redWood), cDoor.x + 0.9, 0.475, -1.9));
  clinic.add(at(plane(cWin.w, cWin.h, latticeMat(true)), cWin.x, cWin.y + cWin.h / 2, -0.15));
  clinic.add(at(box(cWin.w + 0.3, 0.1, 0.36, M.woodDark), cWin.x, cWin.y - 0.05, 0));
  // 半截蓝布门帘、红底葫芦、竖招牌
  clinic.add(at(hanging(1.3, 0.95, '#8fb3cf', 'plain'), cDoor.x, 2.02, -0.1));
  const gourd = plane(0.5, 0.5, lamTex(texRedSquare('gourd')));
  gourd.rotation.z = Math.PI / 4;
  clinic.add(at(gourd, cDoor.x - 1.15, 1.85, 0.02));
  clinic.add(at(plaque(0.56, 2.3, { text: { zh: '金惠民医师', en: 'DR. KIM', yue: '金惠民医师' }, bg: '#efe9dc', fg: '#2a1a12', border: '#8a8378', vertical: true }), cDoor.x + 1.15, 1.85, 0.02));
  clinic.add(at(plaque(0.44, 1.3, { text: { zh: '内外全科', en: 'CLINIC', yue: '内外全科' }, bg: '#efe9dc', fg: '#8a2a1e', border: '#8a8378', vertical: true }), cWin.x - 1.15, 1.95, 0.02));
  clinic.add(at(gableRoof(CW + 0.4, 7.0, 1.4, M.roofGrey, { gableMat: M.gableWood }), 0, 3.4, -3.5));
  add(clinic, CX, 0, CFZ);
  add(bananaPlant(1.5), 24.9, 0, 3.25);
  add(bananaPlant(1.1), 14.2, 0, 3.3);
  add(prop('fern_02', { part: 0, w: 0.9 }) || blob(0.4, lam('#5c8f3e', { flatShading: true })), 18.9, prop('fern_02') ? 0 : 0.3, 3.15);
  solid(24.4, 25.4, 2.8, 3.7);
  pillar(14.2, 3.3, 0.4);
  // 诊所东边、篱笆后的白色小楼
  add(box(4.4, 6, 6.4, M.cream, 2), 28.8, 3, -1.2);
  add(gableRoof(4.8, 6.4, 1.2, M.roofGrey, { gableMat: M.gable }), 28.8, 6, -1.2);
  add(plane(1.5, 1.1, latticeMat(true)), 28.8, 4.4, 2.02);
  add(box(1.8, 0.1, 0.2, M.trim), 28.8, 3.8, 2.05);
  // 巷子里的手推车和坛坛罐罐
  const lanecart = group(handcart(), at(basket(0.3, 0.3, '#e8b83a'), -0.4, 0.66, 0), at(basket(0.26, 0.26, '#5c8f3e'), 0.3, 0.66, 0.1));
  add(lanecart, 16.6, 0, 5.55, 0.08);
  solid(15.6, 18.5, 5.0, 6.2);
  add(jar(1.0), 29.8, 0, 5.7);
  add(jar(0.75, '#5d3d2a'), 29.1, 0, 5.85);
  pillar(29.6, 5.75, 0.6);

  // ---- 西洋蔡的家:巷子尽头,门朝西;屋里可以走进去 ----
  const HX = 31.15, HZ = 4.5;
  const home = new THREE.Group();
  for (const s of [-1, 1]) proxy('caihome', [0.5, 3.3, 2.0], [HX - 0.1, 1.65, HZ + s * 1.7]); // 留出门洞,点进去是走进屋
  home.add(wallHoles(5.4, 3.3, 0.3, [{ x: 0, w: 1.2, h: 2.5 }], M.cream, 2));
  home.add(at(box(5.4, 0.5, 0.36, M.stone), 0, 0.25, 0.02));
  for (const sx of [-1, 1]) {
    home.add(at(box(1.25, 2.6, 0.07, M.fishScale, 1.0), sx * 1.26, 1.3, 0.2)); // 敞开的鱼鳞纹木门
    home.add(at(box(1.33, 0.1, 0.1, M.darkWood), sx * 1.26, 2.65, 0.2));
  }
  const fu = plane(0.44, 0.44, lamTex(texRedSquare('fu')));
  fu.rotation.z = Math.PI / 4;
  home.add(at(fu, 1.26, 1.6, 0.25));
  // 对联:常见的吉祥联,可换
  const c2 = (text) => plaque(0.3, 2.1, { text, bg: '#b3261e', fg: '#1c1410', border: null, vertical: true });
  home.add(at(c2({ zh: '一帆风顺年年好', en: '', yue: '一帆风顺年年好' }), 2.25, 1.5, 0.17));
  home.add(at(c2({ zh: '万事如意步步高', en: '', yue: '万事如意步步高' }), -2.25, 1.5, 0.17));
  home.add(at(wallCap(2.2, 0.9, M.roofGrey), 0, 2.85, 0.3));
  add(home, HX, 0, HZ, FACE.W);
  solid(31, 31.3, 1.9, 3.9);
  solid(31, 31.3, 5.1, 7.1);
  // 屋子
  const roomTex = texPlaster([214, 206, 190]);
  roomTex.repeat.set(1.5, 1.5);
  add(ground(box(4.3, 0.06, 4.8, lamTex(roomTex))), 33.4, 0.01, HZ);
  add(box(4.6, 3.1, 0.3, M.cream, 2), 33.5, 1.55, 2.05);
  add(box(4.6, 3.1, 0.3, M.cream, 2), 33.5, 1.55, 6.95);
  const backWin = { x: 0, w: 1.3, y: 1.0, h: 1.2 };
  add(wallHoles(5.2, 3.1, 0.3, [backWin], M.cream, 2), 35.55, 0, HZ, Math.PI / 2);
  add(box(4.9, 0.2, 5.2, M.darkWood), 33.4, 3.2, HZ);
  for (const z of [3.3, 4.5, 5.7]) add(box(4.3, 0.16, 0.14, M.woodDark, 1), 33.4, 3.02, z);
  add(rotYOf(gableRoof(5.6, 5.0, 1.1, M.roofGrey, { gableMat: M.gable }), Math.PI / 2), 33.4, 3.3, HZ);
  solid(31, 35.8, 1.8, 2.2);
  solid(31, 35.8, 6.8, 7.2);
  solid(35.4, 35.8, 1.8, 7.2);
  // 后窗:敞开的花格窗扇,窗外有树
  for (const s of [-1, 1]) add(box(0.05, 1.2, 0.62, latticeMat(false)), 35.25, 1.6, HZ + s * 0.95, s * 0.5);
  add(simpleTree(4.5, '#7fae3f'), 38.6, 0, 4.9);
  add(box(0.3, 3, 8, lam('#8fa3a8')), 41, 1.5, 4.5);
  // 一桌一椅、一张矮榻
  add(tableSq(0.95, 0.8, M.redWood), 34.5, 0, 5.9);
  add(chair(M.redWood), 34.5, 0, 5.0, Math.PI);
  if (!put('vintage_oil_lamp', { h: 0.4 }, 34.6, 0.8, 6.05)) add(cyl(0.1, 0.08, 0.12, 8, lam('#e9eef0')), 34.5, 0.86, 5.9);
  solid(33.9, 35.4, 5.3, 6.8);
  pillar(34.5, 5.0, 0.3);
  add(box(1.7, 0.42, 1.0, M.wood, 1), 32.6, 0.21, 2.85);
  put('vintage_suitcase', { w: 1.3 }, 34.4, 0, 2.75, 0.1); // 西洋蔡闯荡洋行时的两只旧皮箱
  add(box(0.6, 0.3, 0.4, lam('#3f7a66')), 32.1, 0.57, 2.8);
  add(crate(0.45), 33.1, 0.64, 2.85);
  solid(31.7, 33.5, 2.2, 3.4);
  add(new THREE.PointLight('#ffd9a0', 12, 9, 1.6), 33.2, 2.5, HZ);

  // 墙根的杂草:沿着院墙、夹道和巷子的墙脚长着一丛一丛
  const grassMat = [lam('#6f9a45', { flatShading: true }), lam('#88ad4e', { flatShading: true })];
  const rg = rng(91);
  let fernN = 0;
  const tuft = (x, z) => {
    // 现成的蕨类(一组四株轮着用);没有素材时用几根草叶代替
    const fern = prop('fern_02', { part: fernN++ % 4, w: 0.5 + rg() * 0.4, ry: rg() * 6 });
    if (fern) {
      if (fernN % 2) return; // 蕨比草叶大,隔一丛种一丛
      fern.traverse((o) => o.isMesh && (o.castShadow = false));
      return add(fern, x, 0, z);
    }
    for (let k = 0; k < 3; k++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.05 + rg() * 0.04, 0.22 + rg() * 0.22, 4), grassMat[k % 2]);
      blade.rotation.set((rg() - 0.5) * 0.5, rg() * 3, (rg() - 0.5) * 0.5);
      add(blade, x + (rg() - 0.5) * 0.25, 0.12, z + (rg() - 0.5) * 0.25);
    }
  };
  for (let i = 0; i < 26; i++) tuft(-9 + rg() * 17.5, 11.72);
  for (let i = 0; i < 16; i++) tuft(12.62, -3 + rg() * 5.5);
  for (let i = 0; i < 10; i++) tuft(-14.62, 0.8 + rg() * 5.6);
  for (let i = 0; i < 8; i++) tuft(-14.62, -9.2 + rg() * 2.6);
  for (let i = 0; i < 26; i++) tuft(-19.85, -5.6 + rg() * 19);
  for (let i = 0; i < 18; i++) tuft(-15.35, 0.8 + rg() * 12.6);
  for (let i = 0; i < 22; i++) tuft(13.6 + rg() * 17, 6.08);
  for (let i = 0; i < 8; i++) tuft(26.3 + rg() * 4.4, 2.92);

  // ======================================================================
  // 院墙外:街坊的屋顶和树,让远处不空
  // ======================================================================
  const neighbour = (x, z, w, d, h, ridgeZ, roofMat = M.roofGrey) => {
    add(box(w, h, d, M.brickWarm, 1.4), x, h / 2, z);
    const roof = ridgeZ ? gableRoof(d, w, 1.4, roofMat, { gableMat: M.gable }) : gableRoof(w, d, 1.4, roofMat, { gableMat: M.gable });
    add(roof, x, h, z, ridgeZ ? Math.PI / 2 : 0);
  };
  neighbour(18.5, 17.5, 9, 7, 4.0, false, M.roofBrown);
  neighbour(-27, 6, 8, 12, 4.6, true);
  neighbour(-26.5, -13, 8, 9, 4.2, true, M.roofBrown);
  neighbour(20, -12, 9, 8, 4.4, false);
  const rt = rng(42);
  [[-24, -22], [-10, -26], [8, -27], [20, -24], [36, -6], [40, 12], [28, 20], [-33, 0], [-23.5, -2], [-24, 13]].forEach(([x, z]) =>
    add(simpleTree(5 + rt() * 3, rt() > 0.5 ? '#5f8f3a' : '#77a044'), x, 0, z)
  );

  // 地面高度:露台和洋楼室内抬高 0.9 米,台阶是一段斜坡
  const heightAt = (x, z) => {
    if (x >= WX - 0.3 && x <= EX + 0.4 && z <= -9.5 && z >= BZ - 0.5) return TY;
    if (x >= 2.4 && x <= 5.6 && z > -9.5 && z < -7.7) return (TY * (-7.7 - z)) / 1.8;
    return 0;
  };
  return { heightAt };
}

function rotYOf(o, a) {
  o.rotation.y = a;
  return o;
}
function rotXOf(o, a) {
  o.rotation.x = a;
  return o;
}
function rotZOf(o, a) {
  o.rotation.z = a;
  return o;
}
