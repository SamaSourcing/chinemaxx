// Base SQLite + schéma. Un seul fichier, aucune dépendance à un serveur externe.
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = process.env.DATA_DIR ?? path.resolve(process.cwd(), "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new Database(path.join(DATA_DIR, "chinemaxx.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  email       TEXT UNIQUE,
  phone       TEXT UNIQUE,
  password_hash TEXT,
  name        TEXT,
  role        TEXT NOT NULL DEFAULT 'client',
  provider    TEXT,
  provider_id TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS otp_codes (
  phone      TEXT NOT NULL,
  code       TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS categories (
  slug     TEXT PRIMARY KEY,
  label_fr TEXT NOT NULL,
  parent   TEXT,
  sort     INTEGER NOT NULL DEFAULT 0,
  active   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS products (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  name_fr          TEXT,
  description      TEXT,
  description_fr   TEXT,
  category         TEXT NOT NULL,
  subcategory      TEXT,
  price_usd        REAL NOT NULL DEFAULT 0,
  price_is_estimate INTEGER NOT NULL DEFAULT 1,
  image            TEXT,
  active           INTEGER NOT NULL DEFAULT 1,
  sort             INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS carts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  ref         TEXT NOT NULL,
  user_id     INTEGER REFERENCES users(id),
  customer    TEXT,
  phone       TEXT,
  total_usd   REAL NOT NULL DEFAULT 0,
  units       INTEGER NOT NULL DEFAULT 0,
  items       INTEGER NOT NULL DEFAULT 0,
  message     TEXT,
  status      TEXT NOT NULL DEFAULT 'recu',
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cart_lines (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  cart_id       INTEGER NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id    TEXT NOT NULL,
  name          TEXT NOT NULL,
  quantity      INTEGER NOT NULL,
  unit_price_usd REAL NOT NULL,
  subtotal_usd  REAL NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cart_lines_cart ON cart_lines(cart_id);
CREATE INDEX IF NOT EXISTS idx_carts_created ON carts(created_at DESC);
`);
