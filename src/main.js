import './style.css';
import * as THREE from 'three';
import { createEnv } from './world/env.js';
import { buildWorld, STREET_AT } from './world/index.js';
import { redrawSigns } from './world/kit.js';
import { buildNav } from './nav.js';
import { Player } from './player.js';
import { createNPCs, createMarkers } from './npc.js';
import { ui } from './ui.js';
import { POIS, STR } from './data.js';
import { NPCS } from './npcs.js';
import { QUESTS, CARDS } from './cards.js';
import { getLang, setLang, onLang } from './i18n.js';
import { createFinale } from './finale.js';
import { loadSave, writeSave, clearSave } from './save.js';
import { loadAssets } from './assets.js';
import { bgm } from './sfx.js';

const stage = document.getElementById('stage');
const canvas = document.getElementById('view');

const saved = loadSave();
const ending = saved.ending || {};
if (saved.lang) setLang(saved.lang);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
} catch {
  ui.init({ onReset() {}, onScene() {}, onCam() {} });
  ui.fatal(STR.noWebGL);
  throw new Error('WebGL unavailable');
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// 先把现成的模型、照片贴图和天空加载完,再搭场景
await loadAssets((p) => ui.loading(p * 0.9));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 700);
camera.layers.enable(1); // 第 1 层放天空、浮标、影子:看得见,但鼠标点不到
scene.add(camera);
const env = createEnv(scene, renderer);

// ---- 一整张地图:大院 + 夹道 + 骑楼街 ----
const world = buildWorld();
scene.add(world.root);
env.focus(world.center, world.extent);

// data.js 里骑楼街的人和查看点用的是街道自己的坐标,这里换算到整张地图上
const shift = (o, on) => (on ? { ...o, x: o.x + STREET_AT.x, z: o.z + STREET_AT.z } : o);
const met = new Set(saved.met || []);
const seen = new Set(saved.seen || []);
const done = new Set(saved.done || []);
const cards = new Set(saved.cards || []);
// 若上次在领卡动画中途关闭页面,读档时自动补齐已完成任务对应的卡片
for (const q of done) {
  for (const cid of QUESTS[q]?.cards || []) cards.add(cid);
}
const npcs = createNPCs(world.root, NPCS.map((n) => shift(n, n.scene === 'street')), world.heightAt);
function syncNPCs() {
  npcs.list.forEach((n) => {
    n.met = met.has(n.id);
    n.done = done.has(n.quest);
  });
}
syncNPCs();
npcs.list.forEach((n) => world.addPillar(n.x, n.z, 0.35));
const pois = POIS.map((p) => {
  const s = p.scene === 'street';
  return { ...p, stand: shift(p.stand, s), look: shift(p.look, s), kind: 'poi', seen: seen.has(p.id) };
});
const markers = createMarkers(world.root, pois);
const targets = [...npcs.list, ...pois];
const byId = Object.fromEntries(targets.map((t) => [t.id, t]));
const nav = buildNav(world.bounds, world.isBlocked);
const lookOf = (t) => (t.kind === 'npc' ? t.look3 : t.look);

const player = new Player(camera, canvas, world, nav);
player.locked = () => ui.blocking;
ui.loading(1);
ui.loaded();

// ---- 读档与存档 ----
let introDone = !!saved.introSeen;
{
  // 地图重排过,旧版本存的位置不再可信,只认 v3 的
  const ok = introDone && saved.v === 3 && Array.isArray(saved.pos) && !world.isBlocked(saved.pos[0], saved.pos[1]);
  player.setWorld(world, nav, ok ? { x: saved.pos[0], z: saved.pos[1], yaw: saved.yaw || 0 } : world.places.courtyard);
}

let dirty = false;
function save() {
  if (!introDone) return;
  dirty = false;
  writeSave({
    v: 3, lang: getLang(), introSeen: true, bgm: bgm.enabled,
    ending, met: [...met], seen: [...seen], done: [...done], cards: [...cards],
    pos: [+player.x.toFixed(2), +player.z.toFixed(2)], yaw: +player.yaw.toFixed(3),
  });
}
player.onMove = () => (dirty = true);
setInterval(() => dirty && !ui.blocking && save(), 2000);
addEventListener('pagehide', () => dirty && save());

// 玩家所在的片区:走进大院或骑楼街时报一下地名;右上角的按钮是去另一片的快捷方式
let area = world.areaOf(player.x, player.z) || 'courtyard';
function updateArea() {
  const a = world.areaOf(player.x, player.z);
  if (!a || a === area) return;
  area = a;
  ui.setScene(area);
  if (!ui.blocking) ui.toast(STR.sceneName[area]);
}
function quickTravel() {
  if (ui.blocking) return;
  const to = area === 'courtyard' ? 'street' : 'gate';
  ui.fade(() => {
    player.setWorld(world, nav, world.places[to]);
    ui.setPrompt(null);
    ui.setHover(null);
    updateArea();
    save();
  });
}

