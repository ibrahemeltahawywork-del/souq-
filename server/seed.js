import db, { hash } from './db.js'
// Demo accounts are always (re)created with their known passwords, even if the DB already has users.
const demo = [['المدير', '01000000000', 'admin123', 'admin'], ['أبو أحمد', '01000000001', '123456', 'vendor'], ['حاج سيد', '01000000002', '123456', 'vendor'], ['عميل تجريبي', '01000000003', '123456', 'customer']]
const up = db.prepare(`INSERT INTO users(name,phone,password_hash,role) VALUES(?,?,?,?) ON CONFLICT(phone) DO UPDATE SET password_hash=excluded.password_hash, role=excluded.role`)
demo.forEach(([n, p, pw, r]) => up.run(n, p, hash(pw), r))
const uid = p => db.prepare('SELECT id FROM users WHERE phone=?').get(p).id
if (!db.prepare('SELECT COUNT(*) c FROM categories').get().c) {
  const c = db.prepare('INSERT INTO categories(name,icon) VALUES(?,?)')
  const cats = [['مطاعم', '🍔'], ['سوبر ماركت', '🛒'], ['صيدليات', '💊'], ['خضار وفاكهة', '🥬']].map(x => c.run(...x).lastInsertRowid)
  const s = db.prepare('INSERT INTO shops(owner_id,category_id,name,description,address,phone,delivery_fee,commission_pct,is_active) VALUES(?,?,?,?,?,?,?,?,1)')
  const s1 = s.run(uid('01000000001'), cats[0], 'مطعم الريان', 'فطير وكبدة وسندوتشات', 'شارع المحطة', '01000000001', 10, 10).lastInsertRowid
  const s2 = s.run(uid('01000000002'), cats[1], 'سوبر ماركت السلام', 'كل احتياجات البيت', 'الشارع الرئيسي', '01000000002', 15, 8).lastInsertRowid
  const p = db.prepare('INSERT INTO products(shop_id,name,description,price,section) VALUES(?,?,?,?,?)')
  ;[['فطيرة مشلتتة', 'عسل وقشطة', 60, 'فطير'], ['فطيرة جبنة', '', 50, 'فطير'], ['ساندوتش كبدة', '', 25, 'سندوتشات'], ['بيبسي', '', 15, 'مشروبات']].forEach(r => p.run(s1, ...r))
  ;[['أرز 1 كيلو', '', 35, 'بقالة'], ['سكر 1 كيلو', '', 30, 'بقالة'], ['زيت 1 لتر', '', 70, 'بقالة'], ['شاي', '', 45, 'بقالة']].forEach(r => p.run(s2, ...r))
}
console.log('seeded. admin: 01000000000 / admin123 | vendor: 01000000001 / 123456 | customer: 01000000003 / 123456')
