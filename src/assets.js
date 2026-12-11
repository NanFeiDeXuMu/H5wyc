// 现成素材(模型、照片贴图、天空)的加载和取用。
// 素材由 tools/assets.mjs 从 Poly Haven 下载并压缩,放在 assets/ 下;构建时 Vite 把它们作为独立文件输出。
// 任何一样缺了都不会报错:取用的函数返回 null,调用方退回到程序画的版本。
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

// import.meta.glob 由 Vite 在构建时展开成"文件路径 → 地址"的对照表(参数必须原样写成字面量)
const byName = (files) => Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop().replace(/\.[^.]+$/, ''), url]));
const SRC = {
  models: byName(import.meta.glob('../assets/models/*.glb', { eager: true, query: '?url', import: 'default' })),
  textures: byName(import.meta.glob('../assets/textures/*.webp', { eager: true, query: '?url', import: 'default' })),
  env: {
    hdr: Object.values(import.meta.glob('../assets/env/*.hdr', { eager: true, query: '?url', import: 'default' }))[0],
    jpg: Object.values(import.meta.glob('../assets/env/*.jpg', { eager: true, query: '?url', import: 'default' }))[0],
  },
};
const models = {};
const textures = {};
export const sky = { hdr: null, jpg: null };

export async function loadAssets(onProgress) {
  const gltf = new GLTFLoader();
  gltf.setMeshoptDecoder(MeshoptDecoder);
  const tl = new THREE.TextureLoader();
  const jobs = [];
  const quiet = (label, p) => p.catch((e) => console.warn('素材加载失败:', label, e));

  for (const [name, url] of Object.entries(SRC.models)) {
    jobs.push(quiet(name, gltf.loadAsync(url).then((g) => (models[name] = prepare(g.scene)))));
  }
  for (const [name, url] of Object.entries(SRC.textures)) {
    jobs.push(quiet(name, tl.loadAsync(url).then((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if (name.endsWith('_diff')) t.colorSpace = THREE.SRGBColorSpace;
      textures[name] = t;
    })));
  }
  if (SRC.env.hdr) {
    jobs.push(quiet('sky.hdr', new RGBELoader().setDataType(THREE.FloatType).loadAsync(SRC.env.hdr).then((t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      sky.hdr = t;
    })));
  }
  if (SRC.env.jpg) {
    jobs.push(quiet('sky.jpg', tl.loadAsync(SRC.env.jpg).then((t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      t.colorSpace = THREE.SRGBColorSpace;
      sky.jpg = t;
    })));
  }
  let done = 0;
  jobs.forEach((j) => j.then(() => onProgress?.(++done / jobs.length)));
  await Promise.all(jobs);
}

function prepare(scene) {
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    const m = o.material;
    m.vertexColors = false; // 有的素材带顶点色(给风吹动画用的),当颜色用会发黑
    // 树叶这类带镂空的贴图:改成硬边镂空,避免半透明排序出错,也让影子有形状
    if (m.transparent || m.alphaTest > 0) {
      m.transparent = false;
      m.alphaTest = 0.45;
      m.side = THREE.DoubleSide;
    }
  });
  return scene;
}

export const hasModel = (name) => !!models[name];
export const rawTex = (name) => textures[name] || null;

// 一个素材里各自独立的物件(有的素材是一组东西,比如一筐带盖的竹箩、几株蕨)
export function partsOf(name) {
  const src = models[name];
  if (!src) return [];
  const out = [];
  src.traverse((o) => o.isMesh && out.push(o));
  return out;
}

// 取一个模型的副本,摆正到"底面中心在原点",并缩放到指定尺寸。
//   h / w / d   按高 / 宽(x)/ 深(z)等比缩放到这个米数;同时给多个时各轴分别缩放
//   fit         最长的一边缩放到这个米数
//   part        只取其中第几个物件(见 partsOf),或者物件的名字
//   ry          绕竖轴转多少弧度
// 模型不存在时返回 null。
const tmpBox = new THREE.Box3(), tmpSize = new THREE.Vector3(), tmpCenter = new THREE.Vector3();
export function prop(name, { h, w, d, fit, scale, part, ry = 0 } = {}) {
  const src = models[name];
  if (!src) return null;
  let node = src;
  if (part !== undefined) node = typeof part === 'number' ? partsOf(name)[part] : src.getObjectByName(part);
  if (!node) return null;
  const obj = node.clone(true);
  if (node !== src && node.parent) {
    // 单独取出来的物件要带上它在原素材里的位置和朝向
    obj.matrix.copy(node.matrixWorld);
    obj.matrix.decompose(obj.position, obj.quaternion, obj.scale);
  }
  const inner = new THREE.Group();
  inner.add(obj);
  inner.updateMatrixWorld(true);
  tmpBox.setFromObject(inner);
  tmpBox.getSize(tmpSize);
  tmpBox.getCenter(tmpCenter);
  obj.position.x -= tmpCenter.x;
  obj.position.z -= tmpCenter.z;
  obj.position.y -= tmpBox.min.y;
  const given = [w && w / tmpSize.x, h && h / tmpSize.y, d && d / tmpSize.z].filter(Boolean);
  const s = scale ?? (given.length ? given.reduce((a, b) => a + b) / given.length : fit ? fit / Math.max(tmpSize.x, tmpSize.y, tmpSize.z) : 1);
  if (given.length > 1) inner.scale.set(w ? w / tmpSize.x : s, h ? h / tmpSize.y : s, d ? d / tmpSize.z : s);
  else inner.scale.setScalar(s);
  const outer = new THREE.Group();
  outer.add(inner);
  outer.rotation.y = ry;
  outer.userData.size = { x: tmpSize.x * inner.scale.x, y: tmpSize.y * inner.scale.y, z: tmpSize.z * inner.scale.z };
  return outer;
}

// 照片贴图做的写实材质。repeat 给了就单独平铺(贴图会复制一份,图像数据共用);
// 不给的话靠几何体自己的 UV(box() 的 tile 参数)。贴图不存在时返回 null。
const pbrCache = new Map();
export function pbr(name, { color = '#ffffff', repeat, rough = 0.92, normalScale = 1, side } = {}) {
  const diff = textures[name + '_diff'];
  if (!diff) return null;
  const key = [name, color, repeat, rough, normalScale, side].join('|');
  if (pbrCache.has(key)) return pbrCache.get(key);
  let map = diff, nor = textures[name + '_nor'];
  if (repeat) {
    map = diff.clone();
    map.repeat.set(repeat[0], repeat[1]);
    if (nor) {
      nor = nor.clone();
      nor.repeat.set(repeat[0], repeat[1]);
    }
  }
  const m = new THREE.MeshStandardMaterial({
    map, color, roughness: rough, metalness: 0,
    ...(nor ? { normalMap: nor, normalScale: new THREE.Vector2(normalScale, normalScale) } : {}),
    ...(side ? { side } : {}),
  });
  pbrCache.set(key, m);
  return m;
}
