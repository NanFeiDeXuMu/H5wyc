// 叠在 3D 画面上的界面:对话框(含任务选择与俚语问答)、小游戏弹窗、卡片翻面获得、九卡图鉴、信息弹窗、开场契约。
// 视觉沿用 2D 原型的羊皮纸 + 棕金红配色。
import { tr, setLang, getLang, onLang } from './i18n.js';
import { STR } from './data.js';
import { SLANG, SLANG_STR } from './npcs.js';
import { CARDS, CARD_STR, CARD_IMGS } from './cards.js';
import { ART } from './art.js';
import { GAMES } from './games.js';
import { sfx, bgm, voice, VIDEO } from './sfx.js';

const $ = (s) => document.querySelector(s);
const CARD_BY_ID = Object.fromEntries(CARDS.map((c, i) => [c.id, { ...c, index: i }]));

let dlg = null;        // 普通对话或俚语问答
let info = null;       // 当前查看点
let activeGame = null; // { id, def, inst, tip, onWin, onCancel }
let videoView = null;  // { key, title, ended, timer, onEnd }
let albumOpen = false;
let cardView = null;   // { card, mode, flipped, closing, onDone }
let collected = new Set();
let introOpen = false;
let prompt = null;
let flying = false;
let bgmOn = true;
let sceneId = 'courtyard';
let fading = false;

