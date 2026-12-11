// 三语:所有文案都写成 { zh, en, yue } 对象,用 tr() 取当前语言。
export const LANGS = ['zh', 'en', 'yue'];

let lang = 'zh';
const subs = new Set();

export const getLang = () => lang;

export function setLang(l) {
  if (!LANGS.includes(l) || l === lang) return;
  lang = l;
  subs.forEach((f) => f(l));
}

export const onLang = (f) => subs.add(f);

export function tr(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return v[lang] ?? v.zh ?? '';
}
