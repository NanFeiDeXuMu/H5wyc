// 八个轻交互小游戏:每个不超过十秒,只用拖拽、点选、连续点按或方向键,不做失败惩罚。
// 每个小游戏返回 { refresh(), cleanup() },支持弹窗打开期间实时切换中/英/粤三语。
import { tr } from './i18n.js';
import { ART, ICON } from './art.js';
import { sfx, bgm, voice } from './sfx.js';

const L = (zh, en, yue) => ({ zh, en, yue });

// 通用拖拽助手:按住元素拖动,松手时传回指针坐标(clientX, clientY),不留残留监听。
function makeDraggable(el, { onStart, onMove, onDrop, onClick }) {
  let drag = null;
  const down = (e) => {
    if (e.button !== 0 || el.dataset.locked === '1') return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: e.clientX - r.left,
      oy: e.clientY - r.top,
      w: r.width,
      h: r.height,
      moved: false,
      ghost: null,
    };
    try { el.setPointerCapture(e.pointerId); } catch {}
  };
  const move = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) {
      drag.moved = true;
      const g = el.cloneNode(true);
      g.classList.add('drag-ghost');
      g.style.width = drag.w + 'px';
      g.style.height = drag.h + 'px';
      document.body.appendChild(g);
      drag.ghost = g;
      el.classList.add('dragging-src');
      onStart?.();
    }
    if (drag.ghost) {
      drag.ghost.style.left = e.clientX - drag.ox + 'px';
      drag.ghost.style.top = e.clientY - drag.oy + 'px';
      onMove?.(e.clientX, e.clientY);
    }
  };
  const end = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (d.ghost) d.ghost.remove();
    el.classList.remove('dragging-src');
    if (d.moved) {
      if (e.type === 'pointerup') onDrop?.(e.clientX, e.clientY);
    } else if (e.type === 'pointerup') {
      onClick?.();
    }
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  return () => {
    if (drag?.ghost) drag.ghost.remove();
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', end);
    el.removeEventListener('pointercancel', end);
  };
}

// =========================================================================
// 1. 鸡公福:拖拽橄榄到竹匾摆满
// =========================================================================
const OLIVES_STR = {
  title: L('晒鸡公榄', 'Dry the Preserved Olive Snack (Jigong Lan)', '晒鸡公榄'),
  tip: L('把左边的橄榄拖进竹匾里摆满', 'Drag all 6 olives onto the bamboo tray', '将左边啲榄拖入竹匾摆满'),
  basket: L('刚腌好的橄榄', 'Freshly cured olives', '啱腌好嘅榄'),
  done: L('摆满啦,晒出好味道!', 'All neatly arranged!', '摆满晒,好齐整!'),
};

function mountOlives(stage, { setTip, done }) {
  const SLOTS = [
    [50, 26], [71, 39], [71, 63],
    [50, 75], [29, 63], [29, 39],
  ];
  const filled = Array(SLOTS.length).fill(false);
  let count = 0;
  let finished = false;
  const cleanups = [];

  stage.innerHTML = `
    <div class="mg-olives">
      <div class="mg-olives-left">
        <div class="mg-sublabel" data-k="basket"></div>
        <div class="mg-olive-pile">
          ${SLOTS.map((_, i) => `<div class="mg-olive-item" data-i="${i}">${ICON.olive}</div>`).join('')}
        </div>
        <div class="mg-counter" id="mgOliveCount">0 / ${SLOTS.length}</div>
      </div>
      <div class="mg-tray-wrap">
        <div class="mg-tray" id="mgTray">
          ${ICON.tray}
          ${SLOTS.map(([x, y], i) => `<div class="mg-olive-slot" data-s="${i}" style="left:${x}%;top:${y}%"></div>`).join('')}
        </div>
        <div class="mg-msg" id="mgOliveMsg"></div>
      </div>
    </div>
  `;

  const tray = stage.querySelector('#mgTray');
  const countEl = stage.querySelector('#mgOliveCount');
  const msgEl = stage.querySelector('#mgOliveMsg');
  const slots = [...stage.querySelectorAll('.mg-olive-slot')];

  const insideTray = (cx, cy) => {
    const r = tray.getBoundingClientRect();
    const dx = cx - (r.left + r.width / 2);
    const dy = cy - (r.top + r.height / 2);
    return Math.hypot(dx, dy) <= r.width * 0.54;
  };

  function placeOlive(itemEl, cx, cy) {
    if (finished || itemEl.dataset.locked === '1') return;
    const r = tray.getBoundingClientRect();
    let best = -1, bestD = Infinity;
    slots.forEach((s, idx) => {
      if (filled[idx]) return;
      if (cx == null) {
        if (best === -1) best = idx;
        return;
      }
      const sr = s.getBoundingClientRect();
      const d = Math.hypot(cx - (sr.left + sr.width / 2), cy - (sr.top + sr.height / 2));
      if (d < bestD) { bestD = d; best = idx; }
    });
    if (best === -1) return;
    filled[best] = true;
    count++;
    itemEl.dataset.locked = '1';
    itemEl.classList.add('used');
    const slot = slots[best];
    slot.classList.add('filled');
    slot.innerHTML = ICON.olive;
    countEl.textContent = `${count} / ${SLOTS.length}`;
    sfx.pop();
    if (count >= SLOTS.length) {
      finished = true;
      tray.classList.add('complete');
      msgEl.textContent = tr(OLIVES_STR.done);
      sfx.win();
      const t = setTimeout(() => done(), 500);
      cleanups.push(() => clearTimeout(t));
    }
    return r;
  }

  stage.querySelectorAll('.mg-olive-item').forEach((el) => {
    cleanups.push(
      makeDraggable(el, {
        onMove(cx, cy) {
          tray.classList.toggle('hot', insideTray(cx, cy));
        },
        onDrop(cx, cy) {
          tray.classList.remove('hot');
          if (insideTray(cx, cy)) placeOlive(el, cx, cy);
          else sfx.no();
        },
        onClick() {
          // 也支持轻点放入,照顾触控板体验
          placeOlive(el, null, null);
        },
      })
    );
  });

  const refresh = () => {
    setTip(OLIVES_STR.tip);
    stage.querySelector('[data-k="basket"]').textContent = tr(OLIVES_STR.basket);
    if (finished) msgEl.textContent = tr(OLIVES_STR.done);
  };
  refresh();

  return {
    refresh,
    cleanup() { cleanups.forEach((fn) => fn()); },
  };
}

// =========================================================================
// 2. 包租公:按住鼠标左右擦满洲窗,擦净污渍
// =========================================================================
const WINDOW_STR = {
  title: L('擦亮满洲窗', 'Wipe the Manchu Window', '抹干净满洲窗'),
  tip: L('按住鼠标在窗面上左右擦拭,擦净灰尘', 'Hold and rub across the glass to wipe away the dust', '揿住鼠标喺窗面左右抹,抹走啲尘'),
  clean: L('洁净度', 'Clean', '干净程度'),
  done: L('彩玻透亮啦!', 'Sparkling clean!', '彩色玻璃光晒喇!'),
};

