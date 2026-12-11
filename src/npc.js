// NPC:一张始终面向镜头的 2D 立绘贴片("纸片人")。
// 没有真立绘时,用画布画一个带白描边的占位小人;
// 把透明底 PNG 放到 assets/portraits/<id>.png 再重新打包,就会自动替换。
import * as THREE from 'three';
import { canvasTex } from './world/kit.js';

// 立绘文件:assets/portraits/<id>.webp
const PORTRAITS = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/portraits/*.{webp,png}', { eager: true, query: '?url', import: 'default' }))
    .map(([p, url]) => [p.split('/').pop().replace(/\.[^.]+$/, ''), url])
);

const HEIGHT = 1.72; // 立绘在场景里的默认身高(米),data.js 里可以用 h 逐人指定

const rr = (g, x, y, w, h, r) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const dot = (g, x, y, r) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};

// s 里的开关对应各人的可辨识特征:斗笠、卷发、发髻、麻花辫、齐耳短发、眼镜、马甲、围裙、领带、围巾、烟箱……
function drawFigure(g, s) {
  // 麻花辫要画在身体后面
  if (s.braids) {
    g.fillStyle = s.hair;
    rr(g, 60, 120, 22, 150, 11);
    rr(g, 174, 120, 22, 150, 11);
    g.fillStyle = '#d23b2c';
    rr(g, 58, 250, 26, 12, 5);
    rr(g, 172, 250, 26, 12, 5);
  }
  // 腿和鞋
  if (!s.dress) {
    g.fillStyle = s.bottom;
    rr(g, 86, 340, 38, 140, 14);
    rr(g, 132, 340, 38, 140, 14);
  } else {
    g.fillStyle = s.skin;
    rr(g, 98, 420, 24, 60, 10);
    rr(g, 134, 420, 24, 60, 10);
  }
  g.fillStyle = '#2a1c14';
  rr(g, 78, 470, 48, 24, 11);
  rr(g, 130, 470, 48, 24, 11);
  // 手臂、身体
  g.fillStyle = s.top;
  rr(g, 42, 204, 38, 150, 19);
  rr(g, 176, 204, 38, 150, 19);
  rr(g, 68, 192, 120, s.dress ? 250 : 176, 40);
  g.fillStyle = s.skin;
  dot(g, 61, 356, 17);
  dot(g, 195, 356, 17);
  if (s.vest) {
    g.fillStyle = s.vest;
    rr(g, 76, 196, 104, 160, 30);
    g.fillStyle = s.top;
    g.beginPath(); g.moveTo(108, 194); g.lineTo(148, 194); g.lineTo(128, 250); g.closePath(); g.fill();
  }
  if (s.suit) {
    g.fillStyle = '#f2ead8';
    g.beginPath(); g.moveTo(104, 194); g.lineTo(152, 194); g.lineTo(128, 262); g.closePath(); g.fill();
  }
  if (s.tie) {
    g.fillStyle = '#c8281e';
    g.beginPath(); g.moveTo(121, 200); g.lineTo(135, 200); g.lineTo(138, 250); g.lineTo(128, 264); g.lineTo(118, 250); g.closePath(); g.fill();
  }
  if (s.flowers) {
    g.fillStyle = s.flowerColor || '#d23b2c';
    const spots = s.dress ? [[92, 250], [150, 236], [120, 300], [164, 330], [96, 366], [138, 396], [170, 270]] : [[94, 240], [150, 228], [122, 290], [164, 320], [100, 330]];
    spots.forEach(([x, y]) => dot(g, x, y, s.dress ? 10 : 6));
    if (s.dress) rr(g, 96, 186, 64, 14, 7);
  }
  if (s.apron) {
    g.fillStyle = s.apron;
    rr(g, 84, 262, 88, 150, 14);
    g.fillRect(96, 200, 8, 66);
    g.fillRect(152, 200, 8, 66);
  }
  if (s.tray) {
    // 奀妹斜挎的木烟箱
    g.fillStyle = '#8a5a34';
    rr(g, 70, 286, 116, 44, 8);
    ['#c8372d', '#e8b83a', '#2f5fa0', '#efe9dc', '#3f7a66'].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(80 + i * 20, 292, 15, 22);
    });
  }
  // 头
  g.fillStyle = s.skin;
  rr(g, 112, 166, 32, 40, 10);
  dot(g, 128, 116, 60);
  if (s.scarf) {
    g.fillStyle = '#d23b2c';
    rr(g, 86, 178, 84, 26, 13);
    rr(g, 140, 190, 24, 70, 10);
  }
  // 头发
  g.fillStyle = s.hair;
  if (s.curly) {
    [[70, 112, 34], [186, 112, 34], [86, 70, 32], [170, 70, 32], [128, 56, 38]].forEach(([x, y, r]) => dot(g, x, y, r));
  } else if (s.balding) {
    g.beginPath(); g.arc(128, 112, 62, Math.PI * 1.02, Math.PI * 1.32); g.lineTo(128, 112); g.closePath(); g.fill();
    g.beginPath(); g.arc(128, 112, 62, Math.PI * 1.68, Math.PI * 1.98); g.lineTo(128, 112); g.closePath(); g.fill();
    g.fillRect(96, 58, 64, 10);
  } else {
    g.beginPath();
    g.arc(128, 108, 62, Math.PI, 0);
    g.lineTo(190, 92);
    g.quadraticCurveTo(128, s.bangs ? 96 : 60, 66, 92);
    g.closePath();
    g.fill();
    if (s.bob) {
      rr(g, 62, 96, 26, 84, 12);
      rr(g, 168, 96, 26, 84, 12);
    }
    if (s.messy) [[92, 50], [120, 42], [150, 46], [174, 60]].forEach(([x, y]) => dot(g, x, y, 12));
  }
  if (s.bun) {
    dot(g, 128, 44, 24);
    g.fillStyle = '#e9e2d2';
    rr(g, 96, 40, 64, 6, 3);
  }
  if (s.clip) {
    g.fillStyle = '#d23b2c';
    rr(g, 164, 84, 22, 10, 5);
  }
  if (s.hat) {
    g.fillStyle = '#d9b46a';
    g.beginPath(); g.moveTo(22, 96); g.lineTo(128, 22); g.lineTo(234, 96); g.closePath(); g.fill();
    g.fillStyle = '#b98f48';
    rr(g, 22, 88, 212, 12, 6);
  }
  // 五官
  g.fillStyle = '#2a1c14';
  dot(g, 106, 124, 6.5);
  dot(g, 150, 124, 6.5);
  g.fillStyle = 'rgba(230,120,100,.45)';
  dot(g, 92, 142, 10);
  dot(g, 164, 142, 10);
  g.strokeStyle = '#2a1c14';
  g.lineWidth = 4;
  g.lineCap = 'round';
  if (s.glasses) {
    g.beginPath(); g.arc(106, 124, 15, 0, 7); g.stroke();
    g.beginPath(); g.arc(150, 124, 15, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(121, 124); g.lineTo(135, 124); g.stroke();
  }
  g.beginPath();
  if (s.curly) {
    g.moveTo(94, 106); g.lineTo(116, 114);
    g.moveTo(162, 106); g.lineTo(140, 114);
    g.moveTo(114, 152); g.quadraticCurveTo(128, 144, 142, 152);
  } else {
    g.arc(128, 142, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  g.stroke();
}

function makePlaceholder(look) {
  const W = 256, Ht = 512;
  const fig = document.createElement('canvas');
  fig.width = W;
  fig.height = Ht;
  drawFigure(fig.getContext('2d'), look);
  // 白色剪影向四周偏移,叠出一圈"贴纸"白描边
  const sil = document.createElement('canvas');
  sil.width = W;
  sil.height = Ht;
  const sg = sil.getContext('2d');
  sg.drawImage(fig, 0, 0);
  sg.globalCompositeOperation = 'source-in';
  sg.fillStyle = '#fffdf6';
  sg.fillRect(0, 0, W, Ht);
  const out = document.createElement('canvas');
  out.width = W;
  out.height = Ht;
  const g = out.getContext('2d');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.drawImage(sil, Math.cos(a) * 7, Math.sin(a) * 7);
  }
  g.drawImage(fig, 0, 0);
  return out;
}

let shared;
function sharedAssets() {
  if (shared) return shared;
  const shadowTex = canvasTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(40,20,10,.55)');
    gr.addColorStop(1, 'rgba(40,20,10,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  }, false);
  const bubbleTex = canvasTex(128, 128, (g) => {
    g.fillStyle = '#e8d090';
    g.strokeStyle = '#5a3018';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(64, 64, 52, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#5a3018';
    g.font = 'bold 78px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('!', 64, 70);
  }, false);
  const doneTex = canvasTex(128, 128, (g) => {
    g.fillStyle = '#6c984c';
    g.strokeStyle = '#2f4d1e';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(64, 64, 52, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = '#fffdf4';
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(38, 66);
    g.lineTo(56, 84);
    g.lineTo(92, 46);
    g.stroke();
  }, false);
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.translate(0, 0.5, 0);
  shared = {
    geo,
    shadowMat: new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
    bubbleMat: new THREE.SpriteMaterial({ map: bubbleTex, toneMapped: false }),
    doneBubbleMat: new THREE.SpriteMaterial({ map: doneTex, toneMapped: false }),
  };
  return shared;
}

// parent:所属场景的根节点;heightAt:该场景的地面高度(NPC 可能站在露台上)
export function createNPCs(parent, defs, heightAt = () => 0) {
  const { geo, shadowMat, bubbleMat, doneBubbleMat } = sharedAssets();

  const list = defs.map((def, i) => {
    const y = heightAt(def.x, def.z);
    const H = def.h || HEIGHT;
    const ax = def.ax ?? 0.5; // 脚的位置在立绘宽度上的比例(有人伸着手,身体不在图片正中)
    const canvas = makePlaceholder(def.look);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, color: '#fff0de',
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set((H * canvas.width) / canvas.height, H, 1);
    mesh.userData.interactId = def.id;
    // 转轴立在脚下,始终转向镜头;立绘挂在转轴上
    const pivot = new THREE.Group();
    pivot.position.set(def.x, y, def.z);
    pivot.rotation.order = 'YXZ';
    pivot.add(mesh);
    parent.add(pivot);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(def.x, y + 0.03, def.z);
    shadow.layers.set(1);
    parent.add(shadow);

    const bubble = new THREE.Sprite(bubbleMat);
    bubble.scale.setScalar(0.4);
    bubble.position.set(def.x, y + H + 0.3, def.z);
    bubble.layers.set(1);
    parent.add(bubble);

    const npc = {
      ...def, kind: 'npc', mesh, pivot, bubble, met: false, done: false, phase: i * 1.7, y, H,
      portrait: canvas.toDataURL(),
      look3: { x: def.x, y: y + 1.4, z: def.z },
      range: 2.8,
    };

    const url = PORTRAITS[def.id];
    if (url) {
      const img = new Image();
      img.onload = () => {
        const t = new THREE.Texture(img);
        t.colorSpace = THREE.SRGBColorSpace;
        t.needsUpdate = true;
        mat.map = t;
        mat.color.set('#fff3e4'); // 略带一点夕阳的暖色,和场景更搭
        mat.needsUpdate = true;
        mesh.scale.x = (H * img.width) / img.height;
        mesh.position.x = (0.5 - ax) * mesh.scale.x;
        npc.portrait = url;
      };
      img.src = url;
    }
    return npc;
  });

  // tilt:自由相机从高处看时,让立绘向后仰一些迎着镜头,否则俯视下会被压成一条线
  function update(t, camera, tilt = false) {
    for (const n of list) {
      const dx = camera.position.x - n.x, dz = camera.position.z - n.z;
      n.pivot.rotation.y = Math.atan2(dx, dz);
      n.pivot.rotation.x = tilt
        ? -Math.min(1.2, Math.max(0, Math.atan2(camera.position.y - n.y - 0.9, Math.hypot(dx, dz))) * 0.85)
        : 0;
      n.mesh.scale.y = n.H * (1 + 0.008 * Math.sin(t * 2 + n.phase));
      n.bubble.visible = !n.talking;
      n.bubble.material = n.done ? doneBubbleMat : bubbleMat;
      n.bubble.position.y = n.y + n.H + 0.3 + Math.sin(t * 3 + n.phase) * (n.done ? 0.025 : 0.055);
    }
  }

  return { list, update };
}

// 查看点上方的金色浮标
let markerTex;
export function createMarkers(parent, pois) {
  markerTex ??= canvasTex(96, 96, (g) => {
    g.translate(48, 48);
    g.rotate(Math.PI / 4);
    g.fillStyle = '#5a3018';
    g.fillRect(-30, -30, 60, 60);
    g.fillStyle = '#f2c95a';
    g.fillRect(-23, -23, 46, 46);
    g.fillStyle = '#fff3c4';
    g.fillRect(-23, -23, 20, 20);
  }, false);
  const items = pois.map((p, i) => {
    const mat = new THREE.SpriteMaterial({ map: markerTex, toneMapped: false, transparent: true });
    const s = new THREE.Sprite(mat);
    const dx = p.stand.x - p.look.x, dz = p.stand.z - p.look.z;
    const d = Math.hypot(dx, dz) || 1;
    s.position.set(p.look.x + (dx / d) * 0.5, p.markerY, p.look.z + (dz / d) * 0.5);
    s.scale.setScalar(0.34);
    s.layers.set(1);
    parent.add(s);
    return { p, s, baseY: p.markerY, phase: i * 1.3 };
  });
  return {
    update(t) {
      for (const m of items) {
        m.s.position.y = m.baseY + Math.sin(t * 2.4 + m.phase) * 0.07;
        m.s.material.opacity = m.p.seen ? 0.4 : 1;
      }
    },
  };
}
