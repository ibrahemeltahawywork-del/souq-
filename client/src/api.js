import { reactive, computed } from 'vue'
export const auth = reactive({ token: localStorage.getItem('token'), user: JSON.parse(localStorage.getItem('user') || 'null') })
export function setAuth(token, user) {
  auth.token = token; auth.user = user
  token ? (localStorage.setItem('token', token), localStorage.setItem('user', JSON.stringify(user))) : (localStorage.removeItem('token'), localStorage.removeItem('user'))
}
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(auth.token ? { Authorization: 'Bearer ' + auth.token } : {}) }, body: body ? JSON.stringify(body) : undefined })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) setAuth(null, null)
  if (!res.ok) throw new Error(data.error || 'حصل خطأ')
  return data
}
// cart: one shop at a time
export const cart = reactive({ shop: JSON.parse(localStorage.getItem('cartShop') || 'null'), items: JSON.parse(localStorage.getItem('cartItems') || '[]') })
const save = () => { localStorage.setItem('cartShop', JSON.stringify(cart.shop)); localStorage.setItem('cartItems', JSON.stringify(cart.items)) }
export function addToCart(shop, p) {
  if (cart.shop && cart.shop.id !== shop.id) { if (!confirm('السلة فيها منتجات من محل تاني. تفضيها؟')) return; cart.items = [] }
  cart.shop = { id: shop.id, name: shop.name, delivery_fee: shop.delivery_fee, min_order: shop.min_order }
  const it = cart.items.find(i => i.id === p.id); it ? it.qty++ : cart.items.push({ id: p.id, name: p.name, price: p.price, qty: 1 }); save()
}
export function changeQty(id, d) { const it = cart.items.find(i => i.id === id); it.qty += d; if (it.qty <= 0) cart.items = cart.items.filter(i => i.id !== id); if (!cart.items.length) cart.shop = null; save() }
export function clearCart() { cart.items = []; cart.shop = null; save() }
export const config = reactive({ demo: false })
api('/config').then(c => { config.demo = !!c.demo }).catch(() => {})
export const cartCount = computed(() => cart.items.reduce((a, i) => a + i.qty, 0))
export const cartSubtotal = computed(() => cart.items.reduce((a, i) => a + i.qty * i.price, 0))
export const statusAr = { new: 'جديد', accepted: 'تم القبول', preparing: 'بيتجهز', out_for_delivery: 'في الطريق', delivered: 'تم التسليم', cancelled: 'ملغي' }

export const egp = n => Number(n || 0).toLocaleString('ar-EG', { maximumFractionDigits: 2 }) + ' ج.م'
export const num = n => Number(n || 0).toLocaleString('ar-EG')
export const statusTone = { new: 'bg-coral/10 text-coral', accepted: 'bg-sun/30 text-[#8a6100]', preparing: 'bg-sun/30 text-[#8a6100]', out_for_delivery: 'bg-brand-soft text-brand', delivered: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-gray-100 text-gray-500' }
export const steps = ['new', 'accepted', 'preparing', 'out_for_delivery', 'delivered']
export async function uploadImage(file) {
  const fd = new FormData(); fd.append('image', file)
  const res = await fetch('/api/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + auth.token }, body: fd })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'فشل رفع الصورة')
  return data.url
}