function mountWindow(stage, { setTip, done }) {
  const CW = 300, CH = 300;
  // 玻璃窗在 0..120 坐标系中的位置是 x:20..100, y:8..112 -> 换算到 300x300
  const GX0 = 54, GX1 = 246, GY0 = 24, GY1 = 276;
  const COLS = 10, ROWS = 12;
  const wiped = new Uint8Array(COLS * ROWS);
  let wipedCount = 0;
  let pct = 0;
  let finished = false;
  let down = false;
  let lastPt = null;
  let lastSfx = 0;
  let timer = 0;

  stage.innerHTML = `
    <div class="mg-window">
      <div class="mg-win-frame" id="mgWinFrame">
        <div class="mg-win-art">${ART.window}</div>
        <canvas class="mg-win-dust" id="mgWinCanvas" width="${CW}" height="${CH}"></canvas>
        <div class="mg-win-shine" id="mgWinShine"></div>
      </div>
      <div class="mg-bar-wrap">
        <div class="mg-bar-head">
          <span data-k="clean"></span>
          <span id="mgWinPct">0%</span>
        </div>
        <div class="mg-bar"><div class="mg-bar-fill" id="mgWinFill"></div></div>
        <div class="mg-msg" id="mgWinMsg"></div>
      </div>
    </div>
  `;

  const canvas = stage.querySelector('#mgWinCanvas');
  const ctx = canvas.getContext('2d');
  const fillEl = stage.querySelector('#mgWinFill');
  const pctEl = stage.querySelector('#mgWinPct');
  const msgEl = stage.querySelector('#mgWinMsg');
  const shineEl = stage.querySelector('#mgWinShine');

  // 画一层蒙灰 + 尘渍 + 角落蛛丝
  ctx.fillStyle = 'rgba(104, 86, 62, 0.86)';
  ctx.fillRect(0, 0, CW, CH);
  const smudges = [
    [95, 80, 48], [205, 110, 56], [130, 190, 54], [210, 225, 44], [150, 130, 62],
  ];
  smudges.forEach(([x, y, r]) => {
    const gr = ctx.createRadialGradient(x, y, 4, x, y, r);
    gr.addColorStop(0, 'rgba(66, 52, 34, 0.55)');
    gr.addColorStop(1, 'rgba(66, 52, 34, 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = 'rgba(235, 225, 200, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    ctx.arc(54, 24, i * 16, 0, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(246, 24, i * 14, Math.PI / 2, Math.PI);
    ctx.stroke();
  }

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * CW,
      y: ((e.clientY - r.top) / r.height) * CH,
    };
  }

  function eraseDot(x, y) {
    const R = 36;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const gr = ctx.createRadialGradient(x, y, R * 0.35, x, y, R);
    gr.addColorStop(0, 'rgba(0,0,0,1)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const cw = (GX1 - GX0) / COLS;
    const ch = (GY1 - GY0) / ROWS;
    for (let row = 0; row < ROWS; row++) {
      const cy = GY0 + (row + 0.5) * ch;
      if (Math.abs(cy - y) > R * 0.92) continue;
      for (let col = 0; col < COLS; col++) {
        const idx = row * COLS + col;
        if (wiped[idx]) continue;
        const cx = GX0 + (col + 0.5) * cw;
        if (Math.hypot(cx - x, cy - y) <= R * 0.92) {
          wiped[idx] = 1;
          wipedCount++;
        }
      }
    }
  }

  function wipeTo(pt) {
    if (finished) return;
    const prev = lastPt || pt;
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    const steps = Math.max(1, Math.ceil(dist / 12));
    for (let i = 1; i <= steps; i++) {
      const k = i / steps;
      eraseDot(prev.x + (pt.x - prev.x) * k, prev.y + (pt.y - prev.y) * k);
    }
    lastPt = pt;
    const now = performance.now();
    if (now - lastSfx > 140 && dist > 3) {
      lastSfx = now;
      sfx.scrub();
    }
    // 擦到 76% 实际格数就算 100%,避免死抠边角
    pct = Math.min(100, Math.round((wipedCount / (COLS * ROWS * 0.76)) * 100));
    fillEl.style.width = pct + '%';
    pctEl.textContent = pct + '%';
    if (pct >= 100) {
      finished = true;
      down = false;
      canvas.style.opacity = '0';
      shineEl.classList.add('on');
      msgEl.textContent = tr(WINDOW_STR.done);
      sfx.win();
      timer = setTimeout(() => done(), 580);
    }
  }

  const onDown = (e) => {
    if (finished || e.button !== 0) return;
    e.preventDefault();
    down = true;
    lastPt = null;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    wipeTo(toCanvas(e));
  };
  const onMove = (e) => {
    if (!down || finished) return;
    wipeTo(toCanvas(e));
  };
  const onUp = () => {
    down = false;
    lastPt = null;
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const refresh = () => {
    setTip(WINDOW_STR.tip);
    stage.querySelector('[data-k="clean"]').textContent = tr(WINDOW_STR.clean);
    if (finished) msgEl.textContent = tr(WINDOW_STR.done);
  };
  refresh();

  return {
    refresh,
    cleanup() {
      clearTimeout(timer);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    },
  };
}

// =========================================================================
// 3. 包租婆:按节奏敲三下锣鼓,再跟唱一句粤剧
// =========================================================================
const OPERA_STR = {
  title: L('大院戏台 · 粤剧', 'Courtyard Compound Stage · Cantonese Opera', '大院戏台 · 粤剧'),
  tipDrum: L('等金圈缩到鼓边时点击大鼓(或按空格),敲响三下', 'Click the drum (or Space) 3 times as the golden ring meets the rim', '等金圈缩到鼓边嗰阵点大鼓(或者按空格),敲响三下'),
  tipSing: L('按顺序点击唱词(或按空格),跟唱这句粤剧', 'Click each word in order (or press Space) to sing along', '按顺序点唱词(或者按空格),跟唱呢句粤剧'),
  good: L('好拍!', 'Nice beat!', '好拍!'),
  off: L('跟紧金圈节奏再敲一下~', 'Follow the golden ring and try again!', '跟紧金圈节奏再敲多下~'),
  sub: L('《帝女花》经典唱句', 'Classic line from "The Floral Princess"', '《帝女花》经典唱句'),
  gloss: L('“落花满天蔽月光”', '"Fallen blossoms fill the sky, veiling the moonlight"', '“落花满天蔽月光”'),
  done: L('好戏开锣,唱得真靓!', 'Bravo! Beautifully sung!', '好戏开锣,唱得真系靓!'),
};
const OPERA_LINE = [
  { text: '落', jp: 'lok6', voice: 'opera_luo' },
  { text: '花', jp: 'faa1', voice: 'opera_hua' },
  { text: '满天', jp: 'mun5 tin1', voice: 'opera_mantian' },
  { text: '蔽月光', jp: 'bai3 jyut6 gwong1', voice: 'opera_biyueguang' },
];

function mountOpera(stage, { setTip, done }) {
  let phase = 'drum'; // 'drum' | 'sing' | 'done'
  let hits = 0;
  let sung = 0;
  let raf = 0;
  let timer = 0;
  const BEAT_MS = 950;
  let startT = performance.now();
  let lastBeatIdx = -1;
  let lastHitT = 0;

  bgm.suspend('opera', true);

  stage.innerHTML = `
    <div class="mg-opera">
      <div class="mg-opera-drum" id="mgOpDrum">
        <div class="mg-drum-stage">
          <div class="mg-beat-ring" id="mgBeatRing"></div>
          <button class="mg-drum-btn" id="mgDrumBtn" type="button">${ICON.drum}</button>
        </div>
        <div class="mg-dots" id="mgOpDots">
          <span></span><span></span><span></span>
        </div>
        <div class="mg-msg" id="mgOpMsg"></div>
      </div>
      <div class="mg-opera-sing" id="mgOpSing" hidden>
        <div class="mg-sublabel" data-k="sub"></div>
        <div class="mg-lyric-row" id="mgLyricRow">
          ${OPERA_LINE.map((item, i) => `
            <button class="mg-lyric-tile${i === 0 ? ' next' : ''}" data-i="${i}" type="button">
              <span class="ch">${item.text}</span>
              <span class="jp">${item.jp}</span>
            </button>
          `).join('')}
        </div>
        <div class="mg-lyric-gloss" data-k="gloss"></div>
        <div class="mg-msg" id="mgOpSingMsg"></div>
      </div>
    </div>
  `;

  const drumWrap = stage.querySelector('#mgOpDrum');
  const singWrap = stage.querySelector('#mgOpSing');
  const ring = stage.querySelector('#mgBeatRing');
  const drumBtn = stage.querySelector('#mgDrumBtn');
  const dots = [...stage.querySelectorAll('#mgOpDots span')];
  const msgEl = stage.querySelector('#mgOpMsg');
  const singMsgEl = stage.querySelector('#mgOpSingMsg');
  const tiles = [...stage.querySelectorAll('.mg-lyric-tile')];

  function beatProgress(now) {
    return ((now - startT) % BEAT_MS) / BEAT_MS;
  }

  function loop(now) {
    if (phase !== 'drum') return;
    const elapsed = now - startT;
    const beatIdx = Math.floor(elapsed / BEAT_MS);
    if (beatIdx !== lastBeatIdx) {
      lastBeatIdx = beatIdx;
      sfx.tick();
    }
    const p = (elapsed % BEAT_MS) / BEAT_MS; // 0 时正好合拍,随后从大缩到小
    const scale = 1.48 - p * 0.48;
    const onBeat = p >= 0.68 || p <= 0.28;
    ring.style.transform = `scale(${scale.toFixed(3)})`;
    ring.classList.toggle('hot', onBeat);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function hitDrum() {
    if (phase !== 'drum') return;
    const now = performance.now();
    if (now - lastHitT < 240) return;
    const p = beatProgress(now);
    const ok = p >= 0.65 || p <= 0.33;
    drumBtn.classList.remove('hit');
    void drumBtn.offsetWidth;
    drumBtn.classList.add('hit');
    if (ok) {
      lastHitT = now;
      sfx.drum();
      dots[hits].classList.add('on');
      hits++;
      msgEl.textContent = tr(OPERA_STR.good);
      if (hits >= 3) {
        phase = 'transition';
        cancelAnimationFrame(raf);
        timer = setTimeout(() => {
          phase = 'sing';
          drumWrap.hidden = true;
          singWrap.hidden = false;
          refresh();
        }, 480);
      }
    } else {
      sfx.no();
      msgEl.textContent = tr(OPERA_STR.off);
    }
  }

  function singAt(idx) {
    if (phase !== 'sing') return;
    if (idx !== sung) {
      tiles[sung]?.classList.remove('nudge');
      void tiles[sung]?.offsetWidth;
      tiles[sung]?.classList.add('nudge');
      sfx.no();
      return;
    }
    const tile = tiles[idx];
    const item = OPERA_LINE[idx];
    tile.classList.remove('next');
    tile.classList.add('sung', 'singing');
    sung++;
    const isLast = sung >= tiles.length;
    if (!isLast) {
      tiles[sung].classList.add('next');
      voice.play(item.voice, {
        onEnd: () => tile.classList.remove('singing'),
      });
    } else {
      phase = 'done';
      singMsgEl.textContent = tr(OPERA_STR.done);
      let completed = false;
      const finish = () => {
        if (completed) return;
        completed = true;
        clearTimeout(timer);
        tile.classList.remove('singing');
        done();
      };
      // 等最后一句“蔽月光”唱完再进入粤剧视频,同时加兜底定时避免异常卡住
      timer = setTimeout(finish, 4200);
      voice.play(item.voice, {
        onEnd: () => {
          clearTimeout(timer);
          timer = setTimeout(finish, 260);
        },
      });
    }
  }

  drumBtn.addEventListener('click', hitDrum);
  tiles.forEach((t, i) => t.addEventListener('click', () => singAt(i)));

  const onKey = (e) => {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (phase === 'drum') hitDrum();
      else if (phase === 'sing') singAt(sung);
    }
  };
  addEventListener('keydown', onKey);

  const refresh = () => {
    setTip(phase === 'drum' || phase === 'transition' ? OPERA_STR.tipDrum : OPERA_STR.tipSing);
    stage.querySelector('[data-k="sub"]').textContent = tr(OPERA_STR.sub);
    stage.querySelector('[data-k="gloss"]').textContent = tr(OPERA_STR.gloss);
    if (phase === 'done') singMsgEl.textContent = tr(OPERA_STR.done);
  };
  refresh();

  return {
    refresh,
    cleanup() {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      removeEventListener('keydown', onKey);
      voice.stop();
      // 延后一个微任务再恢复 BGM:若紧接着进入粤剧视频,不会在切换瞬间闪出半拍 BGM
      queueMicrotask(() => bgm.suspend('opera', false));
    },
  };
}

// =========================================================================
// 4. 兰姨、瑞叔:连续点按搓洗旗袍,再拖熨斗过旗袍褶皱
// =========================================================================
const QIPAO_STR = {
  title: L('瑞记洗熨 · 旗袍', "Rui’s Tailor & Laundry · Cheongsam", '瑞记洗烫 · 旗袍'),
  tipWash: L('连续点击旗袍(或按空格),把污渍搓洗干净', 'Tap the cheongsam repeatedly (or Space) to scrub it clean', '连续点件旗袍(或者按空格),搓走啲污渍'),
  tipIron: L('按住拖曳老式炭熨斗,滑过旗袍上的四处褶皱', 'Drag the charcoal iron over all 4 creases on the cheongsam to press them flat', '揿住拖个炭烫斗,滑过旗袍上面四处折痕'),
  washBtn: L('点此搓洗', 'Scrub!', '点呢度搓洗'),
  washed: L('洗干净啦!接着用炭熨斗熨平', 'Sparkling clean! Now press the creases with the charcoal iron', '洗干净喇!跟住用炭烫斗烫平'),
  done: L('平平整整,像新的一样!', 'Smooth and crisp as new!', '平平直直,好似新嘅一样!'),
};

function mountQipao(stage, { setTip, done }) {
  const TARGET_TAPS = 8;
  const CREASES = [
    [50, 32], [44, 52], [58, 66], [46, 80],
  ];
  let phase = 'wash'; // 'wash' | 'iron' | 'done'
  let taps = 0;
  let ironed = 0;
  let timer = 0;
  const cleanups = [];

  stage.innerHTML = `
    <div class="mg-qipao">
      <div class="mg-qp-wash" id="mgQpWash">
        <div class="mg-tub" id="mgTub" role="button" tabindex="0">
          <div class="mg-tub-garment" id="mgTubQipao">
            ${ART.qipao}
            <div class="mg-stains" id="mgStains">
              <span style="left:42%;top:44%"></span>
              <span style="left:58%;top:62%"></span>
              <span style="left:46%;top:74%"></span>
            </div>
          </div>
          <div class="mg-foam-layer" id="mgFoam"></div>
        </div>
        <div class="mg-bar-wrap">
          <div class="mg-bar-head">
            <span data-k="washBtn"></span>
            <span id="mgWashCount">0 / ${TARGET_TAPS}</span>
          </div>
          <div class="mg-bar"><div class="mg-bar-fill" id="mgWashFill"></div></div>
          <div class="mg-msg" id="mgWashMsg"></div>
        </div>
      </div>

      <div class="mg-qp-iron" id="mgQpIron" hidden>
        <div class="mg-board" id="mgBoard">
          <div class="mg-board-garment" id="mgBoardQipao">
            ${ART.qipao}
            ${CREASES.map(([x, y], i) => `<div class="mg-crease" data-c="${i}" style="left:${x}%;top:${y}%">${ICON.crease}</div>`).join('')}
          </div>
          <div class="mg-iron-tool" id="mgIronTool">${ICON.iron}</div>
          <div class="mg-steam-layer" id="mgSteam"></div>
        </div>
        <div class="mg-counter" id="mgIronCount">0 / ${CREASES.length}</div>
        <div class="mg-msg" id="mgIronMsg"></div>
      </div>
    </div>
  `;

  const washWrap = stage.querySelector('#mgQpWash');
  const ironWrap = stage.querySelector('#mgQpIron');
  const tub = stage.querySelector('#mgTub');
  const tubGarment = stage.querySelector('#mgTubQipao');
  const stains = stage.querySelector('#mgStains');
  const foam = stage.querySelector('#mgFoam');
  const washCountEl = stage.querySelector('#mgWashCount');
  const washFill = stage.querySelector('#mgWashFill');
  const washMsg = stage.querySelector('#mgWashMsg');

  const board = stage.querySelector('#mgBoard');
  const ironTool = stage.querySelector('#mgIronTool');
  const steamLayer = stage.querySelector('#mgSteam');
  const ironCountEl = stage.querySelector('#mgIronCount');
  const ironMsg = stage.querySelector('#mgIronMsg');
  const creaseEls = [...stage.querySelectorAll('.mg-crease')];

  function spawnFoam() {
    for (let i = 0; i < 3; i++) {
      const b = document.createElement('span');
      b.className = 'mg-bubble';
      b.style.left = 28 + Math.random() * 44 + '%';
      b.style.top = 28 + Math.random() * 44 + '%';
      foam.appendChild(b);
      const t = setTimeout(() => b.remove(), 550);
      cleanups.push(() => clearTimeout(t));
    }
  }

  function scrub() {
    if (phase !== 'wash') return;
    taps++;
    tubGarment.classList.remove('jiggle');
    void tubGarment.offsetWidth;
    tubGarment.classList.add('jiggle');
    spawnFoam();
    sfx.scrub();
    if (taps === 1 || taps === 4 || taps === TARGET_TAPS) sfx.splash();
    const ratio = Math.min(1, taps / TARGET_TAPS);
    stains.style.opacity = String(Math.max(0, 1 - ratio));
    washFill.style.width = Math.round(ratio * 100) + '%';
    washCountEl.textContent = `${Math.min(taps, TARGET_TAPS)} / ${TARGET_TAPS}`;
    if (taps >= TARGET_TAPS) {
      phase = 'transition';
      washMsg.textContent = tr(QIPAO_STR.washed);
      sfx.ok();
      timer = setTimeout(() => {
        phase = 'iron';
        washWrap.hidden = true;
        ironWrap.hidden = false;
        refresh();
      }, 580);
    }
  }

  tub.addEventListener('click', scrub);
  const onKey = (e) => {
    if (e.repeat || phase !== 'wash') return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      scrub();
    }
  };
  addEventListener('keydown', onKey);
  cleanups.push(() => removeEventListener('keydown', onKey));

  // 熨斗自由拖动逻辑:直接移动熨斗本体,碰到褶皱即熨平
  let dragIron = null;
  function checkCreases(cx, cy) {
    if (phase !== 'iron') return;
    const br = board.getBoundingClientRect();
    creaseEls.forEach((c) => {
      if (c.dataset.flat === '1') return;
      const cr = c.getBoundingClientRect();
      const d = Math.hypot(cx - (cr.left + cr.width / 2), cy - (cr.top + cr.height / 2));
      if (d < Math.max(cr.width, cr.height) * 0.85) {
        c.dataset.flat = '1';
        c.classList.add('flat');
        ironed++;
        ironCountEl.textContent = `${ironed} / ${CREASES.length}`;
        sfx.steam();
        const puff = document.createElement('span');
        puff.className = 'mg-steam-puff';
        puff.style.left = ((cr.left + cr.width / 2 - br.left) / br.width) * 100 + '%';
        puff.style.top = ((cr.top + cr.height / 2 - br.top) / br.height) * 100 + '%';
        steamLayer.appendChild(puff);
        const t = setTimeout(() => puff.remove(), 650);
        cleanups.push(() => clearTimeout(t));
        if (ironed >= CREASES.length) {
          phase = 'done';
          ironMsg.textContent = tr(QIPAO_STR.done);
          sfx.win();
          timer = setTimeout(() => done(), 560);
        }
      }
    });
  }

  const ironDown = (e) => {
    if (phase !== 'iron' || e.button !== 0) return;
    e.preventDefault();
    const br = board.getBoundingClientRect();
    const ir = ironTool.getBoundingClientRect();
    dragIron = { id: e.pointerId, ox: e.clientX - ir.left, oy: e.clientY - ir.top, br };
    ironTool.classList.add('active');
    try { ironTool.setPointerCapture(e.pointerId); } catch {}
  };
  const ironMove = (e) => {
    if (!dragIron || e.pointerId !== dragIron.id) return;
    const br = board.getBoundingClientRect();
    const ir = ironTool.getBoundingClientRect();
    const x = Math.max(0, Math.min(br.width - ir.width, e.clientX - br.left - dragIron.ox));
    const y = Math.max(0, Math.min(br.height - ir.height, e.clientY - br.top - dragIron.oy));
    ironTool.style.left = (x / br.width) * 100 + '%';
    ironTool.style.top = (y / br.height) * 100 + '%';
    ironTool.style.right = 'auto';
    checkCreases(br.left + x + ir.width / 2, br.top + y + ir.height * 0.65);
  };
  const ironUp = (e) => {
    if (!dragIron || e.pointerId !== dragIron.id) return;
    dragIron = null;
    ironTool.classList.remove('active');
  };
  ironTool.addEventListener('pointerdown', ironDown);
  ironTool.addEventListener('pointermove', ironMove);
  ironTool.addEventListener('pointerup', ironUp);
  ironTool.addEventListener('pointercancel', ironUp);
  cleanups.push(() => {
    ironTool.removeEventListener('pointerdown', ironDown);
    ironTool.removeEventListener('pointermove', ironMove);
    ironTool.removeEventListener('pointerup', ironUp);
    ironTool.removeEventListener('pointercancel', ironUp);
  });

  const refresh = () => {
    setTip(phase === 'wash' || phase === 'transition' ? QIPAO_STR.tipWash : QIPAO_STR.tipIron);
    stage.querySelector('[data-k="washBtn"]').textContent = tr(QIPAO_STR.washBtn);
    if (phase === 'transition') washMsg.textContent = tr(QIPAO_STR.washed);
    if (phase === 'done') ironMsg.textContent = tr(QIPAO_STR.done);
  };
  refresh();

  return {
    refresh,
    cleanup() {
      clearTimeout(timer);
      cleanups.forEach((fn) => fn());
    },
  };
}

// =========================================================================
// 5. 金医生:把四味药材拖进对应的百子柜抽屉
// =========================================================================
const HERBS_DATA = [
  { id: 'jyh', name: L('金银花', 'Honeysuckle', '金银花'), note: L('清热解毒', 'Clears heat', '清热解毒') },
  { id: 'jh', name: L('菊花', 'Chrysanthemum', '菊花'), note: L('疏风明目', 'Soothes & cools', '清肝明目') },
  { id: 'xkc', name: L('夏枯草', 'Self-heal', '夏枯草'), note: L('清火祛湿', 'Dispels dampness', '清火祛湿') },
  { id: 'gc', name: L('甘草', 'Licorice', '甘草'), note: L('调和诸药', 'Harmonises', '调和药性') },
];
const HERBS_STR = {
  title: L('惠民诊所 · 分药入柜', 'Huimin Clinic · Sort the Herbal Medicine', '惠民诊所 · 执药入柜'),
  tip: L('把下方药材拖进对应名字的药柜抽屉(也可以先点药材再点抽屉)', 'Drag each herbal medicine into its matching drawer (or click the medicine, then the drawer)', '将下面药材拖入对应药名嘅柜桶(亦可以先点药材再点柜桶)'),
  wrong: L('放错抽屉啦,再看一眼药名~', 'Wrong drawer — check the label!', '放错柜桶喇,再睇清楚个名~'),
  done: L('四味凉茶药材全都归位啦!', 'All four herbal medicines for herbal tea neatly stored!', '四味凉茶药材全部归位喇!'),
};

function mountHerbs(stage, { setTip, done }) {
  const order = ['xkc', 'jyh', 'gc', 'jh'];
  let placed = 0;
  let selected = null;
  let finished = false;
  const cleanups = [];

  stage.innerHTML = `
    <div class="mg-herbs">
      <div class="mg-cabinet">
        ${HERBS_DATA.map((h) => `
          <div class="mg-drawer" data-id="${h.id}">
            <div class="mg-drawer-label" data-n="${h.id}"></div>
            <div class="mg-drawer-note" data-d="${h.id}"></div>
            <div class="mg-drawer-pull"></div>
            <div class="mg-drawer-done">${ICON.herbs[h.id]}</div>
          </div>
        `).join('')}
      </div>
      <div class="mg-herb-tray">
        ${order.map((id) => `
          <div class="mg-herb-card" data-id="${id}">
            <div class="mg-herb-icon">${ICON.herbs[id]}</div>
            <div class="mg-herb-name" data-hn="${id}"></div>
          </div>
        `).join('')}
      </div>
      <div class="mg-msg" id="mgHerbMsg"></div>
    </div>
  `;

  const drawers = [...stage.querySelectorAll('.mg-drawer')];
  const cards = [...stage.querySelectorAll('.mg-herb-card')];
  const msgEl = stage.querySelector('#mgHerbMsg');

  const drawerAt = (cx, cy) =>
    drawers.find((d) => {
      const r = d.getBoundingClientRect();
      return cx >= r.left - 8 && cx <= r.right + 8 && cy >= r.top - 8 && cy <= r.bottom + 8;
    });

  function clearSel() {
    selected = null;
    cards.forEach((c) => c.classList.remove('selected'));
  }

  function tryPut(herbId, drawer) {
    if (finished || !drawer || drawer.dataset.done === '1') return;
    const card = cards.find((c) => c.dataset.id === herbId);
    if (!card || card.dataset.locked === '1') return;
    clearSel();
    if (drawer.dataset.id === herbId) {
      drawer.dataset.done = '1';
      drawer.classList.add('done');
      card.dataset.locked = '1';
      card.classList.add('used');
      placed++;
      msgEl.textContent = '';
      sfx.ok();
      if (placed >= HERBS_DATA.length) {
        finished = true;
        msgEl.textContent = tr(HERBS_STR.done);
        sfx.win();
        const t = setTimeout(() => done(), 520);
        cleanups.push(() => clearTimeout(t));
      }
    } else {
      drawer.classList.remove('shake');
      void drawer.offsetWidth;
      drawer.classList.add('shake');
      msgEl.textContent = tr(HERBS_STR.wrong);
      sfx.no();
    }
  }

  cards.forEach((card) => {
    const id = card.dataset.id;
    cleanups.push(
      makeDraggable(card, {
        onStart() { clearSel(); },
        onMove(cx, cy) {
          const hit = drawerAt(cx, cy);
          drawers.forEach((d) => d.classList.toggle('hot', d === hit && d.dataset.done !== '1'));
        },
        onDrop(cx, cy) {
          drawers.forEach((d) => d.classList.remove('hot'));
          const hit = drawerAt(cx, cy);
          if (hit) tryPut(id, hit);
        },
        onClick() {
          if (card.dataset.locked === '1') return;
          if (selected === id) clearSel();
          else {
            clearSel();
            selected = id;
            card.classList.add('selected');
            sfx.pop();
          }
        },
      })
    );
  });

  drawers.forEach((d) => {
    const click = () => {
      if (selected) tryPut(selected, d);
    };
    d.addEventListener('click', click);
    cleanups.push(() => d.removeEventListener('click', click));
  });

  const refresh = () => {
    setTip(HERBS_STR.tip);
    HERBS_DATA.forEach((h) => {
      stage.querySelector(`[data-n="${h.id}"]`).textContent = tr(h.name);
      stage.querySelector(`[data-d="${h.id}"]`).textContent = tr(h.note);
      stage.querySelector(`[data-hn="${h.id}"]`).textContent = tr(h.name);
    });
    if (finished) msgEl.textContent = tr(HERBS_STR.done);
  };
  refresh();

  return {
    refresh,
    cleanup() { cleanups.forEach((fn) => fn()); },
  };
}

// =========================================================================
// 6. 奀妹:按客人要求点选对应烟盒递过去
// =========================================================================
const CIGS_BOXES = [
  { id: 'red', name: L('红牌烟', 'Red Pack', '红牌烟仔'), bg: '#c0382c', accent: '#f4d580', mark: '喜' },
  { id: 'blue', name: L('蓝牌烟', 'Blue Pack', '蓝牌烟仔'), bg: '#2f5fa0', accent: '#e6eff8', mark: '船' },
  { id: 'mint', name: L('薄荷烟', 'Mint Pack', '薄荷烟仔'), bg: '#3c844a', accent: '#dff2d8', mark: '叶' },
  { id: 'cigar', name: L('舶来雪茄', 'Imported Cigars', '舶来雪茄'), cigar: true },
];
const CIGS_ORDERS = [
  {
    want: 'red', coat: '#4a647a', hat: '#3a2c20',
    say: L('靓女,拿一盒红牌烟!', 'Miss, one Red Pack please!', '靓女,唔该一盒红牌烟仔!'),
  },
  {
    want: 'mint', coat: '#6a563c', hat: null,
    say: L('天气热,来盒薄荷烟。', 'Hot today — give me a Mint Pack.', '天时热,嚟盒薄荷烟仔。'),
  },
  {
    want: 'cigar', coat: '#2c2a34', hat: '#261c16',
    say: L('我要你们这最贵的舶来雪茄!', 'I want your finest imported cigars!', '我要你哋呢度最贵嗰盒舶来雪茄!'),
  },
];
const CIGS_STR = {
  title: L('巷口烟仔档', 'The Cigarette Stall', '巷口烟仔档'),
  tip: L('看清客人要哪一盒,点选对应的烟盒递过去', 'Check what the customer asks for and click the matching box', '睇清客人要边盒,点选对应烟盒递过去'),
  ok: L('多谢老板,慢走!', 'Thank you, boss!', '多谢晒,慢行!'),
  wrong: L('不是这盒哦,再看一眼客人的话~', 'Not that one — check the customer’s request!', '唔系呢盒喎,再睇下客人要边盒~'),
  done: L('三位客人都招呼好啦!', 'All three customers served!', '三位客人都招呼妥当喇!'),
};

function mountCigs(stage, { setTip, done }) {
  let idx = 0;
  let busy = false;
  let finished = false;
  let timer = 0;

  stage.innerHTML = `
    <div class="mg-cigs">
      <div class="mg-cust-row">
        <div class="mg-cust-pic" id="mgCustPic"></div>
        <div class="mg-cust-bubble" id="mgCustBubble"></div>
      </div>
      <div class="mg-dots" id="mgCigDots">
        ${CIGS_ORDERS.map(() => '<span></span>').join('')}
      </div>
      <div class="mg-cig-tray">
        ${CIGS_BOXES.map((b) => `
          <button class="mg-cig-box${b.cigar ? ' is-cigar' : ''}" data-id="${b.id}" type="button">
            ${b.cigar
              ? `<div class="mg-cigar-art">${ART.cigar}</div>`
              : `<div class="mg-pack" style="--bg:${b.bg};--ac:${b.accent}"><span>${b.mark}</span></div>`}
            <div class="mg-cig-name" data-bn="${b.id}"></div>
          </button>
        `).join('')}
      </div>
      <div class="mg-msg" id="mgCigMsg"></div>
    </div>
  `;

  const picEl = stage.querySelector('#mgCustPic');
  const bubbleEl = stage.querySelector('#mgCustBubble');
  const dots = [...stage.querySelectorAll('#mgCigDots span')];
  const msgEl = stage.querySelector('#mgCigMsg');
  const btns = [...stage.querySelectorAll('.mg-cig-box')];

  function showCustomer() {
    const o = CIGS_ORDERS[idx];
    picEl.innerHTML = ICON.person(o.coat, o.hat);
    picEl.classList.remove('pop-in');
    void picEl.offsetWidth;
    picEl.classList.add('pop-in');
    bubbleEl.textContent = tr(o.say);
    bubbleEl.classList.remove('ok');
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (busy || finished) return;
      const o = CIGS_ORDERS[idx];
      if (btn.dataset.id === o.want) {
        busy = true;
        sfx.ok();
        dots[idx].classList.add('on');
        bubbleEl.classList.add('ok');
        bubbleEl.textContent = tr(CIGS_STR.ok);
        msgEl.textContent = '';
        idx++;
        if (idx >= CIGS_ORDERS.length) {
          finished = true;
          msgEl.textContent = tr(CIGS_STR.done);
          sfx.win();
          timer = setTimeout(() => done(), 560);
        } else {
          timer = setTimeout(() => {
            busy = false;
            showCustomer();
          }, 520);
        }
      } else {
        btn.classList.remove('shake');
        void btn.offsetWidth;
        btn.classList.add('shake');
        msgEl.textContent = tr(CIGS_STR.wrong);
        sfx.no();
      }
    });
  });

  const refresh = () => {
    setTip(CIGS_STR.tip);
    CIGS_BOXES.forEach((b) => {
      stage.querySelector(`[data-bn="${b.id}"]`).textContent = tr(b.name);
    });
    if (finished) {
      bubbleEl.textContent = tr(CIGS_STR.ok);
      msgEl.textContent = tr(CIGS_STR.done);
    } else if (!busy) {
      bubbleEl.textContent = tr(CIGS_ORDERS[idx].say);
    }
  };
  showCustomer();
  refresh();

  return {
    refresh,
    cleanup() { clearTimeout(timer); },
  };
}

