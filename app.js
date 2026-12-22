const createError = require('http-errors');
const express = require('express');
const path = require('path');
const logger = require('morgan');

const indexRouter = require('./routes/index');
const security = require('./lib/security');

const app = express();
const isDev = process.env.NODE_ENV === 'development';

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.disable('x-powered-by');
// リバースプロキシ の後ろで動かすときは TRUST_PROXY=1 などを渡す(レート制限が利用者ごとに数えられるように)
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);

app.use(logger(isDev ? 'dev' : 'combined'));
app.use(security.headers);
app.use(express.static(path.join(__dirname, 'public')));
app.use(security.sameOrigin);
app.use(security.writeLimit);
app.use(express.urlencoded({ extended: false, limit: '10kb', parameterLimit: 10 }));

app.use('/', indexRouter);

// 404
app.use((req, res, next) => {
  next(createError(404));
});

// エラーハンドラー: NODE_ENV=development のときだけ詳細を見せる。
// それ以外は、利用者に見せてよいエラー(4xx)の文言だけを出す
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.locals.message = isDev || (status < 500 && err.expose) ? err.message : 'サーバーでエラーが起きました';
  res.locals.error = isDev ? err : { status };
  res.status(status);
  res.render('error', { title: 'Memo App' });
});

module.exports = app;
