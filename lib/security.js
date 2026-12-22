const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const createError = require('http-errors');

// 外部から読み込むのは Google Fonts だけ。インラインのスクリプトとスタイルは許可しない
const headers = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      upgradeInsecureRequests: null, // HTTPS 化はリバースプロキシ側で行う
    },
  },
});

// CSRF 対策: ほかのサイトから送られてきた POST を断る。
// ブラウザは POST に Sec-Fetch-Site か Origin を付けるので、それで送信元を確かめる
function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const site = req.get('sec-fetch-site');
  if (site) return site === 'same-origin' || site === 'none' ? next() : next(createError(403));
  const origin = req.get('origin');
  if (origin) {
    let host;
    try { host = new URL(origin).host; } catch { host = null; }
    return host === req.get('host') ? next() : next(createError(403));
  }
  return next(); // curl などブラウザ以外
}

// 書き込みは 1 分に 30 回まで
const writeLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => req.method === 'GET' || req.method === 'HEAD',
});

module.exports = { headers, sameOrigin, writeLimit };
