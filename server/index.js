import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import db, { hash, check, normPhone } from './db.js'

const SECRET = process.env.JWT_SECRET || 'change-me-in-production'
const app = express()
app.use(cors()); app.use(express.json())
const wrap = fn => (req, res) => { try { fn(req, res) } catch (e) { console.error(e); res.status(500).json({ error: 'خطأ في السيرفر' }) } }
const cleanUrl = u => (/^(https?:\/\/|\/)/.test(String(u || '').trim()) ? String(u).trim().slice(0, 500) : '')
const sign = u => jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: '30d' })
const pub = u => ({ id: u.id, name: u.name, phone: u.phone, role: u.role })

function auth(...roles) {
  return (req, res, next) => {
    try {
      const t = (req.headers.authorization || '').replace('Bearer ', '')
      const { id } = jwt.verify(t, SECRET)
      const u = db.prepare('SELECT * FROM users WHERE id=?').get(id)
      if (!u || (roles.length && !roles.includes(u.role))) return res.status(403).json({ error: 'غير مسموح' })
      req.user = u; next()
    } catch { res.status(401).json({ error: 'سجل الدخول أولا' }) }
  }
}
const myShop = u => db.prepare('SELECT * FROM shops WHERE owner_id=?').get(u.id)

// ---- auth
app.post('/api/auth/register', wrap((req, res) => {
  const { name, password, role, shop } = req.body
  const phone = normPhone(req.body.phone)
  if (!name || !phone || !password || password.length < 6) return res.status(400).json({ error: 'الاسم والموبايل وكلمة سر 6 حروف على الأقل' })
  const r = role === 'vendor' ? 'vendor' : 'customer'
  if (r === 'vendor' && (!shop?.name || !shop?.category_id)) return res.status(400).json({ error: 'بيانات المحل ناقصة' })
  if (db.prepare('SELECT 1 FROM users WHERE phone=?').get(phone)) return res.status(409).json({ error: 'الموبايل مسجل قبل كده' })
  const tx = db.transaction(() => {
    const id = db.prepare('INSERT INTO users(name,phone,password_hash,role) VALUES(?,?,?,?)').run(name, phone, hash(password), r).lastInsertRowid
    if (r === 'vendor') db.prepare('INSERT INTO shops(owner_id,category_id,name,description,address,phone,delivery_fee) VALUES(?,?,?,?,?,?,?)')
      .run(id, shop.category_id, shop.name, shop.description || '', shop.address || '', phone, Number(shop.delivery_fee) || 10)
    return id
  })
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(tx())
  res.json({ token: sign(user), user: pub(user) })
}))
app.post('/api/auth/login', wrap((req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE phone=?').get(normPhone(req.body.phone))
  if (!u || !check(req.body.password || '', u.password_hash)) return res.status(401).json({ error: 'بيانات الدخول غلط' })
  res.json({ token: sign(u), user: pub(u) })
}))
app.get('/api/me', auth(), wrap((req, res) => res.json(pub(req.user))))

// ---- public catalog
app.get('/api/categories', wrap((_, res) => res.json(db.prepare('SELECT * FROM categories').all())))
app.get('/api/shops', wrap((req, res) => {
  const { category, q } = req.query
  let sql = `SELECT s.id,s.name,s.description,s.address,s.image_url,s.delivery_fee,s.min_order,s.category_id,c.name category_name,c.icon FROM shops s JOIN categories c ON c.id=s.category_id WHERE s.is_active=1`
  const args = []
  if (category) { sql += ' AND s.category_id=?'; args.push(category) }
  if (q) { sql += ' AND (s.name LIKE ? OR s.description LIKE ? OR EXISTS(SELECT 1 FROM products p WHERE p.shop_id=s.id AND p.available=1 AND p.name LIKE ?))'; args.push(`%${q}%`, `%${q}%`, `%${q}%`) }
  res.json(db.prepare(sql + ' ORDER BY s.name').all(...args))
}))
app.get('/api/shops/:id', wrap((req, res) => {
  const s = db.prepare('SELECT s.id,s.name,s.description,s.address,s.image_url,s.delivery_fee,s.min_order,s.category_id,c.name category_name,c.icon FROM shops s JOIN categories c ON c.id=s.category_id WHERE s.id=? AND s.is_active=1').get(req.params.id)
  if (!s) return res.status(404).json({ error: 'المحل مش موجود' })
  s.products = db.prepare('SELECT id,name,description,price,section,image_url FROM products WHERE shop_id=? AND available=1 ORDER BY section,id').all(s.id)
  res.json(s)
}))

