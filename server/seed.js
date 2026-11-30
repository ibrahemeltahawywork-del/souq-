import db, { hash } from './db.js'
if (db.prepare('SELECT COUNT(*) c FROM users').get().c) { console.log('already seeded'); process.exit(0) }
const u = db.prepare('INSERT INTO users(name,phone,password_hash,role) VALUES(?,?,?,?)')
u.run('المدير', '01000000000', hash('admin123'), 'admin')
const v1 = u.run('أبو أحمد', '01000000001', hash('123456'), 'vendor').lastInsertRowid
const v2 = u.run('حاج سيد', '01000000002', hash('123456'), 'vendor').lastInsertRowid
u.run('عميل تجريبي', '01000000003', hash('123456'), 'customer')
const c = db.prepare('INSERT INTO categories(name,icon) VALUES(?,?)')
const cats = [['مطاعم','🍔'],['سوبر ماركت','🛒'],['صيدليات','💊'],['خضار وفاكهة','🥬']].map(x => c.run(...x).lastInsertRowid)
const s = db.prepare('INSERT INTO shops(owner_id,category_id,name,description,address,phone,delivery_fee,commission_pct,is_active) VALUES(?,?,?,?,?,?,?,?,1)')
const s1 = s.run(v1, cats[0], 'مطعم الريان', 'فطير وكبدة وسندوتشات', 'شارع المحطة', '01000000001', 10, 10).lastInsertRowid
const s2 = s.run(v2, cats[1], 'سوبر ماركت السلام', 'كل احتياجات البيت', 'الشارع الرئيسي', '01000000002', 15, 8).lastInsertRowid
const p = db.prepare('INSERT INTO products(shop_id,name,description,price,section) VALUES(?,?,?,?,?)')
;[['فطيرة مشلتتة','عسل وقشطة',60,'فطير'],['فطيرة جبنة','',50,'فطير'],['ساندوتش كبدة','',25,'سندوتشات'],['بيبسي','',15,'مشروبات']].forEach(r => p.run(s1, ...r.slice(0,1), r[1], r[2], r[3]))
;[['أرز 1 كيلو','',35,'بقالة'],['سكر 1 كيلو','',30,'بقالة'],['زيت 1 لتر','',70,'بقالة'],['شاي','',45,'بقالة']].forEach(r => p.run(s2, r[0], r[1], r[2], r[3]))
console.log('seeded. admin: 01000000000 / admin123 | vendor: 01000000001 / 123456 | customer: 01000000003 / 123456')
