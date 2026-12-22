const express = require('express');
const createError = require('http-errors');
const db = require('../lib/db');
const validate = require('../lib/validate');

const router = express.Router();

// Express 5 は async ハンドラーの例外をエラーハンドラーへ渡す
router.get('/', async (req, res) => {
  const [items] = await db.query('SELECT id, title FROM memo ORDER BY id ASC');
  res.render('index', { items, title: 'Memo App', maxTitle: validate.MAX_TITLE });
});

router.get('/new', (req, res) => {
  res.render('new', { title: 'Memo App', maxTitle: validate.MAX_TITLE });
});

router.post('/create', async (req, res) => {
  const title = validate.title(req.body.itemName);
  await db.query('INSERT INTO memo (title) VALUES (?)', [title]);
  res.redirect(303, '/');
});

router.post('/delete/:id', async (req, res) => {
  const id = validate.id(req.params.id);
  await db.query('DELETE FROM memo WHERE id = ?', [id]);
  res.redirect(303, '/');
});

router.get('/edit/:id', async (req, res) => {
  const id = validate.id(req.params.id);
  const [rows] = await db.query('SELECT id, title FROM memo WHERE id = ?', [id]);
  if (!rows.length) throw createError(404);
  res.render('edit', { item: rows[0], title: 'Memo App', maxTitle: validate.MAX_TITLE });
});

router.post('/update/:id', async (req, res) => {
  const id = validate.id(req.params.id);
  const title = validate.title(req.body.itemName);
  const [result] = await db.query('UPDATE memo SET title = ? WHERE id = ?', [title, id]);
  if (!result.affectedRows) throw createError(404);
  res.redirect(303, '/');
});

module.exports = router;
