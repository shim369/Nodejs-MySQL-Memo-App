# Node.js × MySQL Memo App

**English** | [日本語](README.ja.md)

A server-rendered memo app built with Express, EJS and MySQL. You can create, list, edit and delete memos.

| | Stack |
|---|---|
| Server | Node.js / Express 4 / EJS |
| Database | MySQL (mysql2, placeholders for every query) |
| Styles | SCSS |

## Routes

| Method | Path | Description |
|---|---|---|
| GET | `/` | Memo list |
| GET | `/new` | New memo form |
| POST | `/create` | Create a memo |
| GET | `/edit/:id` | Edit form |
| POST | `/update/:id` | Update a memo |
| POST | `/delete/:id` | Delete a memo |

## Getting started

Create the database and table. The connection settings (`root` / `root` on `localhost`) are in `routes/index.js`.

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