export const ui = {
  get blocking() {
    return this.finale?.open || !!dlg || !!info || !!activeGame || !!videoView || albumOpen || !!cardView || introOpen || fading;
  },

  init({ onReset, onScene, onCam, onBgm }) {
    // 按钮点完就让出键盘焦点,否则之后按空格会再次触发这个按钮
    document.addEventListener('click', (e) => e.target.closest?.('button')?.blur());
    $('#btnCam').addEventListener('click', onCam);
    $('#btnBgm').addEventListener('click', () => onBgm?.());
    $('#btnAlbum').addEventListener('click', () => {
      if (albumOpen) this.closeAlbum();
      else if (!this.blocking) this.openAlbum();
    });
    document.querySelectorAll('[data-lang]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        setLang(b.dataset.lang);
      })
    );
    onLang(() => this.refresh());

    $('#btnScene').addEventListener('click', onScene);
    let armed = 0;
    $('#btnReset').addEventListener('click', () => {
      if (Date.now() - armed < 3000) return onReset();
      armed = Date.now();
      $('#btnReset').textContent = tr(STR.resetAgain);
      setTimeout(() => ($('#btnReset').textContent = tr(STR.reset)), 3000);
    });

    // 对话框点击
    $('#dlgBox').addEventListener('click', (e) => {
      if (e.target.closest('button') || e.target.closest('.lang-switch')) return;
      this._onBoxClick();
    });
    $('#dlgNext').addEventListener('click', (e) => {
      e.stopPropagation();
      this._onPrimaryClick();
    });
    $('#dlgAlt').addEventListener('click', (e) => {
      e.stopPropagation();
      this._onAltClick();
    });

    // 信息弹窗
    $('#infoClose').addEventListener('click', () => this.closeInfo());
    $('#infoOk').addEventListener('click', () => this.closeInfo());
    $('#info').addEventListener('click', (e) => e.target.id === 'info' && this.closeInfo());

    // 小游戏弹窗
    $('#gameClose').addEventListener('click', () => this.closeGame(true));

    // 粤剧视频弹窗
    $('#videoClose').addEventListener('click', () => this.closeVideo());
    $('#videoContinue').addEventListener('click', () => this.closeVideo());
    $('#videoPlayer').addEventListener('ended', () => {
      if (!videoView) return;
      videoView.ended = true;
      this._renderVideo();
      videoView.timer = setTimeout(() => this.closeVideo(), 750);
    });

    // 图鉴弹窗
    $('#openFinale').onclick = () => {
      this.closeAlbum();
      this.finale.show();
    };
    $('#albumClose').addEventListener('click', () => this.closeAlbum());
    $('#album').addEventListener('click', (e) => e.target.id === 'album' && this.closeAlbum());

    // 卡片全屏弹窗
    $('#flipCard').addEventListener('click', () => this._flipCard());
    $('#cardTake').addEventListener('click', () => this._closeCard());
    $('#cardModal').addEventListener('click', (e) => {
      if (e.target.id === 'cardModal' && cardView?.mode === 'inspect') this._closeCard();
    });

    addEventListener('keydown', (e) => {
      if (this.finale?.open) return;
      if (e.key === 'Escape') {
        if (cardView) return this._closeCard();
        if (videoView) return this.closeVideo();
        if (activeGame) return this.closeGame(true);
        if (albumOpen) return this.closeAlbum();
        if (info) return this.closeInfo();
        if (dlg) return this.closeDialog('cancel');
      } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        if (cardView) {
          e.preventDefault();
          if (e.key === ' ') this._flipCard();
          else this._closeCard();
        } else if (videoView) {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.closeVideo();
          }
          return;
        } else if (activeGame) {
          // 小游戏内部自己监听空格 / 方向键,这里不拦截
          return;
        } else if (dlg) {
          e.preventDefault();
          this._onKeyAdvance(e.key);
        } else if (info) {
          e.preventDefault();
          this.closeInfo();
        }
      } else if ((e.key === 'b' || e.key === 'B') && !e.repeat) {
        if (albumOpen && !cardView) {
          e.preventDefault();
          this.closeAlbum();
        } else if (!this.blocking) {
          e.preventDefault();
          this.openAlbum();
        }
      } else if ((e.key === 'm' || e.key === 'M') && !e.repeat) {
        e.preventDefault();
        onBgm?.();
      }
    });

    this.refresh();
  },

  // 语言切换后重绘所有界面文案
  refresh() {
    const lang = getLang();
    document.documentElement.lang = { zh: 'zh-CN', en: 'en', yue: 'zh-HK' }[lang];
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    $('#gameTitle').textContent = tr(STR.title);
    $('#albumLabel').textContent = tr(CARD_STR.album);
    $('#btnScene').textContent = tr(STR.toScene[sceneId === 'courtyard' ? 'street' : 'courtyard']);
    $('#btnReset').textContent = tr(STR.reset);
    $('#hint').textContent = tr(flying ? STR.hintFly : STR.hint);
    $('#btnCam').textContent = tr(flying ? STR.camBack : STR.cam);
    $('#btnCam').classList.toggle('active', flying);
    $('#btnBgm').textContent = tr(bgmOn ? STR.bgmOn : STR.bgmOff);
    $('#btnBgm').classList.toggle('muted', !bgmOn);
    $('#btnBgm').setAttribute('aria-pressed', String(bgmOn));
    $('#introTitle').textContent = tr(STR.introTitle);
    $('#introBody').innerHTML = STR.introLines[lang].map((l) => `<p>${l}</p>`).join('');
    $('#introBtn').textContent = tr(STR.introBtn);
    $('#infoOk').textContent = tr(STR.close);

    if (dlg) {
      if (dlg.mode === 'slang') this._renderSlang(true);
      else this._renderLine(true);
    }
    if (info) this._renderInfo();
    if (activeGame) {
      $('#gameTitleText').textContent = tr(activeGame.def.title);
      activeGame.inst.refresh?.();
    }
    if (videoView) this._renderVideo();
    this._renderAlbum();
    if (cardView) this._renderCard();
    this._renderPrompt();
  },

  setScene(id) {
    sceneId = id;
    this.refresh();
  },

  fade(swap) {
    if (fading) return;
    fading = true;
    const el = $('#fade');
    el.classList.add('on');
    setTimeout(() => {
      swap();
      setTimeout(() => {
        el.classList.remove('on');
        fading = false;
      }, 120);
    }, 330);
  },

  setFly(on) {
    flying = on;
    this.refresh();
  },

  setBgm(on) {
    bgmOn = !!on;
    this.refresh();
  },

  // ---- 开场:租房契约 ----
  showIntro(onDone) {
    introOpen = true;
    $('#intro').classList.add('active');
    $('#introBtn').onclick = () => {
      introOpen = false;
      $('#intro').classList.remove('active');
      onDone?.();
    };
  },

  // ---- 对话(支持普通对话、任务请求"帮忙/等一下"、以及再玩一次) ----
  openDialog(npc, { lines, endChoice = null, onEnd = null } = {}) {
    dlg = {
      mode: 'lines',
      npc,
      lines: lines || [],
      i: 0,
      typing: false,
      timer: 0,
      endChoice,
      onEnd,
    };
    $('#dlgChoices').innerHTML = '';
    $('#dlgChoices').hidden = true;
    $('#dialog').classList.add('active');
    this._renderLine(false);
  },

  // ---- 阿香的广州俚语三题问答(直接在对话框里进行) ----
  openSlang(npc, { onComplete, onCancel } = {}) {
    dlg = {
      mode: 'slang',
      npc,
      i: 0,
      stage: 'ask', // 'ask' | 'explain'
      wrongShown: false,
      wrongPicks: new Set(),
      typing: false,
      timer: 0,
      onComplete,
      onCancel,
    };
    $('#dialog').classList.add('active');
    this._renderSlang(false, true);
  },

  _typeInto(el, text, instant, onDone) {
    clearInterval(dlg.timer);
    if (instant) {
      dlg.typing = false;
      el.textContent = text;
      onDone?.();
      return;
    }
    const chars = [...text];
    let n = 0;
    dlg.typing = true;
    el.textContent = '';
    dlg.timer = setInterval(() => {
      n += getLang() === 'en' ? 2 : 1;
      el.textContent = chars.slice(0, n).join('');
      if (n >= chars.length) {
        clearInterval(dlg.timer);
        dlg.typing = false;
        onDone?.();
      }
    }, 22);
  },

  _renderLine(instant) {
    const { npc, lines, i, endChoice } = dlg;
    const isLast = i >= lines.length - 1;
    $('#dlgName').textContent = tr(npc.name);
    $('#dlgRole').textContent = tr(npc.role);
    $('#dlgStep').textContent = `${i + 1} / ${lines.length}`;
    $('#dlgChoices').innerHTML = '';
    $('#dlgChoices').hidden = true;

    const altBtn = $('#dlgAlt');
    const nextBtn = $('#dlgNext');
    if (isLast && endChoice) {
      altBtn.hidden = false;
      altBtn.textContent = tr(endChoice.secondary);
      nextBtn.hidden = false;
      nextBtn.textContent = tr(endChoice.primary);
      nextBtn.classList.toggle('primary', endChoice.highlightPrimary !== false);
    } else {
      altBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.textContent = tr(isLast ? STR.bye : STR.next);
      nextBtn.classList.remove('primary');
    }

    this._typeInto($('#dlgText'), tr(lines[i]), instant);
  },

  _playSlangVoice(item) {
    if (!item?.voice) return;
    const setPlaying = (on) => $('#dlgVoiceBtn')?.classList.toggle('playing', on);
    voice.play(item.voice, {
      duckBgm: true,
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false),
    });
  },

  _renderSlang(instant, autoPlay = false) {
    const { npc, i, stage } = dlg;
    const item = SLANG[i];
    $('#dlgName').textContent = tr(npc.name);
    $('#dlgRole').textContent = tr(npc.role);
    $('#dlgStep').textContent = `${i + 1} / ${SLANG.length}`;

    const choicesEl = $('#dlgChoices');
    const altBtn = $('#dlgAlt');
    const nextBtn = $('#dlgNext');
    altBtn.hidden = true;

    const voiceBtnHtml = item.voice
      ? `<button class="slang-voice-btn" id="dlgVoiceBtn" type="button">🔊 <span>${tr(SLANG_STR.listen)}</span></button>`
      : '';

    if (stage === 'ask') {
      const q = tr(SLANG_STR.question).replace('{p}', item.phrase);
      const hint = dlg.wrongShown ? `<span class="slang-wrong">${tr(SLANG_STR.wrong)}</span>` : '';
      $('#dlgText').innerHTML = `<div class="slang-head"><span class="slang-q">${q}</span>${voiceBtnHtml}${hint}</div>`;
      $('#dlgVoiceBtn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this._playSlangVoice(item);
      });
      dlg.typing = false;
      nextBtn.hidden = true;
      choicesEl.hidden = false;
      choicesEl.innerHTML = item.options
        .map((opt, oi) => {
          const w = dlg.wrongPicks.has(oi) ? ' wrong' : '';
          return `<button class="dialog-choice${w}" data-oi="${oi}" type="button">${tr(opt)}</button>`;
        })
        .join('');
      choicesEl.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this._pickSlang(Number(btn.dataset.oi), btn);
        });
      });
      if (autoPlay) this._playSlangVoice(item);
    } else {
      choicesEl.innerHTML = '';
      choicesEl.hidden = true;
      nextBtn.hidden = false;
      nextBtn.classList.remove('primary');
      nextBtn.textContent = tr(STR.next);
      $('#dlgText').innerHTML = `<div class="slang-head"><span class="slang-explain-txt"></span>${voiceBtnHtml}</div>`;
      $('#dlgVoiceBtn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this._playSlangVoice(item);
      });
      this._typeInto($('#dlgText .slang-explain-txt'), tr(item.explain), instant);
    }
  },

  _pickSlang(oi, btn) {
    if (!dlg || dlg.mode !== 'slang' || dlg.stage !== 'ask') return;
    const item = SLANG[dlg.i];
    if (oi === item.answer) {
      sfx.ok();
      dlg.stage = 'explain';
      dlg.wrongShown = false;
      dlg.wrongPicks.clear();
      this._renderSlang(false);
    } else {
      sfx.no();
      dlg.wrongShown = true;
      dlg.wrongPicks.add(oi);
      btn.classList.add('wrong', 'shake');
      this._renderSlang(true);
    }
  },

  _onBoxClick() {
    if (!dlg) return;
    if (dlg.mode === 'slang') {
      if (dlg.stage === 'explain') this._advanceSlang();
      return;
    }
    if (dlg.typing) return this._renderLine(true);
    // 末尾有明确按钮选择("帮忙/等一下"或"再玩一次/再见")时,不靠点背景误触发
    if (dlg.i >= dlg.lines.length - 1 && dlg.endChoice) return;
    this._advanceLines();
  },

  _onKeyAdvance(key) {
    if (!dlg) return;
    if (dlg.mode === 'slang') {
      if (dlg.stage === 'explain') this._advanceSlang();
      return;
    }
    if (dlg.typing) return this._renderLine(true);
    if (dlg.i >= dlg.lines.length - 1 && dlg.endChoice) {
      if (key === 'Enter') this._onPrimaryClick();
      return;
    }
    this._advanceLines();
  },

  _onPrimaryClick() {
    if (!dlg) return;
    if (dlg.mode === 'slang') return this._advanceSlang();
    if (dlg.typing) return this._renderLine(true);
    if (dlg.i >= dlg.lines.length - 1 && dlg.endChoice) {
      const fn = dlg.endChoice.onPrimary;
      this.closeDialog('primary');
      fn?.();
      return;
    }
    this._advanceLines();
  },

  _onAltClick() {
    if (!dlg || dlg.mode !== 'lines' || !dlg.endChoice) return;
    const fn = dlg.endChoice.onSecondary;
    this.closeDialog('secondary');
    fn?.();
  },

  _advanceLines() {
    if (dlg.i < dlg.lines.length - 1) {
      dlg.i++;
      this._renderLine(false);
    } else {
      this.closeDialog('done');
    }
  },

  _advanceSlang() {
    if (dlg.typing) return this._renderSlang(true);
    if (dlg.i < SLANG.length - 1) {
      dlg.i++;
      dlg.stage = 'ask';
      dlg.wrongShown = false;
      dlg.wrongPicks.clear();
      this._renderSlang(false, true);
    } else {
      const done = dlg.onComplete;
      this.closeDialog('done');
      sfx.win();
      done?.();
    }
  },

  closeDialog(reason = 'done') {
    if (!dlg) return;
    clearInterval(dlg.timer);
    voice.stop();
    const cur = dlg;
    dlg = null;
    $('#dialog').classList.remove('active');
    if (cur.mode === 'slang') {
      if (reason === 'cancel') cur.onCancel?.();
    } else if (reason === 'done' || reason === 'cancel') {
      cur.onEnd?.(reason);
    }
  },

  // ---- 小游戏弹窗 ----
  openGame(questId, { onWin, onCancel } = {}) {
    const def = GAMES[questId];
    if (!def) return;
    const stage = $('#gameStage');
    stage.innerHTML = '';
    $('#gameTitleText').textContent = tr(def.title);
    $('#gameTip').textContent = '';
    $('#game').classList.add('active');

    const entry = { id: questId, def, inst: null, onWin, onCancel };
    activeGame = entry;
    entry.inst = def.mount(stage, {
      setTip: (t) => {
        if (activeGame === entry) $('#gameTip').textContent = tr(t);
      },
      done: () => {
        if (activeGame !== entry) return;
        this.closeGame(false);
        onWin?.();
      },
    });
  },

  closeGame(cancelled = false) {
    if (!activeGame) return;
    const cur = activeGame;
    activeGame = null;
    cur.inst?.cleanup?.();
    $('#gameStage').innerHTML = '';
    $('#game').classList.remove('active');
    if (cancelled) cur.onCancel?.();
  },

  // ---- 粤剧视频赏析弹窗 ----
  openVideo(key, { title, onEnd } = {}) {
    const url = VIDEO[key];
    if (!url) return onEnd?.();
    bgm.suspend('video', true);
    videoView = { key, title, ended: false, timer: 0, onEnd };
    const vid = $('#videoPlayer');
    if (vid.dataset.srcKey !== key) {
      vid.src = url;
      vid.dataset.srcKey = key;
    }
    try { vid.currentTime = 0; } catch {}
    this._renderVideo();
    $('#videoModal').classList.add('active');
    const p = vid.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  },

  _renderVideo() {
    if (!videoView) return;
    $('#videoTitle').textContent = tr(videoView.title);
    const btn = $('#videoContinue');
    btn.textContent = tr(videoView.ended ? STR.videoDone : STR.videoSkip);
    btn.classList.toggle('primary', videoView.ended);
  },

  closeVideo() {
    if (!videoView) return;
    const cur = videoView;
    videoView = null;
    clearTimeout(cur.timer);
    const vid = $('#videoPlayer');
    vid.pause();
    try { vid.currentTime = 0; } catch {}
    $('#videoModal').classList.remove('active');
    bgm.suspend('video', false);
    cur.onEnd?.();
  },

  // ---- 图鉴 ----
  setCards(cardSet, bump = false) {
    collected = new Set(cardSet);
    const text = `${collected.size}/${CARDS.length}`;
    const badge = $('#albumCount');
    badge.textContent = text;
    if (bump) {
      badge.classList.remove('bump');
      void badge.offsetWidth;
      badge.classList.add('bump');
    }
    this._renderAlbum();
  },

  openAlbum() {
    albumOpen = true;
    this._renderAlbum();
    $('#album').classList.add('active');
  },

  closeAlbum() {
    if (!albumOpen) return;
    albumOpen = false;
    $('#album').classList.remove('active');
  },

  _renderAlbum() {
    $('#albumTitle').textContent = tr(CARD_STR.albumTitle);
    $('#albumProg').textContent = `${collected.size}/${CARDS.length}`;
    $('#albumHint').textContent = tr(CARD_STR.albumHint);
    const grid = $('#albumGrid');
    grid.innerHTML = CARDS.map((c) => {
      const has = collected.has(c.id);
      const img = CARD_IMGS[c.id];
      if (has) {
        return `
          <button class="album-card" data-cid="${c.id}" type="button">
            <div class="album-card-thumb">${img ? `<img src="${img}" alt="">` : ART[c.id]}</div>
            <div class="album-card-name">${tr(c.name)}</div>
          </button>
        `;
      }
      return `
        <div class="album-card locked">
          <div class="album-card-thumb locked-slot">${ART[c.id]}<span class="album-q">?</span></div>
          <div class="album-card-name">${tr(CARD_STR.locked)}</div>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('.album-card[data-cid]').forEach((btn) => {
      btn.addEventListener('click', () => this.openCard(btn.dataset.cid, { mode: 'inspect' }));
    });

    const allDone = CARDS.every(c => collected.has(c.id));
    $('#openFinale').textContent = this.finale?.label() || '';
    const ending = $('#albumEnding');
    ending.classList.toggle('show', allDone);
    $('#endingHead').textContent = tr(CARD_STR.allDone);
    $('#endingBody').textContent = tr(CARD_STR.ending);
  },

  // ---- 全屏文化卡片弹窗(获得 & 图鉴翻看共用) ----
  openCard(cardId, { mode = 'reward', onDone = null } = {}) {
    const card = CARD_BY_ID[cardId];
    if (!card) return onDone?.();
    cardView = { card, mode, flipped: false, closing: false, onDone };

    const modal = $('#cardModal');
    const inner = $('#cardInner');
    const flip = $('#flipCard');
    flip.classList.remove('flipped');
    inner.classList.remove('collecting', 'entering');
    void inner.offsetWidth;
    if (mode === 'reward') {
      inner.classList.add('entering');
      sfx.ding();
    }
    this._renderCard();
    modal.classList.add('active');
  },

  showCards(cardIds, { onEachTaken, onAllDone } = {}) {
    const queue = [...cardIds];
    const next = () => {
      if (!queue.length) return onAllDone?.();
      const id = queue.shift();
      this.openCard(id, {
        mode: 'reward',
        onDone: () => {
          onEachTaken?.(id);
          if (queue.length) setTimeout(next, 160);
          else onAllDone?.();
        },
      });
    };
    next();
  },

  _renderCard() {
    if (!cardView) return;
    const { card, mode } = cardView;
    const img = CARD_IMGS[card.id];
    const front = $('#flipCard .flip-front');
    front.classList.toggle('has-img', !!img);
    $('#cardBanner').textContent = mode === 'reward' ? tr(CARD_STR.got) : `${card.index + 1} / ${CARDS.length}`;
    $('#cardArt').innerHTML = img ? `<img class="card-full-img" src="${img}" alt="${tr(card.name)}">` : ART[card.id];
    $('#cardMiniArt').innerHTML = img ? `<img class="card-mini-img" src="${img}" alt="">` : ART[card.id];
    $('#cardNameFront').hidden = !!img;
    $('#cardNameFront').textContent = tr(card.name);
    $('#cardNameBack').textContent = tr(card.name);
    $('#cardBody').textContent = tr(card.body);
    $('#cardTip').textContent = tr(CARD_STR.flipTip);
    $('#cardTake').textContent = tr(mode === 'reward' ? CARD_STR.take : CARD_STR.close);
  },

  _flipCard() {
    if (!cardView || cardView.closing) return;
    cardView.flipped = !cardView.flipped;
    $('#flipCard').classList.toggle('flipped', cardView.flipped);
    sfx.flip();
  },

  _closeCard() {
    if (!cardView || cardView.closing) return;
    const cur = cardView;
    cur.closing = true;
    const finish = () => {
      cardView = null;
      $('#cardModal').classList.remove('active');
      $('#cardInner').classList.remove('collecting', 'entering');
      cur.onDone?.();
    };
    if (cur.mode === 'reward') {
      $('#cardInner').classList.remove('entering');
      $('#cardInner').classList.add('collecting');
      setTimeout(finish, 320);
    } else {
      finish();
    }
  },

  // ---- 信息弹窗(可切三语) ----
  openInfo(poi) {
    info = poi;
    $('#info').classList.add('active');
    this._renderInfo();
  },

  _renderInfo() {
    $('#infoTitle').textContent = tr(info.name);
    $('#infoBody').textContent = tr(info.body);
  },

  closeInfo() {
    info = null;
    $('#info').classList.remove('active');
  },

  // ---- 屏幕下方的交互提示 ----
  setPrompt(target) {
    if (prompt === target) return;
    prompt = target;
    this._renderPrompt();
  },

  _renderPrompt() {
    const el = $('#prompt');
    if (!prompt) return el.classList.remove('active');
    el.innerHTML = `<kbd>${tr(STR.space)}</kbd>${tr(prompt.kind === 'npc' ? STR.talk : STR.look)} · ${tr(prompt.name)}`;
    el.classList.add('active');
  },

  // ---- 鼠标悬停的名字标签 ----
  setHover(target, x, y) {
    const el = $('#hoverLabel');
    if (!target) return el.classList.remove('active');
    el.textContent = tr(target.name);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.classList.add('active');
  },

  toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = tr(msg);
    $('#toastWrap').appendChild(t);
    setTimeout(() => t.remove(), 3200);
  },

  loading(p) {
    $('#loadingFill').style.width = Math.round(p * 100) + '%';
  },
  loaded() {
    $('#loading').classList.remove('active');
  },

  fatal(msg) {
    const el = $('#fatal');
    el.textContent = tr(msg);
    el.classList.add('active');
  },
};
