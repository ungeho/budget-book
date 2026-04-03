import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', 'data', 'budget-book.db');

// Ensure data directory exists
import fs from 'node:fs';
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('収入', '支出')),
    category TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK(amount > 0),
    memo TEXT NOT NULL DEFAULT '',
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    type TEXT NOT NULL CHECK(type IN ('収入', '支出')),
    name TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (type, name)
  );

  CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    amount INTEGER NOT NULL CHECK(amount > 0),
    category TEXT NOT NULL,
    cycle TEXT NOT NULL CHECK(cycle IN ('monthly', 'yearly')),
    nextBillingDate TEXT NOT NULL,
    memo TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS budgets (
    category TEXT PRIMARY KEY,
    amount INTEGER NOT NULL CHECK(amount > 0)
  );
`);

// Seed default categories if empty
const catCount = db.prepare('SELECT COUNT(*) as cnt FROM categories').get() as { cnt: number };
if (catCount.cnt === 0) {
  const insertCat = db.prepare('INSERT INTO categories (type, name, sort_order) VALUES (?, ?, ?)');
  const expenseCats = ['食費','住居費','光熱費','通信費','交通費','日用品','衣服','医療費','教育費','娯楽','交際費','その他'];
  const incomeCats = ['給与','副業','投資','臨時収入','その他'];

  const seedAll = db.transaction(() => {
    expenseCats.forEach((name, i) => insertCat.run('支出', name, i));
    incomeCats.forEach((name, i) => insertCat.run('収入', name, i));
  });
  seedAll();
}

export default db;
