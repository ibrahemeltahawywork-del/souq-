import db, { hash, normPhone } from './db.js'
// Demo accounts are always (re)created with their known passwords, even if the DB already has users.
const prod = process.env.NODE_ENV === 'production' && process.env.SEED_DEMO !== '1' // SEED_DEMO=1 seeds the demo shops and accounts even in production (test hosting)
if (prod && !process.env.ADMIN_PASSWORD) { console.log('production: set ADMIN_PASSWORD to create the admin account. Skipping seed.'); process.exit(0) }
const demo = prod ? [['المدير', process.env.ADMIN_PHONE || '01000000000', process.env.ADMIN_PASSWORD, 'admin']] : [['المدير', '01000000000', 'admin123', 'admin'], ['أبو أحمد', '01000000001', '123456', 'vendor'], ['حاج سيد', '01000000002', '123456', 'vendor'], ['عميل تجريبي', '01000000003', '123456', 'customer']]
if (prod) demo[0][1] = normPhone(demo[0][1])
const up = db.prepare(`INSERT INTO users(name,phone,password_hash,role) VALUES(?,?,?,?) ON CONFLICT(phone) DO UPDATE SET password_hash=excluded.password_hash, role=excluded.role`)
demo.forEach(([n, p, pw, r]) => up.run(n, p, hash(pw), r))
const uid = p => db.prepare('SELECT id FROM users WHERE phone=?').get(p).id
if (!db.prepare('SELECT COUNT(*) c FROM categories').get().c) {
  const c = db.prepare('INSERT INTO categories(name,icon) VALUES(?,?)')
  const cats = [['مطاعم', '🍔'], ['سوبر ماركت', '🛒'], ['صيدليات', '💊'], ['خضار وفاكهة', '🥬']].map(x => c.run(...x).lastInsertRowid)
  if (!prod) {
  const s = db.prepare('INSERT INTO shops(owner_id,category_id,name,description,address,phone,delivery_fee,commission_pct,is_active,image_url) VALUES(?,?,?,?,?,?,?,?,1,?)')
  const s1 = s.run(uid('01000000001'), cats[0], 'مطعم الريان', 'فطير وكبدة وسندوتشات', 'شارع المحطة', '01000000001', 10, 10, '/photos/cover-restaurant.jpg').lastInsertRowid
  const s2 = s.run(uid('01000000002'), cats[1], 'سوبر ماركت السلام', 'كل احتياجات البيت', 'الشارع الرئيسي', '01000000002', 15, 8, '/photos/cover-super.jpg').lastInsertRowid
  const s3 = s.run(uid('01000000002'), cats[2], 'صيدلية الشفاء', 'أدوية ومستلزمات', 'جنب الوحدة الصحية', '01000000002', 12, 0, '').lastInsertRowid
  const s4 = s.run(uid('01000000001'), cats[3], 'خضار الفلاح', 'خضار وفاكهة طازجة كل يوم', 'السوق القديم', '01000000001', 10, 0, '/photos/cover-produce.jpg').lastInsertRowid
  ;[[s1, 25], [s2, 35], [s3, 20], [s4, 30]].forEach(([id, m]) => db.prepare('UPDATE shops SET prep_min=? WHERE id=?').run(m, id))
  const p = db.prepare('INSERT INTO products(shop_id,name,description,price,section,image_url) VALUES(?,?,?,?,?,?)')
  ;[['فطيرة مشلتتة', 'عسل وقشطة', 60, 'فطير', '/photos/pastry.jpg'], ['فطيرة جبنة', '', 50, 'فطير', ''], ['ساندوتش كبدة', '', 25, 'سندوتشات', '/photos/sandwich.jpg'], ['بيبسي', '', 15, 'مشروبات', ''], ['عصير مانجو', 'طازج', 20, 'مشروبات', '/photos/mango.jpg'], ['بطاطس مقلية', 'حجم كبير', 30, 'جانبية', '/photos/fries.jpg'], ['فطيرة لحمة مفرومة', '', 75, 'فطير', '']].forEach(r => p.run(s1, ...r))
  ;[['أرز 1 كيلو', '', 35, 'بقالة', ''], ['سكر 1 كيلو', '', 30, 'بقالة', ''], ['زيت 1 لتر', '', 70, 'بقالة', ''], ['شاي', '', 45, 'بقالة', '/photos/tea.jpg'], ['مكرونة', '', 15, 'بقالة', '/photos/pasta.jpg'], ['لبن', 'علبة لتر', 38, 'ألبان', '/photos/milk.jpg'], ['جبنة رومي', 'ربع كيلو', 60, 'ألبان', '/photos/cheese.jpg']].forEach(r => p.run(s2, ...r))
  ;[['بنادول', 'شريط', 28, 'أدوية', ''], ['فيتامين سي', '', 55, 'فيتامينات', '']].forEach(r => p.run(s3, ...r))
  ;[['طماطم', 'كيلو', 22, 'خضار', '/photos/tomato.jpg'], ['خيار', 'كيلو', 18, 'خضار', ''], ['برتقال', 'كيلو', 25, 'فاكهة', '/photos/orange.jpg']].forEach(r => p.run(s4, ...r))
  }
}
console.log(prod ? 'seeded admin and categories.' : 'seeded. admin: 01000000000 / admin123 | vendor: 01000000001 / 123456 | customer: 01000000003 / 123456')
