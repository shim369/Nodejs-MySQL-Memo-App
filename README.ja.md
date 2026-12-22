# Node.js × MySQL Memo App

[English](README.md) | **日本語**

Express・EJS・MySQL で作った、サーバーで描画するメモアプリです。メモは物干しロープに吊るした紙のように並び、作成・一覧・編集・削除ができます。

![メモ一覧](docs/screenshots/index.png)

| 編集ページ |
|---|
| ![編集ページ](docs/screenshots/edit.png) |

### スマートフォン

<p>
  <img src="docs/screenshots/mobile.png" alt="スマートフォンのメモ一覧" width="260">
  &nbsp;
  <img src="docs/screenshots/mobile-edit.png" alt="スマートフォンの編集ページ" width="260">
</p>

| | 使っているもの |
|---|---|
| サーバー | Node.js 22.9 以上 / Express 5 / EJS 7 |
| データベース | MySQL(mysql2 の接続プール。クエリはすべてプレースホルダー) |
| 画面 | CSS・JavaScript(フレームワークなし)。アニメーションは [lottie-web](https://github.com/airbnb/lottie-web) |

## ルート

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/` | メモ一覧と作成フォーム |
| GET | `/new` | 作成フォーム |
| POST | `/create` | メモを作成 |
| GET | `/edit/:id` | 編集フォーム |
| POST | `/update/:id` | メモを更新 |
| POST | `/delete/:id` | メモを削除 |

## 動かし方

データベースとテーブルを作ります。MySQL のユーザーは `root` ではなく、このデータベースだけを扱える専用ユーザーにしてください。

```sql
CREATE DATABASE memoapp;
USE memoapp;
CREATE TABLE memo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL
);

CREATE USER 'memoapp'@'localhost' IDENTIFIED BY '<パスワード>';
GRANT SELECT, INSERT, UPDATE, DELETE ON memoapp.memo TO 'memoapp'@'localhost';
```

`.env.example` を `.env` にコピーして接続先を書きます(`.env` は Git に入りません)。

```bash
cp .env.example .env
npm install
npm start   # http://localhost:3000
```

| 環境変数 | 既定値 | |
|---|---|---|
| `DB_HOST` / `DB_PORT` | `localhost` / `3306` | |
| `DB_USER` / `DB_PASSWORD` | `root` / なし | |
| `DB_NAME` | `memoapp` | |
| `PORT` | `3000` | |
| `NODE_ENV` | なし | `development` のときだけエラーの詳細とスタックを表示 |
| `TRUST_PROXY` | なし | リバースプロキシの後ろで動かすときに設定(例: `1`) |

## セキュリティ

- helmet でセキュリティヘッダーと CSP を付ける(インラインのスクリプト・スタイルは不可。外部は Google Fonts だけ許可)
- CSRF 対策: ブラウザが付ける `Sec-Fetch-Site` / `Origin` を見て、ほかのサイトからの POST を 403 で断る
- 書き込み系のリクエストにレート制限(IP ごとに 1 分 30 回)
- 入力チェック: メモは前後の空白を除いて 1〜255 文字、`:id` は正の整数だけ。リクエスト本文の大きさも制限
- SQL はすべてプレースホルダー、画面への出力はすべて EJS でエスケープ
- エラーの詳細は `NODE_ENV=development` のときだけ表示

## アニメーション

Lottie のデータは `lottie/*.json` にあり、`public/js/animations.js` にまとめて読み込みます。

```bash
node tools/build-lottie.js           # 図形から作り直して、まとめ直す
node tools/build-lottie.js --bundle  # lottie/*.json を手で編集したあと、まとめ直すだけ
```

ヘッダーの「動きを止める」ですべてのアニメーションを止められます。OS の「視差効果を減らす」(`prefers-reduced-motion`)にも従います。