// =========================================================================
// 7. 发仔:按住方向键把黄包车拉到指定点,绕开水坑
// =========================================================================
const RICKSHAW_STR = {
  title: L('太平街拉车仔', 'Taiping Street · Pull the Rickshaw', '太平街拉车仔'),
  tip: L('按住方向键或 WASD(也可按住下方按钮)把黄包车拉到红旗处,绕开水坑', 'Hold Arrow keys / WASD (or buttons below) to reach the flag and avoid puddles', '揿住方向键或者 WASD(亦可以揿住下面掣)拉车去红旗位,避开水氹'),
  splash: L('哎呀,差点溅到客人!绕开水坑~', 'Whoa, nearly splashed the customer! Go around the puddle!', '哎呀,争啲溅亲人客!兜开个水氹~'),
  done: L('稳稳当当送到街尾!', 'Safely delivered to the end of the street!', '稳稳阵阵送到街尾喇!'),
};

function mountRickshaw(stage, { setTip, done }) {
  const PUDDLES = [
    { x: 30, y: 27, rx: 6.2, ry: 12.5 },
    { x: 47, y: 73, rx: 6.8, ry: 13 },
    { x: 63, y: 33, rx: 6.2, ry: 12.5 },
    { x: 76, y: 71, rx: 6.2, ry: 12.5 },
  ];
  let x = 10, y = 50;
  let finished = false;
  let cooldown = 0;
  let raf = 0;
  let timer = 0;
  let lastT = performance.now();
  const held = new Set();

  stage.innerHTML = `
    <div class="mg-rick">
      <div class="mg-road" id="mgRoad">
        <div class="mg-road-lane"></div>
        <div class="mg-road-lane"></div>
        ${PUDDLES.map((p) => `<div class="mg-puddle" style="left:${p.x}%;top:${p.y}%;width:${p.rx * 2}%;height:${p.ry * 2}%"></div>`).join('')}
        <div class="mg-finish-line"></div>
        <div class="mg-flag">${ICON.flag}</div>
        <div class="mg-cart" id="mgCart">${ART.rickshaw}</div>
        <div class="mg-splash-fx" id="mgSplashFx"></div>
      </div>
      <div class="mg-dpad">
        <button type="button" data-dir="up" aria-label="up">▲</button>
        <div class="mg-dpad-mid">
          <button type="button" data-dir="left" aria-label="left">◀</button>
          <button type="button" data-dir="down" aria-label="down">▼</button>
          <button type="button" data-dir="right" aria-label="right">▶</button>
        </div>
      </div>
      <div class="mg-msg" id="mgRickMsg"></div>
    </div>
  `;

  const cart = stage.querySelector('#mgCart');
  const splashFx = stage.querySelector('#mgSplashFx');
  const msgEl = stage.querySelector('#mgRickMsg');

  const keyDir = (k) => {
    const l = k.toLowerCase();
    if (l === 'arrowup' || l === 'w') return 'up';
    if (l === 'arrowdown' || l === 's') return 'down';
    if (l === 'arrowleft' || l === 'a') return 'left';
    if (l === 'arrowright' || l === 'd') return 'right';
    return null;
  };
  const onDown = (e) => {
    const d = keyDir(e.key);
    if (d) { e.preventDefault(); held.add(d); }
  };
  const onUp = (e) => {
    const d = keyDir(e.key);
    if (d) held.delete(d);
  };
  const onBlur = () => held.clear();
  addEventListener('keydown', onDown);
  addEventListener('keyup', onUp);
  addEventListener('blur', onBlur);

  const padBtns = [...stage.querySelectorAll('[data-dir]')];
  const padClean = [];
  padBtns.forEach((b) => {
    const dir = b.dataset.dir;
    const pDown = (e) => { e.preventDefault(); held.add(dir); b.classList.add('on'); };
    const pUp = () => { held.delete(dir); b.classList.remove('on'); };
    b.addEventListener('pointerdown', pDown);
    b.addEventListener('pointerup', pUp);
    b.addEventListener('pointerleave', pUp);
    b.addEventListener('pointercancel', pUp);
    padClean.push(() => {
      b.removeEventListener('pointerdown', pDown);
      b.removeEventListener('pointerup', pUp);
      b.removeEventListener('pointerleave', pUp);
      b.removeEventListener('pointercancel', pUp);
    });
  });

  function renderCart(moving, now) {
    const bob = moving ? Math.sin(now * 0.024) * 2.5 : 0;
    cart.style.left = x + '%';
    cart.style.top = y + '%';
    cart.style.transform = `translate(-50%, -50%) translateY(${bob.toFixed(1)}px)`;
  }

  function step(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (cooldown > 0) cooldown = Math.max(0, cooldown - dt);
    if (!finished) {
      let vx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
      let vy = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
      const moving = !!(vx || vy);
      if (vx && vy) { vx *= 0.72; vy *= 0.72; }
      x = Math.max(7, Math.min(91, x + vx * 26 * dt));
      y = Math.max(17, Math.min(83, y + vy * 58 * dt));

      // 水坑碰撞:溅水退一点,不失败
      if (cooldown <= 0) {
        for (const p of PUDDLES) {
          const nx = (x - p.x) / (p.rx + 3.2);
          const ny = (y - p.y) / (p.ry + 6.5);
          if (nx * nx + ny * ny < 1) {
            cooldown = 0.7;
            x = Math.max(7, x - 5.5);
            sfx.splash();
            splashFx.style.left = p.x + '%';
            splashFx.style.top = p.y + '%';
            splashFx.classList.remove('pop');
            void splashFx.offsetWidth;
            splashFx.classList.add('pop');
            msgEl.textContent = tr(RICKSHAW_STR.splash);
            break;
          }
        }
      }
      renderCart(moving, now);
      if (x >= 85) {
        finished = true;
        msgEl.textContent = tr(RICKSHAW_STR.done);
        sfx.win();
        timer = setTimeout(() => done(), 540);
      }
    }
    raf = requestAnimationFrame(step);
  }
  renderCart(false, lastT);
  raf = requestAnimationFrame(step);

  const refresh = () => {
    setTip(RICKSHAW_STR.tip);
    if (finished) msgEl.textContent = tr(RICKSHAW_STR.done);
  };
  refresh();

  return {
    refresh,
    cleanup() {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      removeEventListener('keydown', onDown);
      removeEventListener('keyup', onUp);
      removeEventListener('blur', onBlur);
      padClean.forEach((fn) => fn());
    },
  };
}

