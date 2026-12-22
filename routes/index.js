const express = require('express');
const createError = require('http-errors');
const db = require('../lib/db');

const router = express.Router();

// Express 5 は async ハンドラーの例外をエラーハンドラーへ渡す
router.get('/', async (req, res) => {
  const [items] = await db.query('SELECT id, title FROM memo ORDER BY id ASC');
  res.render('index', { items, title: 'Memo App' });
});

router.get('/new', (req, res) => {
  res.render('new', { title: 'Memo App' });
});

router.post('/create', async (req, res) => {
  await db.query('INSERT INTO memo (title) VALUES (?)', [req.body.itemName]);
  res.redirect('/');
});

router.post('/delete/:id', async (req, res) => {
  await db.query('DELETE FROM memo WHERE id = ?', [req.params.id]);
  res.redirect('/');
});

router.get('/edit/:id', async (req, res) => {
  const [rows] = await db.query('SELECT id, title FROM memo WHERE id = ?', [req.params.id]);
  if (!rows.length) throw createError(404);
  res.render('edit', { item: rows[0], title: 'Memo App' });
});

router.post('/update/:id', async (req, res) => {
  await db.query('UPDATE memo SET title = ? WHERE id = ?', [req.body.itemName, req.params.id]);
  res.redirect('/');
});

module.exports = router;
