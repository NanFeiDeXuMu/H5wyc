// 存档:写进 localStorage,关掉再打开可以续玩。
const KEY = 'lingnan_jiefang_v1';

export function loadSave() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* 隐私模式等情况下写不进去,忽略即可 */
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* 同上 */
  }
}
