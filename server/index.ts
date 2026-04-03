import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

// ===== Transactions =====
app.get('/api/transactions', (_req, res) => {
  const rows = db.prepare('SELECT * FROM transactions ORDER BY date DESC, createdAt DESC').all();
  res.json(rows);
});

app.post('/api/transactions', (req, res) => {
  const { id, date, type, category, amount, memo, createdAt } = req.body;
  db.prepare(
    'INSERT INTO transactions (id, date, type, category, amount, memo, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, date, type, category, amount, memo ?? '', createdAt);
  res.status(201).json({ id });
});

app.post('/api/transactions/bulk', (req, res) => {
  const items: Array<{ id: string; date: string; type: string; category: string; amount: number; memo: string; createdAt: string }> = req.body;
  const insert = db.prepare(
    'INSERT INTO transactions (id, date, type, category, amount, memo, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const bulkInsert = db.transaction(() => {
    for (const t of items) {
      insert.run(t.id, t.date, t.type, t.category, t.amount, t.memo ?? '', t.createdAt);
    }
  });
  bulkInsert();
  res.status(201).json({ count: items.length });
});

app.put('/api/transactions/:id', (req, res) => {
  const { date, type, category, amount, memo } = req.body;
  const result = db.prepare(
    'UPDATE transactions SET date=?, type=?, category=?, amount=?, memo=? WHERE id=?'
  ).run(date, type, category, amount, memo ?? '', req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

app.delete('/api/transactions/:id', (req, res) => {
  db.prepare('DELETE FROM transactions WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ===== Categories =====
app.get('/api/categories', (_req, res) => {
  const rows = db.prepare('SELECT type, name FROM categories ORDER BY sort_order').all() as Array<{ type: string; name: string }>;
  const expense = rows.filter((r) => r.type === '支出').map((r) => r.name);
  const income = rows.filter((r) => r.type === '収入').map((r) => r.name);
  res.json({ expense, income });
});

app.post('/api/categories', (req, res) => {
  const { type, name } = req.body;
  const maxOrder = db.prepare('SELECT MAX(sort_order) as m FROM categories WHERE type=?').get(type) as { m: number | null };
  try {
    db.prepare('INSERT INTO categories (type, name, sort_order) VALUES (?, ?, ?)').run(type, name, (maxOrder.m ?? -1) + 1);
    res.status(201).json({ ok: true });
  } catch {
    res.status(409).json({ error: 'Already exists' });
  }
});

// ===== Subscriptions =====
app.get('/api/subscriptions', (_req, res) => {
  const rows = db.prepare('SELECT * FROM subscriptions').all();
  res.json(rows);
});

app.post('/api/subscriptions', (req, res) => {
  const { id, name, amount, category, cycle, nextBillingDate, memo } = req.body;
  db.prepare(
    'INSERT INTO subscriptions (id, name, amount, category, cycle, nextBillingDate, memo) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, name, amount, category, cycle, nextBillingDate, memo ?? '');
  res.status(201).json({ id });
});

app.delete('/api/subscriptions/:id', (req, res) => {
  db.prepare('DELETE FROM subscriptions WHERE id=?').run(req.params.id);
  res.json({ ok: true });
});

// ===== Budgets =====
app.get('/api/budgets', (_req, res) => {
  const rows = db.prepare('SELECT * FROM budgets').all();
  res.json(rows);
});

app.put('/api/budgets/:category', (req, res) => {
  const { amount } = req.body;
  db.prepare(
    'INSERT INTO budgets (category, amount) VALUES (?, ?) ON CONFLICT(category) DO UPDATE SET amount=excluded.amount'
  ).run(req.params.category, amount);
  res.json({ ok: true });
});

app.delete('/api/budgets/:category', (req, res) => {
  db.prepare('DELETE FROM budgets WHERE category=?').run(req.params.category);
  res.json({ ok: true });
});

// ===== Static files (production) =====
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('{*path}', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Budget Book server running on http://0.0.0.0:${PORT}`);
});
