// 素材管线:从 Poly Haven(polyhaven.com,全部 CC0 免版权)下载选定的模型、贴图和天空,
// 压缩成适合网页的大小,放进 assets/models、assets/textures、assets/env。
// 之后 npm run build 会把它们作为独立文件输出到 dist/。
//
// 用法:  node tools/assets.mjs            下载并处理清单里的全部素材(已有的跳过)
//        node tools/assets.mjs --force    全部重新处理
//        node tools/assets.mjs 名字 ...   只处理指定的几个
// 原始文件缓存在 .cache/polyhaven/,可以随时删掉。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(root, '.cache', 'polyhaven');
const OUT = path.join(root, 'assets');
const UA = { 'User-Agent': 'asset-fetch/1.0' };

// ---- 清单 ----
// 模型:[名字, { tex: 贴图边长, keep: 减面后保留的比例, err: 减面允许的误差, as: 输出时换个名字, hard: 不顾误差强行减到 keep }]
const MODELS = [
  // 中式家具(洋楼客厅、西洋蔡家)
  ['chinese_armchair'], ['chinese_cabinet'], ['chinese_commode'],
  ['chinese_screen_panels', { tex: 1024 }], ['chinese_sofa'], ['chinese_stool'], ['chinese_chandelier'],
  // 其他家具
  ['BarberShopChair_01'], ['WoodenTable_01'], ['WoodenTable_02'], ['wooden_stool_02', { keep: 0.5 }],
  ['painted_wooden_bench'], ['round_wooden_table_02'],
  // 容器
  ['wine_barrel_01'], ['wooden_crate_01'], ['wooden_crate_02'], ['wicker_basket_02', { keep: 0.5 }],
  ['wooden_bucket_01'], ['wooden_bucket_02'], ['antique_ceramic_vase_01'],
  ['brass_pot_01'], ['brass_pan_01'], ['ceramic_pot'], ['cigarette_pack'],
  // 灯
  ['street_lamp_01', { keep: 0.18, err: 0.005 }], ['vintage_oil_lamp'],
  // 杂物
  ['wooden_ladder_02'], ['wooden_broom', { keep: 0.5 }], ['standing_chalkboard_01'], ['concrete_cat_statue', { keep: 0.6 }],
  ['vintage_suitcase'], ['tea_set_01', { keep: 0.4 }], ['wooden_bowl_01', { keep: 0.5 }], ['bananas', { keep: 0.3 }], ['food_pears_asian_01'], ['fancy_picture_frame_01'], ['wooden_candlestick', { keep: 0.03, err: 0.01 }],
  // 植物和岩石
  ['potted_plant_02', { keep: 0.1, err: 0.01 }], ['potted_plant_01', { keep: 0.12, err: 0.01 }], ['fern_02'],
  // 这棵树原模型有几百万个面,大幅减面后出两个版本:近处的大树和远处的小树
  ['jacaranda_tree', { as: 'tree_big', tex: 1024, keep: 0.045, err: 0.06 }],
  ['jacaranda_tree', { as: 'tree_far', tex: 512, keep: 0.0013, hard: true }],
  ['rock_face_01', { tex: 1024 }], ['rock_face_02', { tex: 1024 }],
];
// 贴图:[名字, 边长, 提亮倍数(可选)]。每种取颜色图和法线图。
const TEXTURES = [
  ['whitewashed_brick', 1024], ['brick_wall_02', 1024], ['brick_4', 512],
  ['clay_roof_tiles_02', 1024], ['grey_roof_tiles_02', 1024], ['reed_roof_03', 1024],
  ['plastered_wall', 1024], ['white_plaster_02', 1024],
  ['weathered_brown_planks', 1024], ['wood_planks', 1024], ['dark_wooden_planks', 512],
  ['mixed_stone_tiles', 1024, 1.35], ['stone_pavers', 1024, 1.45], ['japanese_camphor_bark', 512],
  ['rough_linen', 512], ['fabric_leather_01', 512], // 晾晒的布、人力车的篷布和皮坐垫
];
const SKY = 'qwantani_sunset_puresky';

// ---- 工具 ----
const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));
const want = (id) => !only.length || only.includes(id);
const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';