// ---- customer orders
app.post('/api/orders', auth('customer', 'vendor', 'admin'), wrap((req, res) => {
  const { shop_id, items, address, phone, note } = req.body
  const shop = db.prepare('SELECT * FROM shops WHERE id=? AND is_active=1').get(shop_id)
  if (!shop) return res.status(404).json({ error: 'المحل مش متاح' })
  if (!address || !phone || !Array.isArray(items) || !items.length) return res.status(400).json({ error: 'العنوان والموبايل والمنتجات مطلوبين' })
  const lines = []
  for (const it of items) {
    const p = db.prepare('SELECT * FROM products WHERE id=? AND shop_id=? AND available=1').get(it.product_id, shop.id)
    const qty = Math.floor(Number(it.qty))
    if (!p || !(qty > 0) || qty > 100) return res.status(400).json({ error: 'منتج غير متاح في الطلب' })
    lines.push({ p, qty })
  }
  const subtotal = lines.reduce((a, l) => a + l.p.price * l.qty, 0) // prices always taken from DB
  if (subtotal < shop.min_order) return res.status(400).json({ error: `الحد الأدنى للطلب ${shop.min_order} جنيه` })
  const commission = +(subtotal * shop.commission_pct / 100).toFixed(2)
  const total = subtotal + shop.delivery_fee
  const id = db.transaction(() => {
    const oid = db.prepare('INSERT INTO orders(customer_id,shop_id,subtotal,delivery_fee,commission,total,address,phone,note) VALUES(?,?,?,?,?,?,?,?,?)')
      .run(req.user.id, shop.id, subtotal, shop.delivery_fee, commission, total, address, phone, note || '').lastInsertRowid
    const ins = db.prepare('INSERT INTO order_items(order_id,product_id,name,price,qty) VALUES(?,?,?,?,?)')
    lines.forEach(l => ins.run(oid, l.p.id, l.p.name, l.p.price, l.qty))
    return oid
  })()
  res.json({ id, total })
}))
const withItems = rows => rows.map(o => ({ ...o, items: db.prepare('SELECT name,price,qty FROM order_items WHERE order_id=?').all(o.id) }))
app.get('/api/orders', auth(), wrap((req, res) => res.json(withItems(db.prepare('SELECT o.*,s.name shop_name FROM orders o JOIN shops s ON s.id=o.shop_id WHERE o.customer_id=? ORDER BY o.id DESC').all(req.user.id)))))

