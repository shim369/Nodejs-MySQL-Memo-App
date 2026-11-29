# Node.js × MySQL Memo App

[English](README.md) | **日本語**

Express・EJS・MySQL で作った、サーバー側で画面を作るメモアプリです。メモの作成・一覧・編集・削除ができます。

| | 技術 |
|---|---|
| サーバー | Node.js / Express 4 / EJS |
| データベース | MySQL(mysql2。すべてのクエリでプレースホルダーを使用) |
| スタイル | SCSS |

## ルート

| メソッド | パス | 内容 |
|---|---|---|
| GET | `/` | メモの一覧 |
| GET | `/new` | 新規作成フォーム |
| POST | `/create` | メモを作成 |
| GET | `/edit/:id` | 編集フォーム |
| POST | `/update/:id` | メモを更新 |
| POST | `/delete/:id` | メモを削除 |

## 起動方法

データベースとテーブルを作ります。接続情報(`localhost` の `root` / `root`)は `routes/index.js` にあります。

```sql
CREATE DATABASE memoapp;
USE memoapp;
CREATE TABLE memo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL
);
```

```bash
npm install
npm start   # http://localhost:3000
```
