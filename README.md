# Node.js × MySQL Memo App

**English** | [日本語](README.ja.md)

A server-rendered memo app built with Express, EJS and MySQL. Memos hang like sheets of paper on a clothesline: you can create, list, edit and delete them.

![Memo list](docs/screenshots/index.png)

| Edit page |
|---|
| ![Edit page](docs/screenshots/edit.png) |

### Mobile

<p>
  <img src="docs/screenshots/mobile.png" alt="Memo list on mobile" width="260">
  &nbsp;
  <img src="docs/screenshots/mobile-edit.png" alt="Edit page on mobile" width="260">
</p>

| | Stack |
|---|---|
| Server | Node.js 22.9+ / Express 5 / EJS 7 |
| Database | MySQL (mysql2 connection pool, placeholders for every query) |
| Front end | Plain CSS / JavaScript, animations with [lottie-web](https://github.com/airbnb/lottie-web) |

## Routes

| Method | Path | Description |
|---|---|---|
| GET | `/` | Memo list and new memo form |
| GET | `/new` | New memo form |
| POST | `/create` | Create a memo |
| GET | `/edit/:id` | Edit form |
| POST | `/update/:id` | Update a memo |
| POST | `/delete/:id` | Delete a memo |

## Getting started

Create the database and table. Use a dedicated MySQL user with access to this database only rather than `root`.

```sql
CREATE DATABASE memoapp;
USE memoapp;
CREATE TABLE memo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL
);

CREATE USER 'memoapp'@'localhost' IDENTIFIED BY '<password>';
GRANT SELECT, INSERT, UPDATE, DELETE ON memoapp.memo TO 'memoapp'@'localhost';
```

Copy `.env.example` to `.env` and fill in the connection settings (`.env` is git-ignored).

```bash
cp .env.example .env
npm install
npm start   # http://localhost:3000
```

| Variable | Default | |
|---|---|---|
| `DB_HOST` / `DB_PORT` | `localhost` / `3306` | |
| `DB_USER` / `DB_PASSWORD` | `root` / – | |
| `DB_NAME` | `memoapp` | |
| `PORT` | `3000` | |
| `NODE_ENV` | – | `development` shows error details and stack traces |
| `TRUST_PROXY` | – | Set (e.g. `1`) when running behind a reverse proxy |

## Security

- Security headers and a Content Security Policy via helmet (no inline scripts or styles; only Google Fonts is allowed as an outside source)
- CSRF protection: POSTs from other sites are rejected with 403, using the `Sec-Fetch-Site` / `Origin` headers browsers send
- Rate limit on write requests (30 per minute per IP)
- Input validation: memo text is 1–255 characters after trimming, `:id` must be a positive integer; request body size is limited
- All SQL uses placeholders; all output is escaped by EJS
- Error details are only shown when `NODE_ENV=development`

## Animations

The Lottie data lives in `lottie/*.json` and is bundled into `public/js/animations.js`.

```bash
node tools/build-lottie.js           # rebuild the shapes and bundle
node tools/build-lottie.js --bundle  # bundle only, after editing lottie/*.json by hand
```

The "動きを止める" (stop motion) button in the header pauses every animation, and the app follows `prefers-reduced-motion` by default.
