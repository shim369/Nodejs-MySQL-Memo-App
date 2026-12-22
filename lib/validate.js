const createError = require('http-errors');

const MAX_TITLE = 255; // memo.title は VARCHAR(255)

// メモの内容: 前後の空白を除いて 1〜255 文字
function title(value) {
  if (typeof value !== 'string') throw createError(400, 'メモの内容がありません');
  const t = value.trim();
  if (!t || [...t].length > MAX_TITLE) throw createError(400, `メモは 1〜${MAX_TITLE} 文字で書いてください`);
  return t;
}

// URL の :id は正の整数だけ通す
function id(value) {
  if (!/^[1-9]\d{0,9}$/.test(value)) throw createError(404);
  return Number(value);
}

module.exports = { title, id, MAX_TITLE };
