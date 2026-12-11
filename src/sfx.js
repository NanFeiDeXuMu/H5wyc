// 音效、语音与背景音乐:音效用 WebAudio 合成,BGM / 粤剧唱句 / 广州俚语语音与戏台视频使用嵌入媒体文件。
import bgmUrl from '../assets/audio/bgm.mp3';
import operaLuoUrl from '../assets/audio/opera_luo.mp3';
import operaHuaUrl from '../assets/audio/opera_hua.mp3';
import operaMantianUrl from '../assets/audio/opera_mantian.mp3';
import operaBiyueguangUrl from '../assets/audio/opera_biyueguang.mp3';
import slangYamchaUrl from '../assets/audio/slang_yamcha.mp3';
import slangGaodimUrl from '../assets/audio/slang_gaodim.mp3';
import slangZaugwaiUrl from '../assets/audio/slang_zaugwai.mp3';
import operaVideoUrl from '../assets/video/opera_clip.mp4';

export const VIDEO = { opera: operaVideoUrl };

const VOICE_URLS = {
  opera_luo: operaLuoUrl,
  opera_hua: operaHuaUrl,
  opera_mantian: operaMantianUrl,
  opera_biyueguang: operaBiyueguangUrl,
  slang_yamcha: slangYamchaUrl,
  slang_gaodim: slangGaodimUrl,
  slang_zaugwai: slangZaugwaiUrl,
};

let ctx = null;
function ac() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

// 一个带淡出的音:freq 起始频率,to 滑到的频率,at 延后多少秒开始
function tone(freq, dur, { type = 'sine', vol = 0.16, at = 0, to } = {}) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.03);
}

// 一小段噪声:水花、搓洗、蒸汽
function noise(dur, { vol = 0.12, freq = 1800, q = 0.8 } = {}) {
  const c = ac();
  if (!c) return;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf;
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.value = vol;
  s.connect(f).connect(g).connect(c.destination);
  s.start();
}

const PENTA = [392, 440, 523.25, 587.33, 659.25, 783.99, 880]; // 五声音阶:粤剧跟唱时一字一音

export const sfx = {
  ding() { // 得卡时的一声"叮"
    tone(1568, 0.55, { vol: 0.14 });
    tone(2349, 0.8, { vol: 0.09, at: 0.07 });
  },
  pop() { tone(520, 0.08, { type: 'triangle', to: 760 }); },
  ok() {
    tone(659, 0.11);
    tone(988, 0.2, { at: 0.09 });
  },
  no() { tone(208, 0.16, { type: 'triangle', vol: 0.1, to: 160 }); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { at: i * 0.09, vol: 0.13 })); },
  flip() { noise(0.09, { vol: 0.06, freq: 2600 }); },
  tick() { tone(1250, 0.045, { type: 'square', vol: 0.05 }); }, // 梆子打拍
  drum() {
    tone(150, 0.3, { vol: 0.5, to: 58 });
    noise(0.07, { vol: 0.12, freq: 900 });
  },
  note(i) { tone(PENTA[i % PENTA.length], 0.42, { type: 'triangle', vol: 0.18 }); },
  splash() { noise(0.32, { vol: 0.2, freq: 1100, q: 0.5 }); },
  scrub() { noise(0.12, { vol: 0.1, freq: 3200, q: 1.5 }); },
  steam() { noise(0.25, { vol: 0.07, freq: 5200, q: 0.6 }); },
};

// ---- 背景音乐(默认开,兼容浏览器首次交互后自动起播) ----
const BGM_VOL = 0.35;
const BGM_DUCK = 0.1;

let bgmAudio = null;
let bgmEnabled = true;
let bgmDucked = false;
let unlockBound = false;
const suspendSet = new Set();

function ensureAudio() {
  if (bgmAudio) return bgmAudio;
  bgmAudio = new Audio(bgmUrl);
  bgmAudio.loop = true;
  bgmAudio.preload = 'auto';
  bgmAudio.volume = bgmDucked ? BGM_DUCK : BGM_VOL;
  return bgmAudio;
}

