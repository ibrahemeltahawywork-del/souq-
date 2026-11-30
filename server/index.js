import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import crypto from 'crypto'
import multer from 'multer'
import db, { hash, check, normPhone } from './db.js'

const here = path.dirname(fileURLToPath(import.meta.url))
// JWT secret: env var, else a random one generated once and kept in server/.secret
const SECRET = process.env.JWT_SECRET || (() => {
  const f = path.join(here, '.secret')
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { mode: 0o600 })
  return fs.readFileSync(f, 'utf8').trim()
})()
const app = express()
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1) // behind the host's proxy, so req.ip is the real client
app.disable('x-powered-by')
app.use((_, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' }); next() })
app.use(cors()); app.use(express.json({ limit: '100kb' }))
// tiny in-memory rate limit for login/register: 30 tries / 15 min / IP
const hits = new Map()
app.use('/api/auth', (req, res, next) => {
  const now = Date.now(), k = req.ip, h = (hits.get(k) || []).filter(t => now - t < 15 * 60 * 1000)
  if (h.length >= 30) return res.status(429).json({ error: 'محاولات كتير، جرب بعد شوية' })
  h.push(now); hits.set(k, h); next()
})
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
// a vendor works on their own shop; an admin picks one with ?shop_id=
const myShop = r => r.user.role === 'admin' ? db.prepare('SELECT * FROM shops WHERE id=?').get(Number(r.query.shop_id) || 0) : db.prepare('SELECT * FROM shops WHERE owner_id=?').get(r.user.id)

// ---- auth
app.post('/api/auth/register', wrap((req, res) => {
  const { name, password, role, shop } = req.body
  const phone = normPhone(req.body.phone)
  if (!name || String(name).length > 60 || !/^\+?\d{10,15}$/.test(phone) || !password || password.length < 6 || password.length > 100) return res.status(400).json({ error: 'اكتب اسم ورقم موبايل صحيح وكلمة سر 6 حروف على الأقل' })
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
const demoBanner = process.env.DEMO_BANNER != null ? process.env.DEMO_BANNER === '1' : process.env.SEED_DEMO === '1'
app.get('/api/config', wrap((_, res) => res.json({ demo: demoBanner })))
app.get('/api/me', auth(), wrap((req, res) => res.json(pub(req.user))))

const RATING = `(SELECT ROUND(AVG(rating),1) FROM reviews r WHERE r.shop_id=s.id) rating, (SELECT COUNT(*) FROM reviews r WHERE r.shop_id=s.id) rating_count`
// ---- public catalog
app.get('/api/categories', wrap((_, res) => res.json(db.prepare('SELECT * FROM categories').all())))
app.get('/api/shops', wrap((req, res) => {
  const { category, q, sort } = req.query
  let sql = `SELECT s.id,s.name,s.description,s.address,s.image_url,s.delivery_fee,s.min_order,s.category_id,c.name category_name,c.icon,s.is_open,s.prep_min,${RATING} FROM shops s JOIN categories c ON c.id=s.category_id WHERE s.is_active=1`
  const args = []
  if (category) { sql += ' AND s.category_id=?'; args.push(category) }
  if (q) { sql += ' AND (s.name LIKE ? OR s.description LIKE ? OR EXISTS(SELECT 1 FROM products p WHERE p.shop_id=s.id AND p.available=1 AND p.name LIKE ?))'; args.push(`%${q}%`, `%${q}%`, `%${q}%`) }
  const order = sort === 'rating' ? 'rating DESC, rating_count DESC' : sort === 'fee' ? 's.delivery_fee ASC' : 's.is_open DESC, s.name'
  res.json(db.prepare(sql + ' ORDER BY ' + order).all(...args))
}))
app.get('/api/shops/:id', wrap((req, res) => {
  const s = db.prepare(`SELECT s.id,s.name,s.description,s.address,s.image_url,s.delivery_fee,s.min_order,s.category_id,c.name category_name,c.icon,s.is_open,s.prep_min,${RATING} FROM shops s JOIN categories c ON c.id=s.category_id WHERE s.id=? AND s.is_active=1`).get(req.params.id)
  if (!s) return res.status(404).json({ error: 'المحل مش موجود' })
  s.products = db.prepare('SELECT id,name,description,price,section,image_url FROM products WHERE shop_id=? AND available=1 ORDER BY section,id').all(s.id)
  s.reviews = db.prepare('SELECT r.rating,r.comment,r.created_at,u.name FROM reviews r JOIN users u ON u.id=r.customer_id WHERE r.shop_id=? ORDER BY r.id DESC LIMIT 10').all(s.id).map(r => ({ ...r, name: String(r.name).split(' ')[0] }))
  res.json(s)
}))

// ---- customer orders
app.post('/api/orders', auth('customer', 'vendor', 'admin'), wrap((req, res) => {
  const { shop_id, items, address, phone, note } = req.body
  const shop = db.prepare('SELECT * FROM shops WHERE id=? AND is_active=1').get(shop_id)
  if (!shop) return res.status(404).json({ error: 'المحل مش متاح' })
  if (!shop.is_open) return res.status(400).json({ error: 'المحل مقفول دلوقتي، جرب بعدين' })
  if (!address || String(address).length > 300 || !/^\+?\d{8,15}$/.test(normPhone(phone)) || !Array.isArray(items) || !items.length || items.length > 50) return res.status(400).json({ error: 'اكتب العنوان ورقم موبايل صحيح' })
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
      .run(req.user.id, shop.id, subtotal, shop.delivery_fee, commission, total, address, normPhone(phone), String(note || '').slice(0, 200)).lastInsertRowid
    const ins = db.prepare('INSERT INTO order_items(order_id,product_id,name,price,qty) VALUES(?,?,?,?,?)')
    lines.forEach(l => ins.run(oid, l.p.id, l.p.name, l.p.price, l.qty))
    return oid
  })()
  res.json({ id, total })
}))
const withItems = rows => rows.map(o => ({ ...o, items: db.prepare('SELECT name,price,qty FROM order_items WHERE order_id=?').all(o.id) }))
app.get('/api/orders', auth(), wrap((req, res) => res.json(withItems(db.prepare('SELECT o.*,s.name shop_name,s.id shop_id,(SELECT rating FROM reviews r WHERE r.order_id=o.id) my_rating FROM orders o JOIN shops s ON s.id=o.shop_id WHERE o.customer_id=? ORDER BY o.id DESC').all(req.user.id)))))

// ---- vendor
const V = auth('vendor', 'admin')
app.get('/api/vendor/shop', V, wrap((req, res) => { const s = myShop(req); s ? res.json({ ...s, products: db.prepare('SELECT * FROM products WHERE shop_id=? ORDER BY id DESC').all(s.id) }) : res.status(404).json({ error: 'لا يوجد محل' }) }))
// delete an uploaded file once nothing references it any more
function dropUpload(url) {
  const m = /^\/uploads\/([\w.-]+)$/.exec(url || ''); if (!m) return
  const used = db.prepare('SELECT (SELECT COUNT(*) FROM shops WHERE image_url=?) + (SELECT COUNT(*) FROM products WHERE image_url=?) n').get(url, url).n
  if (!used) fs.unlink(path.join(uploadDir, m[1]), () => {})
}
app.put('/api/vendor/shop', V, wrap((req, res) => {
  const s = myShop(req); const b = req.body
  db.prepare('UPDATE shops SET name=?,description=?,address=?,phone=?,delivery_fee=?,min_order=?,image_url=?,is_open=?,prep_min=? WHERE id=?').run(b.name || s.name, b.description ?? s.description, b.address ?? s.address, b.phone ?? s.phone, Number(b.delivery_fee ?? s.delivery_fee), Number(b.min_order ?? s.min_order), b.image_url === undefined ? s.image_url : cleanUrl(b.image_url), b.is_open === undefined ? s.is_open : (b.is_open ? 1 : 0), b.prep_min === undefined ? s.prep_min : Math.min(180, Math.max(5, Math.round(Number(b.prep_min)) || 30)), s.id)
  if (s.image_url !== cleanUrl(b.image_url ?? s.image_url)) dropUpload(s.image_url)
  res.json({ ok: true })
}))
app.post('/api/vendor/products', V, wrap((req, res) => {
  const s = myShop(req); const { name, price, description, section, image_url } = req.body
  if (!name || !(Number(price) >= 0)) return res.status(400).json({ error: 'الاسم والسعر مطلوبين' })
  const id = db.prepare('INSERT INTO products(shop_id,name,description,price,section,image_url) VALUES(?,?,?,?,?,?)').run(s.id, name, description || '', Number(price), section || '', cleanUrl(image_url)).lastInsertRowid
  res.json({ id })
}))
app.put('/api/vendor/products/:id', V, wrap((req, res) => {
  const s = myShop(req); const p = db.prepare('SELECT * FROM products WHERE id=? AND shop_id=?').get(req.params.id, s.id)
  if (!p) return res.status(404).json({ error: 'مش موجود' }); const b = req.body
  db.prepare('UPDATE products SET name=?,description=?,price=?,section=?,image_url=?,available=? WHERE id=?').run(b.name ?? p.name, b.description ?? p.description, Number(b.price ?? p.price), b.section ?? p.section, b.image_url === undefined ? p.image_url : cleanUrl(b.image_url), b.available === undefined ? p.available : (b.available ? 1 : 0), p.id)
  if (b.image_url !== undefined && p.image_url !== cleanUrl(b.image_url)) dropUpload(p.image_url)
  res.json({ ok: true })
}))
app.delete('/api/vendor/products/:id', V, wrap((req, res) => { const old = db.prepare('SELECT image_url FROM products WHERE id=? AND shop_id=?').get(req.params.id, myShop(req).id); db.prepare('DELETE FROM products WHERE id=? AND shop_id=?').run(req.params.id, myShop(req).id); dropUpload(old?.image_url); res.json({ ok: true }) }))
app.get('/api/vendor/orders', V, wrap((req, res) => res.json(withItems(db.prepare('SELECT o.*,u.name customer_name FROM orders o JOIN users u ON u.id=o.customer_id WHERE o.shop_id=? ORDER BY o.id DESC').all(myShop(req).id)))))
const STATUSES = ['new', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']
app.patch('/api/vendor/orders/:id', V, wrap((req, res) => {
  if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'حالة غير صحيحة' })
  const r = db.prepare('UPDATE orders SET status=? WHERE id=? AND shop_id=?').run(req.body.status, req.params.id, myShop(req).id)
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
app.post('/api/admin/shops', A, wrap((req, res) => {
  const { owner_name, password, shop = {} } = req.body
  const phone = normPhone(req.body.phone)
  if (!owner_name || String(owner_name).length > 60 || !/^\+?\d{10,15}$/.test(phone) || !password || String(password).length < 6) return res.status(400).json({ error: 'اكتب اسم صاحب المحل ورقم موبايل صحيح وكلمة سر 6 حروف على الأقل' })
  if (!shop.name || String(shop.name).length > 80 || !db.prepare('SELECT 1 FROM categories WHERE id=?').get(shop.category_id)) return res.status(400).json({ error: 'اكتب اسم المحل واختار القسم' })
  if (db.prepare('SELECT 1 FROM users WHERE phone=?').get(phone)) return res.status(409).json({ error: 'الموبايل ده مسجل قبل كده' })
  const pct = shop.commission_pct === undefined || shop.commission_pct === '' ? 10 : Number(shop.commission_pct)
  if (!(pct >= 0 && pct <= 100)) return res.status(400).json({ error: 'نسبة العمولة غير صحيحة' })
  const id = db.transaction(() => {
    const uid = db.prepare('INSERT INTO users(name,phone,password_hash,role) VALUES(?,?,?,?)').run(String(owner_name).slice(0, 60), phone, hash(password), 'vendor').lastInsertRowid
    return db.prepare('INSERT INTO shops(owner_id,category_id,name,description,address,phone,delivery_fee,min_order,prep_min,commission_pct,is_active) VALUES(?,?,?,?,?,?,?,?,?,?,1)')
      .run(uid, shop.category_id, String(shop.name).slice(0, 80), String(shop.description || '').slice(0, 200), String(shop.address || '').slice(0, 200), phone, Number(shop.delivery_fee) || 0, Number(shop.min_order) || 0, Math.min(180, Math.max(5, Number(shop.prep_min) || 30)), pct).lastInsertRowid
  })()
  res.json({ id })
}))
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


// ---- customer: cancel (only while still new) and review (only after delivery)
app.patch('/api/orders/:id/cancel', auth(), wrap((req, res) => {
  const r = db.prepare(`UPDATE orders SET status='cancelled' WHERE id=? AND customer_id=? AND status='new'`).run(req.params.id, req.user.id)
  r.changes ? res.json({ ok: true }) : res.status(400).json({ error: 'مينفعش تلغي الطلب بعد ما المحل يقبله' })
}))
app.post('/api/orders/:id/review', auth(), wrap((req, res) => {
  const o = db.prepare(`SELECT * FROM orders WHERE id=? AND customer_id=? AND status='delivered'`).get(req.params.id, req.user.id)
  const rating = Math.round(Number(req.body.rating))
  if (!o) return res.status(400).json({ error: 'تقدر تقيّم بعد استلام الطلب' })
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: 'التقييم من ١ لـ ٥' })
  if (db.prepare('SELECT 1 FROM reviews WHERE order_id=?').get(o.id)) return res.status(409).json({ error: 'قيّمت الطلب ده قبل كده' })
  db.prepare('INSERT INTO reviews(order_id,shop_id,customer_id,rating,comment) VALUES(?,?,?,?,?)').run(o.id, o.shop_id, req.user.id, rating, String(req.body.comment || '').slice(0, 300))
  res.json({ ok: true })
}))

// ---- image upload (vendors and admin). Files are checked by type, size and magic bytes.
const uploadDir = process.env.UPLOAD_DIR || path.join(here, 'uploads'); fs.mkdirSync(uploadDir, { recursive: true })
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }
const upload = multer({
  storage: multer.diskStorage({ destination: uploadDir, filename: (_, f, cb) => cb(null, crypto.randomBytes(12).toString('hex') + (EXT[f.mimetype] || '')) }),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_, f, cb) => cb(EXT[f.mimetype] ? null : new Error('bad-type'), !!EXT[f.mimetype])
})
const magicOk = f => { const b = fs.readFileSync(f.path).subarray(0, 12); return (b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b.toString('latin1', 1, 4) === 'PNG') || (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') }
app.post('/api/upload', auth('vendor', 'admin'), (req, res) => {
  upload.single('image')(req, res, err => {
    if (err) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'الصورة أكبر من ٣ ميجا' : 'ارفع صورة JPG أو PNG أو WebP' })
    if (!req.file) return res.status(400).json({ error: 'مفيش صورة' })
    if (!magicOk(req.file)) { fs.unlinkSync(req.file.path); return res.status(400).json({ error: 'الملف مش صورة صحيحة' }) }
    res.json({ url: '/uploads/' + req.file.filename })
  })
})
app.use('/uploads', express.static(uploadDir, { maxAge: '7d', setHeaders: r => r.set('Content-Disposition', 'inline') }))

// ---- serve built client (production)
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist')
if (fs.existsSync(dist)) { app.use(express.static(dist)); app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html'))) }
const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log('http://localhost:' + PORT))
