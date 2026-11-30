import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'path'
import { fileURLToPath } from 'url'
// DB file always lives in server/, no matter which folder you run node from
const db = new Database(process.env.DB_FILE || path.join(path.dirname(fileURLToPath(import.meta.url)), 'souq.db'))
db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON')
db.exec(`
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'customer', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY, name TEXT NOT NULL, icon TEXT DEFAULT '🏪');
CREATE TABLE IF NOT EXISTS shops(id INTEGER PRIMARY KEY, owner_id INTEGER NOT NULL REFERENCES users(id), category_id INTEGER NOT NULL REFERENCES categories(id), name TEXT NOT NULL, description TEXT DEFAULT '', address TEXT DEFAULT '', phone TEXT DEFAULT '', delivery_fee REAL DEFAULT 10, min_order REAL DEFAULT 0, commission_pct REAL DEFAULT 10, is_active INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE, name TEXT NOT NULL, description TEXT DEFAULT '', price REAL NOT NULL, section TEXT DEFAULT '', available INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES users(id), shop_id INTEGER NOT NULL REFERENCES shops(id), status TEXT NOT NULL DEFAULT 'new', subtotal REAL, delivery_fee REAL, commission REAL, total REAL, address TEXT, phone TEXT, note TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INTEGER, name TEXT, price REAL, qty INTEGER);
CREATE INDEX IF NOT EXISTS idx_products_shop ON products(shop_id);
CREATE INDEX IF NOT EXISTS idx_orders_shop ON orders(shop_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
`)
db.exec(`CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY, order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id), shop_id INTEGER NOT NULL REFERENCES shops(id), customer_id INTEGER NOT NULL REFERENCES users(id), rating INTEGER NOT NULL, comment TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP); CREATE INDEX IF NOT EXISTS idx_reviews_shop ON reviews(shop_id);`)
if (!db.prepare('PRAGMA table_info(shops)').all().some(c => c.name === 'prep_min')) db.exec('ALTER TABLE shops ADD COLUMN prep_min INTEGER DEFAULT 30')
if (!db.prepare('PRAGMA table_info(shops)').all().some(c => c.name === 'is_open')) db.exec('ALTER TABLE shops ADD COLUMN is_open INTEGER DEFAULT 1')
// lightweight migrations: add image_url columns on older databases
for (const t of ['shops', 'products']) if (!db.prepare(`PRAGMA table_info(${t})`).all().some(c => c.name === 'image_url')) db.exec(`ALTER TABLE ${t} ADD COLUMN image_url TEXT DEFAULT ''`)
export const hash = p => bcrypt.hashSync(p, 10)
export const check = (p, h) => bcrypt.compareSync(p, h)
export default db
// normalize phone: Arabic digits -> latin, strip spaces and symbols
export const normPhone = p => String(p || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '')
