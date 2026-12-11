// 两个场景共用的环境:黄昏的太阳、天光、天空、远山,以及搭场景时用的公共工具。
import * as THREE from 'three';
import { canvasTex, lam, at } from './kit.js';

import { sky } from '../assets.js';

// 太阳在西边偏南、不高不低:影子够长有黄昏的味道,又不至于把街道全罩在阴影里
const SUN_DIR = new THREE.Vector3(-0.886, 0.407, 0.221).normalize();
const SKY_SUN_U = 0.6001; // 天空图里太阳所在的横向位置(0~1),由 assets/env/sky.hdr 量出来的

export function createEnv(scene, renderer) {
  const sun = new THREE.DirectionalLight('#ffc890', 4.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  scene.fog = new THREE.Fog('#e6cfb2', 60, 340);

  if (sky.hdr) {
    // 真实天空:清晰的图做背景,HDR 做环境光。先把太阳那一小块的亮度压一压,
    // 否则环境光里会带一份没有遮挡的"第二个太阳",屋里也被照得通亮。
    const px = sky.hdr.image.data;
    if (px instanceof Float32Array) for (let i = 0; i < px.length; i++) if (px[i] > 9) px[i] = 9;
    sky.hdr.needsUpdate = true;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(sky.hdr).texture;
    pmrem.dispose();
    scene.environmentIntensity = 0.6; // 天光偏冷,压低一些,让暖色的夕阳和补光做主
    // 把天空转到让图里的太阳对上场景里的太阳方向
    const turn = (SKY_SUN_U - 0.5) * Math.PI * 2 - Math.atan2(SUN_DIR.z, SUN_DIR.x);
    scene.environmentRotation.y = turn;
    scene.background = sky.jpg || sky.hdr;
    scene.backgroundRotation.y = turn;
    scene.add(new THREE.HemisphereLight('#ffd9a8', '#8a6a50', 0.75)); // 暖色补光:背阴处也带一点黄昏的金色
  } else {
    // 没有天空素材时:画一个渐变天空
    scene.add(new THREE.HemisphereLight('#ffe6c4', '#7d5c48', 1.25));
    const skyTex = canvasTex(8, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#5f86c4');
      gr.addColorStop(0.32, '#a7b5cb');
      gr.addColorStop(0.45, '#ffd6a0');
      gr.addColorStop(0.5, '#ffb45e');
      gr.addColorStop(0.56, '#e9a868');
      gr.addColorStop(1, '#e9a868');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }, false);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(420, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })
    );
    dome.layers.set(1);
    dome.renderOrder = -1;
    scene.add(dome);
  }

  // 草地和远山(远山很远,被雾气罩成淡淡的剪影)
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), lam('#7c8552'));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.08;
  grass.receiveShadow = true;
  scene.add(grass);
  const hillMat = lam('#8f8f8a');
  [[-130, -190, 90, 40], [-30, -225, 110, 52], [90, -205, 100, 44], [185, -160, 85, 36],
    [-225, -60, 100, 46], [-235, 80, 85, 38], [225, -30, 95, 40], [130, 200, 100, 40], [-80, 220, 105, 44]].forEach(
    ([x, z, r, h]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hillMat);
      m.scale.set(r, h, r);
      scene.add(at(m, x, -2, z));
    }
  );

  // 让阴影范围罩住整张地图
  function focus(center, extent) {
    sun.target.position.set(center.x, 0, center.z);
    sun.position.copy(SUN_DIR).multiplyScalar(100).add(sun.target.position);
    Object.assign(sun.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 1, far: 230 });
    sun.shadow.camera.updateProjectionMatrix();
  }
  return { focus };
}

const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

// 搭地图时的公共上下文:根节点、碰撞体、可走的分区、动画物件,以及几个省字的小函数。
// 整张地图由几个矩形"分区"拼成(大院、夹道、骑楼街),玩家只能待在分区的并集里;
// shifted(dx, dz) 返回一套坐标整体平移过的同名函数,骑楼街就是这样拼到大院南边的。
export function sceneCtx() {
  const root = new THREE.Group();
  const colliders = [];
  const animated = [];
  const zones = [];
  const bounds = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
  const inZone = (x, z) => {
    for (const q of zones) if (x >= q.minX && x <= q.maxX && z >= q.minZ && z <= q.maxZ) return true;
    return false;
  };
  const isBlocked = (x, z, rad = 0.38) => {
    if (!(inZone(x - rad, z) && inZone(x + rad, z) && inZone(x, z - rad) && inZone(x, z + rad))) return true;
    for (const c of colliders) {
      if (c.r !== undefined) {
        const dx = x - c.x, dz = z - c.z, rr = c.r + rad;
        if (dx * dx + dz * dz < rr * rr) return true;
      } else {
        const dx = x - Math.max(c.minX, Math.min(x, c.maxX));
        const dz = z - Math.max(c.minZ, Math.min(z, c.maxZ));
        if (dx * dx + dz * dz < rad * rad) return true;
      }
    }
    return false;
  };

  const make = (dx, dz) => {
    let parent = root;
    if (dx || dz) {
      parent = new THREE.Group();
      parent.position.set(dx, 0, dz);
      root.add(parent);
    }
    return {
      root: parent, animated,
      // 可走的矩形分区
      zone: (minX, maxX, minZ, maxZ) => {
        const q = { minX: minX + dx, maxX: maxX + dx, minZ: minZ + dz, maxZ: maxZ + dz };
        zones.push(q);
        bounds.minX = Math.min(bounds.minX, q.minX);
        bounds.maxX = Math.max(bounds.maxX, q.maxX);
        bounds.minZ = Math.min(bounds.minZ, q.minZ);
        bounds.maxZ = Math.max(bounds.maxZ, q.maxZ);
      },
      // 矩形障碍 / 圆形障碍
      solid: (minX, maxX, minZ, maxZ) => colliders.push({ minX: minX + dx, maxX: maxX + dx, minZ: minZ + dz, maxZ: maxZ + dz }),
      pillar: (x, z, r) => colliders.push({ x: x + dx, z: z + dz, r }),
      add: (obj, x = 0, y = 0, z = 0, ry) => {
        obj.position.set(x, y, z);
        if (ry !== undefined) obj.rotation.y = ry;
        parent.add(obj);
        return obj;
      },
      tag: (obj, id) => ((obj.userData.interactId = id), obj),
      // 看不见的点击区:大件模型不逐个打标记(那样没法合并),只在它前面放一个隐形的盒子接住鼠标
      proxy: (id, [w, h, d], [x, y, z]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), proxyMat);
        m.userData.interactId = id;
        m.position.set(x, y, z);
        parent.add(m);
        return m;
      },
      ground: (obj) => ((obj.userData.ground = true), obj),
      anim: (obj) => (animated.push(obj), obj),
      shifted: (ox, oz) => make(dx + ox, dz + oz),
    };
  };
  return { ...make(0, 0), colliders, bounds, isBlocked };
}