async function getJSON(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
async function download(url, file, size) {
  if (fs.existsSync(file) && (!size || fs.statSync(file).size === size)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
}

async function model(id, { tex = 512, keep, err = 0.002, as, hard } = {}) {
  const out = path.join(OUT, 'models', (as || id) + '.glb');
  if (fs.existsSync(out) && !(force || only.includes(id))) return;
  const files = await getJSON(`https://api.polyhaven.com/files/${id}`);
  const g = files.gltf['1k'].gltf;
  const dir = path.join(CACHE, 'models', id);
  const src = path.join(dir, id + '.gltf');
  await download(g.url, src, g.size);
  for (const [rel, f] of Object.entries(g.include)) await download(f.url, path.join(dir, rel), f.size);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // 不合并网格(--join false):有些素材是一组物件,要能单独取用
  const cli = path.join(root, 'node_modules', '@gltf-transform', 'cli', 'bin', 'cli.js');
  const gt = (...a) => execFileSync(process.execPath, [cli, ...a], { stdio: ['ignore', 'ignore', 'inherit'] });
  let input = src;
  if (hard) {
    // 远景用的模型:先焊接顶点,再不计误差地减到目标面数
    const welded = path.join(dir, '_welded.glb'), slim = path.join(dir, '_slim.glb');
    gt('weld', src, welded);
    gt('simplify', welded, slim, '--ratio', String(keep), '--error', '1', '--lock-border', 'false');
    fs.rmSync(welded);
    input = slim;
    keep = undefined;
  }
  const opts = ['optimize', input, out, '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', String(tex),
    '--join', 'false', '--flatten', 'false', '--instance', 'false', '--palette', 'false',
    '--simplify', keep ? 'true' : 'false'];
  if (keep) opts.push('--simplify-ratio', String(keep), '--simplify-error', String(err));
  gt(...opts);
  console.log(`模型 ${(as || id).padEnd(26)} ${kb(out)}`);
}

async function texture(id, size, gain = 1) {
  const outDiff = path.join(OUT, 'textures', id + '_diff.webp');
  const outNor = path.join(OUT, 'textures', id + '_nor.webp');
  if (fs.existsSync(outDiff) && fs.existsSync(outNor) && !(force || only.includes(id))) return;
  const files = await getJSON(`https://api.polyhaven.com/files/${id}`);
  const pickFile = (map) => files[map]['1k'].jpg || files[map]['1k'].png;
  const dir = path.join(CACHE, 'textures', id);
  fs.mkdirSync(path.dirname(outDiff), { recursive: true });
  for (const [map, out, q] of [['Diffuse', outDiff, 80], ['nor_gl', outNor, 86]]) {
    const f = pickFile(map);
    const src = path.join(dir, path.basename(new URL(f.url).pathname));
    await download(f.url, src, f.size);
    let img = sharp(src).resize(size, size);
    if (map === 'Diffuse' && gain !== 1) img = img.linear(gain, 0);
    await img.webp({ quality: q }).toFile(out);
  }
  console.log(`贴图 ${id.padEnd(26)} ${kb(outDiff)} + ${kb(outNor)}`);
}

async function sky(id) {
  const outHdr = path.join(OUT, 'env', 'sky.hdr');
  const outJpg = path.join(OUT, 'env', 'sky.jpg');
  if (fs.existsSync(outHdr) && fs.existsSync(outJpg) && !(force || only.includes('sky'))) return;
  const files = await getJSON(`https://api.polyhaven.com/files/${id}`);
  fs.mkdirSync(path.dirname(outHdr), { recursive: true });
  const hdr = files.hdri['1k'].hdr;
  await download(hdr.url, outHdr, hdr.size); // 1k 的 HDR 只用来算环境光
  const jpgSrc = path.join(CACHE, 'env', id + '.jpg');
  await download(files.tonemapped.url, jpgSrc, files.tonemapped.size);
  // 背景用清晰一些的图,并整体往暖色调一点(红加强、蓝减弱),更接近黄昏的金色
  await sharp(jpgSrc, { limitInputPixels: false }).resize(4096, 2048).linear([1.16, 1.02, 0.78], [6, 2, -4]).jpeg({ quality: 82 }).toFile(outJpg);
  console.log(`天空 ${id}  ${kb(outHdr)} + ${kb(outJpg)}`);
}

let failed = 0;
const run = async (label, fn) => {
  try {
    await fn();
  } catch (e) {
    failed++;
    console.error(`失败 ${label}: ${e.message}`);
  }
};
for (const [id, opt] of MODELS) if (want(id)) await run(id, () => model(id, opt));
for (const [id, size, gain] of TEXTURES) if (want(id)) await run(id, () => texture(id, size, gain));
if (want(SKY) || want('sky')) await run(SKY, () => sky(SKY));

// 来源清单
const credit = ['# 素材来源', '', '以下素材全部来自 Poly Haven(https://polyhaven.com),授权为 CC0(公共领域,可自由使用,无需署名)。', '',
  '## 模型', ...MODELS.map(([id]) => `- ${id} — https://polyhaven.com/a/${id}`), '',
  '## 贴图', ...TEXTURES.map(([id]) => `- ${id} — https://polyhaven.com/a/${id}`), '',
  '## 天空', `- ${SKY} — https://polyhaven.com/a/${SKY}`, ''];
fs.writeFileSync(path.join(OUT, 'CREDITS.md'), credit.join('\n'));
console.log(failed ? `完成,${failed} 个失败` : '全部完成');