// ---- vendor
const V = auth('vendor')
app.get('/api/vendor/shop', V, wrap((req, res) => { const s = myShop(req.user); s ? res.json({ ...s, products: db.prepare('SELECT * FROM products WHERE shop_id=? ORDER BY id DESC').all(s.id) }) : res.status(404).json({ error: 'لا يوجد محل' }) }))
app.put('/api/vendor/shop', V, wrap((req, res) => {
  const s = myShop(req.user); const b = req.body
  db.prepare('UPDATE shops SET name=?,description=?,address=?,phone=?,delivery_fee=?,min_order=?,image_url=? WHERE id=?').run(b.name || s.name, b.description ?? s.description, b.address ?? s.address, b.phone ?? s.phone, Number(b.delivery_fee ?? s.delivery_fee), Number(b.min_order ?? s.min_order), b.image_url === undefined ? s.image_url : cleanUrl(b.image_url), s.id)
  res.json({ ok: true })
}))
app.post('/api/vendor/products', V, wrap((req, res) => {
  const s = myShop(req.user); const { name, price, description, section, image_url } = req.body
  if (!name || !(Number(price) >= 0)) return res.status(400).json({ error: 'الاسم والسعر مطلوبين' })
  const id = db.prepare('INSERT INTO products(shop_id,name,description,price,section,image_url) VALUES(?,?,?,?,?,?)').run(s.id, name, description || '', Number(price), section || '', cleanUrl(image_url)).lastInsertRowid
  res.json({ id })
}))
app.put('/api/vendor/products/:id', V, wrap((req, res) => {
  const s = myShop(req.user); const p = db.prepare('SELECT * FROM products WHERE id=? AND shop_id=?').get(req.params.id, s.id)
  if (!p) return res.status(404).json({ error: 'مش موجود' }); const b = req.body
  db.prepare('UPDATE products SET name=?,description=?,price=?,section=?,image_url=?,available=? WHERE id=?').run(b.name ?? p.name, b.description ?? p.description, Number(b.price ?? p.price), b.section ?? p.section, b.image_url === undefined ? p.image_url : cleanUrl(b.image_url), b.available === undefined ? p.available : (b.available ? 1 : 0), p.id)
  res.json({ ok: true })
}))
app.delete('/api/vendor/products/:id', V, wrap((req, res) => { db.prepare('DELETE FROM products WHERE id=? AND shop_id=?').run(req.params.id, myShop(req.user).id); res.json({ ok: true }) }))
app.get('/api/vendor/orders', V, wrap((req, res) => res.json(withItems(db.prepare('SELECT o.*,u.name customer_name FROM orders o JOIN users u ON u.id=o.customer_id WHERE o.shop_id=? ORDER BY o.id DESC').all(myShop(req.user).id)))))
const STATUSES = ['new', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']
app.patch('/api/vendor/orders/:id', V, wrap((req, res) => {
  if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'حالة غير صحيحة' })
  const r = db.prepare('UPDATE orders SET status=? WHERE id=? AND shop_id=?').run(req.body.status, req.params.id, myShop(req.user).id)
  r.changes ? res.json({ ok: true }) : res.status(404).json({ error: 'مش موجود' })
}))

// ---- admin
const A = auth('admin')
app.get('/api/admin/stats', A, wrap((_, res) => res.json({
  ...db.prepare(`SELECT COUNT(*) orders, COALESCE(SUM(total),0) gmv, COALESCE(SUM(commission),0) commission FROM orders WHERE status!='cancelled'`).get(),
  shops: db.prepare('SELECT COUNT(*) c FROM shops WHERE is_active=1').get().c,
  pending: db.prepare('SELECT COUNT(*) c FROM shops WHERE is_active=0').get().c,
  customers: db.prepare(`SELECT COUNT(*) c FROM users WHERE role='customer'`).get().c })))
app.get('/api/admin/shops', A, wrap((_, res) => res.json(db.prepare(`SELECT s.*,c.name category_name,u.name owner_name,
  (SELECT COUNT(*) FROM orders o WHERE o.shop_id=s.id AND o.status!='cancelled') orders,
  (SELECT COALESCE(SUM(commission),0) FROM orders o WHERE o.shop_id=s.id AND o.status!='cancelled') commission_earned
  FROM shops s JOIN categories c ON c.id=s.category_id JOIN users u ON u.id=s.owner_id ORDER BY s.is_active, s.id DESC`).all())))
app.patch('/api/admin/shops/:id', A, wrap((req, res) => {
  const s = db.prepare('SELECT * FROM shops WHERE id=?').get(req.params.id); if (!s) return res.status(404).json({ error: 'مش موجود' })
  const pct = Number(req.body.commission_pct ?? s.commission_pct)
  if (!(pct >= 0 && pct <= 100)) return res.status(400).json({ error: 'نسبة غير صحيحة' })
  db.prepare('UPDATE shops SET is_active=?,commission_pct=? WHERE id=?').run(req.body.is_active === undefined ? s.is_active : (req.body.is_active ? 1 : 0), pct, s.id)
  res.json({ ok: true })
}))
app.post('/api/admin/categories', A, wrap((req, res) => {
  if (!req.body.name) return res.status(400).json({ error: 'الاسم مطلوب' })
  res.json({ id: db.prepare('INSERT INTO categories(name,icon) VALUES(?,?)').run(req.body.name, req.body.icon || '🏪').lastInsertRowid })
}))
app.get('/api/admin/orders', A, wrap((_, res) => res.json(db.prepare('SELECT o.*,s.name shop_name FROM orders o JOIN shops s ON s.id=o.shop_id ORDER BY o.id DESC LIMIT 100').all())))

// ---- serve built client (production)
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist')
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html'))) }
const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log('http://localhost:' + PORT))