// =========================================================================
// 8. 西洋蔡:点单、舀料、端碗,做成一碗艇仔粥
// =========================================================================
const TOPPINGS = [
  { id: 'fish', name: L('鲜鱼片', 'Fish slices', '鲜鱼片'), color: '#f3d7c6' },
  { id: 'shrimp', name: L('鲜虾仁', 'Fresh shrimp', '鲜虾仁'), color: '#f08a6a' },
  { id: 'peanut', name: L('脆花生', 'Crispy peanuts', '脆花生'), color: '#c99a5a' },
  { id: 'scallion', name: L('葱花蛋丝', 'Scallions & egg', '葱花蛋丝'), color: '#4f9a3a' },
];
const CONGEE_STR = {
  title: L('蔡祝行 · 艇仔粥', 'Choi Chuk Hong · Sampan Congee', '蔡祝行 · 艇仔粥'),
  steps: [L('1. 接单', '1. Order', '1. 接单'), L('2. 舀料', '2. Toppings', '2. 落料'), L('3. 端上桌', '3. Serve', '3. 捧上枱')],
  tipOrder: L('客人点单啦!点击“接单”开始煮粥', 'A customer is ordering! Click "Take order" to begin', '客人落单喇!点“接单”开始整粥'),
  tipCook: L('把四样配料都舀进粥碗里', 'Click all 4 toppings to scoop them into the bowl', '将四样配料逐样舀入粥碗'),
  tipServe: L('热腾腾的艇仔粥做好了!点粥碗端上桌', 'Piping hot! Click the bowl to serve it', '热辣辣嘅艇仔粥整好喇!点碗粥捧上枱'),
  orderSay: L('老板,来一碗招牌艇仔粥!', 'Boss, one bowl of your signature sampan congee, please!', '老板,唔该一碗招牌艇仔粥!'),
  takeOrder: L('接单!', 'Take order!', '接单!'),
  serveBtn: L('端上桌', 'Serve the bowl', '捧上枱'),
  servedSay: L('好香呀,真地道!', 'So fragrant and authentic!', '好香呀,真系正宗!'),
};

