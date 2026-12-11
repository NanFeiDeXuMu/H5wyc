// 叠在 3D 画面上的界面:对话框、信息弹窗、开场契约、提示条。
// 视觉沿用 2D 原型的羊皮纸 + 棕金红配色。
import { tr, setLang, getLang, onLang } from './i18n.js';
import { STR } from './data.js';

const $ = (s) => document.querySelector(s);

let dlg = null; // 当前对话 { npc, lines, i, typing, timer, onEnd }
let info = null; // 当前查看点
let introOpen = false;
let prompt = null;
let flying = false; // 是否处于自由相机
let sceneId = 'courtyard';
let fading = false;

export const ui = {
  get blocking() {
    return !!dlg || !!info || introOpen || fading;
  },

  init({ onReset, onScene, onCam }) {
    // 按钮点完就让出键盘焦点,否则之后按空格会再次触发这个按钮
    document.addEventListener('click', (e) => e.target.closest?.('button')?.blur());
    $('#btnCam').addEventListener('click', onCam);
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

    $('#dlgBox').addEventListener('click', () => this.advance());
    $('#infoClose').addEventListener('click', () => this.closeInfo());
    $('#infoOk').addEventListener('click', () => this.closeInfo());
    $('#info').addEventListener('click', (e) => e.target.id === 'info' && this.closeInfo());

    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (info) this.closeInfo();
        else if (dlg) this.closeDialog();
      } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        if (dlg) (e.preventDefault(), this.advance());
        else if (info) (e.preventDefault(), this.closeInfo());
      }
    });
    this.refresh();
  },

  // 语言切换后重绘所有静态文字
  refresh() {
    const lang = getLang();
    document.documentElement.lang = { zh: 'zh-CN', en: 'en', yue: 'zh-HK' }[lang];
    document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    $('#gameTitle').textContent = tr(STR.title);
    $('#btnScene').textContent = tr(STR.toScene[sceneId === 'courtyard' ? 'street' : 'courtyard']);
    $('#btnReset').textContent = tr(STR.reset);
    $('#hint').textContent = tr(flying ? STR.hintFly : STR.hint);
    $('#btnCam').textContent = tr(flying ? STR.camBack : STR.cam);
    $('#btnCam').classList.toggle('active', flying);
    $('#introTitle').textContent = tr(STR.introTitle);
    $('#introBody').innerHTML = STR.introLines[lang].map((l) => `<p>${l}</p>`).join('');
    $('#introBtn').textContent = tr(STR.introBtn);
    $('#infoOk').textContent = tr(STR.close);
    if (dlg) this._renderLine(true);
    if (info) this._renderInfo();
    this._renderPrompt();
  },

  setScene(id) {
    sceneId = id;
    this.refresh();
  },

  // 黑场过渡:画面全黑时执行 swap(换场景),再淡入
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

  // ---- 对话 ----
  openDialog(npc, onEnd) {
    dlg = { npc, lines: npc.lines, i: 0, typing: false, timer: 0, onEnd };
    $('#dialog').classList.add('active');
    this._renderLine(false);
  },

  _renderLine(instant) {
    clearInterval(dlg.timer);
    const { npc, lines, i } = dlg;
    $('#dlgName').textContent = tr(npc.name);
    $('#dlgRole').textContent = tr(npc.role);
    $('#dlgStep').textContent = `${i + 1} / ${lines.length}`;
    $('#dlgNext').textContent = tr(i < lines.length - 1 ? STR.next : STR.bye);
    const text = tr(lines[i]);
    const el = $('#dlgText');
    if (instant) {
      dlg.typing = false;
      el.textContent = text;
      return;
    }
    // 打字机效果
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
      }
    }, 24);
  },

  advance() {
    if (!dlg) return;
    if (dlg.typing) return this._renderLine(true);
    if (dlg.i < dlg.lines.length - 1) {
      dlg.i++;
      this._renderLine(false);
    } else {
      this.closeDialog();
    }
  },

  closeDialog() {
    if (!dlg) return;
    clearInterval(dlg.timer);
    const done = dlg.onEnd;
    dlg = null;
    $('#dialog').classList.remove('active');
    done?.();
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

  // 加载画面的进度(0~1);done() 收起加载画面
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