// ---- 界面 ----
bgm.init(saved.bgm !== false);
ui.finale = createFinale(ending, save);
ui.init({
  onReset() {
    introDone = false; // 之后不再写档
    clearSave();
    location.reload();
  },
  onScene: quickTravel,
  onCam: () => toggleFly(),
  onBgm() {
    ui.setBgm(bgm.toggle());
    save();
  },
});
ui.setScene(area);
ui.setBgm(bgm.enabled);
ui.setCards(cards);
onLang(() => {
  redrawSigns();
  save();
});
if (introDone) {
  ui.toast(STR.welcomeBack);
} else {
  ui.showIntro(() => {
    introDone = true;
    save();
  });
}

// ---- 自由相机:飞起来看全景,人物留在原地 ----
function toggleFly() {
  if (!ui.blocking) player.toggleFly();
}
player.onMode = (on) => {
  ui.setFly(on);
  ui.setPrompt(null);
  ui.setHover(null);
};
// 自由相机下标出"你在这里"
const pin = new THREE.Group();
const pinCone = new THREE.Mesh(
  new THREE.ConeGeometry(0.42, 1.2, 14),
  new THREE.MeshBasicMaterial({ color: '#ffd24a', toneMapped: false })
);
pinCone.rotation.x = Math.PI;
pinCone.position.y = 0.6;
const pinBall = new THREE.Mesh(
  new THREE.SphereGeometry(0.5, 18, 12),
  new THREE.MeshBasicMaterial({ color: '#c04030', toneMapped: false })
);
pinBall.position.y = 1.55;
pin.add(pinCone, pinBall);
pin.traverse((o) => o.layers.set(1));
pin.visible = false;
scene.add(pin);

// ---- 交互与任务闭环 ----
function finishTalk(npc) {
  npc.talking = false;
  player.lookAt(npc.x, npc.z, 0);
  save();
}

function finishQuest(npc) {
  done.add(npc.quest);
  syncNPCs();
  const reward = (QUESTS[npc.quest]?.cards || []).filter((id) => !cards.has(id));
  save();
  ui.openDialog(npc, {
    lines: npc.thanks,
    onEnd() {
      if (!reward.length) return finishTalk(npc);
      ui.showCards(reward, {
        onEachTaken(id) {
          cards.add(id);
          ui.setCards(cards, true);
          save();
        },
        onAllDone() {
          finishTalk(npc);
          if (CARDS.every(c => cards.has(c.id))) ui.finale.show(true);
        },
      });
    },
  });
}

function startQuest(npc) {
  if (npc.quest === 'slang') {
    ui.openSlang(npc, {
      onComplete: () => finishQuest(npc),
      onCancel: () => finishTalk(npc),
    });
  } else {
    ui.openGame(npc.quest, {
      onWin: () => {
        if (npc.quest === 'opera') {
          ui.openVideo('opera', {
            title: STR.operaVideoTitle,
            onEnd: () => finishQuest(npc),
          });
        } else {
          finishQuest(npc);
        }
      },
      onCancel: () => finishTalk(npc),
    });
  }
}

function interact(t) {
  ui.setPrompt(null);
  ui.setHover(null);
  const l = lookOf(t);
  if (t.kind === 'npc') {
    // 第一人称下 NPC 就站在面前:略微低头,让整张立绘露在对话框上方
    player.lookAt(l.x, l.z, -0.27);
    t.talking = true;
    const firstTime = !met.has(t.id);
    met.add(t.id);
    t.met = true;

    if (!done.has(t.quest)) {
      ui.openDialog(t, {
        lines: firstTime ? [...t.intro, ...t.ask] : t.ask,
        endChoice: {
          primary: t.quest === 'slang' ? STR.agree : STR.help,
          secondary: STR.later,
          onPrimary: () => startQuest(t),
          onSecondary: () => finishTalk(t),
        },
        onEnd: () => finishTalk(t),
      });
    } else {
      ui.openDialog(t, {
        lines: firstTime ? [...t.intro, ...t.again] : t.again,
        endChoice: {
          primary: STR.bye,
          secondary: STR.replay,
          highlightPrimary: false,
          onPrimary: () => finishTalk(t),
          onSecondary: () => startQuest(t),
        },
        onEnd: () => finishTalk(t),
      });
    }
  } else {
    // 看向查看点:高处的招牌、窗子要抬头
    const d = Math.hypot(l.x - player.x, l.z - player.z) || 1;
    player.lookAt(l.x, l.z, Math.max(-0.3, Math.min(0.55, Math.atan2(l.y - player.gy - 1.62, d))));
    t.seen = true;
    seen.add(t.id);
    save();
    ui.openInfo(t);
  }
}