function mountCongee(stage, { setTip, done }) {
  let stepIdx = 0; // 0 order, 1 cook, 2 serve, 3 done
  const added = new Set();
  let timer = 0;

  stage.innerHTML = `
    <div class="mg-congee">
      <div class="mg-stepper">
        ${[0, 1, 2].map((i) => `<span class="mg-step-pill${i === 0 ? ' active' : ''}" data-st="${i}"></span>`).join('')}
      </div>

      <div class="mg-cg-pane" id="mgCgOrder">
        <div class="mg-cust-row">
          <div class="mg-cust-pic">${ICON.person('#5a4838', '#d9b46a')}</div>
          <div class="mg-cust-bubble" data-k="orderSay"></div>
        </div>
        <button class="btn primary big" id="mgTakeOrder" type="button"></button>
      </div>

      <div class="mg-cg-pane" id="mgCgCook" hidden>
        <div class="mg-bowl-wrap">
          <div class="mg-plain-bowl" id="mgBowl">
            <div class="mg-bowl-rim">
              <div class="mg-bowl-layers">
                <span class="lay-fish" data-lay="fish"></span>
                <span class="lay-shrimp" data-lay="shrimp"></span>
                <span class="lay-peanut" data-lay="peanut"></span>
                <span class="lay-scallion" data-lay="scallion"></span>
              </div>
            </div>
            <div class="mg-bowl-body"></div>
          </div>
        </div>
        <div class="mg-toppings">
          ${TOPPINGS.map((t) => `
            <button class="mg-top-btn" data-t="${t.id}" type="button">
              <span class="mg-top-dot" style="background:${t.color}"></span>
              <span data-tn="${t.id}"></span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="mg-cg-pane" id="mgCgServe" hidden>
        <div class="mg-serve-row">
          <button class="mg-serve-bowl" id="mgServeBowl" type="button">
            ${ART.congee}
            <span class="mg-serve-tag" data-k="serveBtn"></span>
          </button>
          <div class="mg-serve-cust">
            <div class="mg-cust-pic">${ICON.person('#5a4838', '#d9b46a')}</div>
            <div class="mg-cust-bubble" id="mgServeBubble"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const pills = [...stage.querySelectorAll('.mg-step-pill')];
  const paneOrder = stage.querySelector('#mgCgOrder');
  const paneCook = stage.querySelector('#mgCgCook');
  const paneServe = stage.querySelector('#mgCgServe');
  const takeBtn = stage.querySelector('#mgTakeOrder');
  const bowl = stage.querySelector('#mgBowl');
  const topBtns = [...stage.querySelectorAll('.mg-top-btn')];
  const serveBowl = stage.querySelector('#mgServeBowl');
  const serveBubble = stage.querySelector('#mgServeBubble');

  function setStep(s) {
    stepIdx = s;
    pills.forEach((p, i) => {
      p.classList.toggle('active', i === s);
      p.classList.toggle('done', i < s);
    });
    paneOrder.hidden = s !== 0;
    paneCook.hidden = s !== 1;
    paneServe.hidden = s < 2;
    refresh();
  }

  takeBtn.addEventListener('click', () => {
    if (stepIdx !== 0) return;
    sfx.ok();
    setStep(1);
  });

  topBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (stepIdx !== 1) return;
      const id = btn.dataset.t;
      if (added.has(id)) return;
      added.add(id);
      btn.classList.add('used');
      stage.querySelector(`[data-lay="${id}"]`).classList.add('on');
      bowl.classList.remove('pop');
      void bowl.offsetWidth;
      bowl.classList.add('pop');
      sfx.pop();
      if (added.size >= TOPPINGS.length) {
        sfx.steam();
        timer = setTimeout(() => setStep(2), 450);
      }
    });
  });

  serveBowl.addEventListener('click', () => {
    if (stepIdx !== 2) return;
    stepIdx = 3;
    serveBowl.classList.add('served');
    serveBubble.classList.add('ok');
    serveBubble.textContent = tr(CONGEE_STR.servedSay);
    pills.forEach((p) => p.classList.add('done'));
    sfx.win();
    timer = setTimeout(() => done(), 620);
  });

  const refresh = () => {
    setTip(stepIdx === 0 ? CONGEE_STR.tipOrder : stepIdx === 1 ? CONGEE_STR.tipCook : CONGEE_STR.tipServe);
    pills.forEach((p, i) => (p.textContent = tr(CONGEE_STR.steps[i])));
    stage.querySelector('[data-k="orderSay"]').textContent = tr(CONGEE_STR.orderSay);
    takeBtn.textContent = tr(CONGEE_STR.takeOrder);
    TOPPINGS.forEach((t) => {
      stage.querySelector(`[data-tn="${t.id}"]`).textContent = tr(t.name);
    });
    stage.querySelector('[data-k="serveBtn"]').textContent = tr(CONGEE_STR.serveBtn);
    serveBubble.textContent = tr(stepIdx >= 3 ? CONGEE_STR.servedSay : CONGEE_STR.orderSay);
  };
  refresh();

  return {
    refresh,
    cleanup() { clearTimeout(timer); },
  };
}

export const GAMES = {
  olives: { title: OLIVES_STR.title, mount: mountOlives },
  window: { title: WINDOW_STR.title, mount: mountWindow },
  opera: { title: OPERA_STR.title, mount: mountOpera },
  qipao: { title: QIPAO_STR.title, mount: mountQipao },
  herbs: { title: HERBS_STR.title, mount: mountHerbs },
  cigs: { title: CIGS_STR.title, mount: mountCigs },
  rickshaw: { title: RICKSHAW_STR.title, mount: mountRickshaw },
  congee: { title: CONGEE_STR.title, mount: mountCongee },
};
