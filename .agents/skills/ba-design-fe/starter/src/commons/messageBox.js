// Promise<boolean> for questions/deletes; Promise<void> for notices.
let handler;
let pending = [];
export const messageBox = {
  install(app) { app.config.globalProperties.$messageBox = messageBox; },
  _register(fn) { handler = fn; return () => { if (handler === fn) handler = undefined; }; },
  _settle(value) { const next = pending.shift(); if (next) next(value); },
  _open(type, title, message) { if (!handler) return Promise.reject(new Error('MessageBoxHost is not mounted')); return new Promise(resolve => { pending.push(resolve); handler({ type, title, message }); }); },
  showDelete(message, title = 'Xác nhận xóa') { return this._open('delete', title, message); },
  showQuestion(message, title = 'Xác nhận') { return this._open('question', title, message); },
  showError(message, title = 'Lỗi') { return this._open('error', title, message).then(() => undefined); },
  showSuccess(message, title = 'Thành công') { return this._open('success', title, message).then(() => undefined); },
  showWarning(message, title = 'Cảnh báo') { return this._open('warning', title, message).then(() => undefined); },
};
export default messageBox;