const distTo = (t) => {
  const l = lookOf(t);
  return Math.hypot(l.x - player.x, l.z - player.z);
};

// 点到远处的目标:先走过去,到了再触发
function approach(t) {
  if (distTo(t) <= t.range) return interact(t);
  const l = lookOf(t);
  let tx, tz;
  if (t.kind === 'npc') {
    const dx = player.x - t.x, dz = player.z - t.z, d = Math.hypot(dx, dz) || 1;
    tx = t.x + (dx / d) * 2.3;
    tz = t.z + (dz / d) * 2.3;
  } else {
    ({ x: tx, z: tz } = t.stand);
  }
  player.walkTo(tx, tz, {
    stop: { x: l.x, z: l.z, dist: t.kind === 'npc' ? 2.5 : 0 },
    onArrive: () => distTo(t) <= t.range + 0.6 && interact(t),
  });
}

// 鼠标拾取:只认第一个被射线打到的物体,避免隔着墙点到东西
const ray = new THREE.Raycaster();
ray.far = 90;
const ndc = new THREE.Vector2();
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(world.root.children, true)[0];
  if (!hit) return null;
  for (let o = hit.object; o; o = o.parent) {
    if (o.userData.interactId) return { target: byId[o.userData.interactId] };
    if (o.userData.ground) return { ground: hit.point };
  }
  return {};
}

// 点地面时的落点圈
const ringMat = new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0, depthWrite: false });
const clickRing = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 28), ringMat);
clickRing.rotation.x = -Math.PI / 2;
clickRing.layers.set(1);
scene.add(clickRing);

player.onClick = (e) => {
  if (player.flying) return; // 自由相机下只看不走
  const p = pick(e);
  if (!p) return;
  if (p.target) return approach(p.target);
  if (p.ground && player.walkTo(p.ground.x, p.ground.z)) {
    clickRing.position.set(p.ground.x, p.ground.y + 0.03, p.ground.z);
    ringMat.opacity = 0.95;
  }
};

player.onHover = (e) => {
  const t = pick(e)?.target;
  canvas.classList.toggle('pointing', !!t);
  if (!t) return ui.setHover(null);
  const r = stage.getBoundingClientRect();
  ui.setHover(t, e.clientX - r.left, e.clientY - r.top);
};
canvas.addEventListener('pointerleave', () => ui.setHover(null));

// 走近并面向目标时,下方出现"空格 对话/查看"
let focus = null;
function updateFocus() {
  if (ui.blocking || player.flying) return ui.setPrompt((focus = null));
  const f = player.forward;
  let best = null, bd = Infinity;
  for (const t of targets) {
    const l = lookOf(t);
    const dx = l.x - player.x, dz = l.z - player.z, d = Math.hypot(dx, dz);
    if (d > t.range || (dx * f.x + dz * f.z) / (d || 1) < 0.35) continue;
    if (d < bd) (bd = d), (best = t);
  }
  ui.setPrompt((focus = best));
}

// 注意:这个监听要在 ui.init 之后注册。界面先处理空格(翻对话),
// 处理过的事件会被 preventDefault,这里就不再重复触发交互。
addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.repeat || ui.blocking) return;
  if ((e.key === ' ' || e.key === 'Enter') && focus) {
    e.preventDefault();
    interact(focus);
  } else if (e.key === 'f' || e.key === 'F' || (e.key === 'Escape' && player.flying)) {
    toggleFly();
  }
});

// ---- 16:9 舞台,窗口缩放时等比适配 ----
function fit() {
  let w = innerWidth, h = (w * 9) / 16;
  if (h > innerHeight) {
    h = innerHeight;
    w = (h * 16) / 9;
  }
  stage.style.width = w + 'px';
  stage.style.height = h + 'px';
  document.documentElement.style.fontSize = w / 100 + 'px'; // 1rem = 舞台宽度的 1%
  renderer.setSize(w, h, false);
}
addEventListener('resize', fit);
fit();

// ---- 主循环 ----
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (ui.finale?.open) return;
  const t = clock.elapsedTime;
  player.update(dt);
  if (!player.flying) updateArea();
  npcs.update(t, camera, player.flying);
  markers.update(t);
  for (const a of world.animated) a.update(t);
  pin.visible = player.flying;
  if (pin.visible) pin.position.set(player.x, player.gy + 2.3 + Math.sin(t * 2.5) * 0.15, player.z);
  updateFocus();
  if (ringMat.opacity > 0) {
    ringMat.opacity = Math.max(0, ringMat.opacity - dt * 1.6);
    clickRing.scale.setScalar(1 + (1 - ringMat.opacity) * 0.8);
  }
  renderer.render(scene, camera);
});

// 调试用:在控制台里可以直接查看和操纵
window.__game = { player, world, npcs, pois, nav, ui, scene, camera, renderer, done, cards, interact, bgm };