function unbindUnlock() {
  if (!unlockBound) return;
  unlockBound = false;
  removeEventListener('pointerdown', onFirstGesture, true);
  removeEventListener('keydown', onFirstGesture, true);
}

function onFirstGesture(e) {
  if (!bgmEnabled) return unbindUnlock();
  // 点开关按钮本身时交给按钮的 click 处理,避免先响一下再关
  if (e.target?.closest?.('#btnBgm')) return;
  if (suspendSet.size > 0) return;
  tryPlay();
}

function bindUnlock() {
  if (unlockBound) return;
  unlockBound = true;
  addEventListener('pointerdown', onFirstGesture, true);
  addEventListener('keydown', onFirstGesture, true);
}

function tryPlay() {
  if (!bgmEnabled || document.hidden || suspendSet.size > 0) return;
  const a = ensureAudio();
  const p = a.play();
  if (p && typeof p.then === 'function') {
    p.then(() => unbindUnlock()).catch(() => bindUnlock());
  } else {
    unbindUnlock();
  }
}

document.addEventListener('visibilitychange', () => {
  if (!bgmAudio) return;
  if (document.hidden) bgmAudio.pause();
  else if (bgmEnabled && suspendSet.size === 0) tryPlay();
});

export const bgm = {
  get enabled() {
    return bgmEnabled;
  },
  get playing() {
    return !!bgmAudio && !bgmAudio.paused;
  },
  init(on = true) {
    bgmEnabled = !!on;
    if (bgmEnabled) tryPlay();
  },
  setEnabled(on) {
    bgmEnabled = !!on;
    if (bgmEnabled) {
      tryPlay();
    } else {
      unbindUnlock();
      bgmAudio?.pause();
    }
    return bgmEnabled;
  },
  toggle() {
    return this.setEnabled(!bgmEnabled);
  },
  duck(on) {
    bgmDucked = !!on;
    if (bgmAudio) bgmAudio.volume = bgmDucked ? BGM_DUCK : BGM_VOL;
  },
  // 临时挂起 BGM(例如播粤剧真人唱段或视频时),不影响用户的开关状态
  suspend(tag, on) {
    if (on) {
      suspendSet.add(tag);
      bgmAudio?.pause();
    } else {
      suspendSet.delete(tag);
      if (suspendSet.size === 0 && bgmEnabled) tryPlay();
    }
  },
};

// ---- 语音播放器(粤剧唱词 / 广州俚语读音) ----
const voiceCache = {};
let curVoice = null; // { audio, finish }

export const voice = {
  stop() {
    if (!curVoice) return;
    const prev = curVoice;
    curVoice = null;
    prev.audio.onended = null;
    prev.audio.onerror = null;
    prev.audio.pause();
    try { prev.audio.currentTime = 0; } catch {}
    prev.cleanup?.();
  },

  play(key, { duckBgm = false, onStart, onEnd } = {}) {
    this.stop();
    const url = VOICE_URLS[key];
    if (!url) {
      onEnd?.();
      return;
    }
    let a = voiceCache[key];
    if (!a) {
      a = new Audio(url);
      a.preload = 'auto';
      voiceCache[key] = a;
    }
    try { a.currentTime = 0; } catch {}

    let ended = false;
    const cleanup = () => {
      if (duckBgm) bgm.duck(false);
    };
    const done = () => {
      if (ended) return;
      ended = true;
      if (curVoice?.audio === a) curVoice = null;
      a.onended = null;
      a.onerror = null;
      cleanup();
      onEnd?.();
    };

    curVoice = { audio: a, cleanup };
    if (duckBgm) bgm.duck(true);
    a.onended = done;
    a.onerror = done;
    onStart?.();
    const p = a.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => done());
    }
  },
};
