<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api, statusAr, statusTone, egp, num } from '../api.js'
import Icon from '../components/Icon.vue'
import Cover from '../components/Cover.vue'
import UploadButton from '../components/UploadButton.vue'
const route = useRoute(), shopId = route.params.id, Q = shopId ? '?shop_id=' + shopId : ''
const shop = ref(null), orders = ref([]), tab = ref(shopId ? 'products' : 'orders'), err = ref(''), saved = ref(''), alertMsg = ref('')
const blank = () => ({ name: '', price: '', section: '', description: '', image_url: '' })
const p = ref(blank()), info = ref({})
const flow = { new: 'accepted', accepted: 'preparing', preparing: 'out_for_delivery', out_for_delivery: 'delivered' }
let known = null, timer
const loadShop = async () => { shop.value = await api('/vendor/shop' + Q); info.value = { name: shop.value.name, description: shop.value.description, address: shop.value.address, phone: shop.value.phone, delivery_fee: shop.value.delivery_fee, min_order: shop.value.min_order, prep_min: shop.value.prep_min } }
const loadOrders = async () => {
  orders.value = await api('/vendor/orders' + Q)
  const ids = new Set(orders.value.map(o => o.id))
  if (known) { const fresh = orders.value.filter(o => !known.has(o.id)); if (fresh.length) newOrderAlert(fresh.length) }
  known = ids
}
function beep() {
  try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.setValueAtTime(.2, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .6); o.start(); o.stop(c.currentTime + .6) } catch {}
}
function newOrderAlert(n) {
  beep(); alertMsg.value = n === 1 ? 'وصلك طلب جديد!' : `وصلك ${num(n)} طلبات جديدة!`
  document.title = 'طلب جديد · سوق البلد'
  if ('Notification' in window && Notification.permission === 'granted') new Notification('سوق البلد', { body: alertMsg.value })
  setTimeout(() => { alertMsg.value = ''; document.title = 'سوق البلد' }, 15000)
}
onMounted(async () => {
  await loadShop(); await loadOrders()
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
  timer = setInterval(() => loadOrders().catch(() => {}), 10000)
})
onUnmounted(() => { clearInterval(timer); document.title = 'سوق البلد' })
const open = computed(() => orders.value.filter(o => !['delivered', 'cancelled'].includes(o.status)).length)
const revenue = computed(() => orders.value.filter(o => o.status === 'delivered').reduce((a, o) => a + o.subtotal - o.commission, 0))
async function add() { err.value = ''; try { await api('/vendor/products' + Q, { method: 'POST', body: p.value }); p.value = blank(); loadShop() } catch (e) { err.value = e.message } }
const putProduct = async (x, body) => { await api('/vendor/products/' + x.id + Q, { method: 'PUT', body }); loadShop() }
const del = async x => { if (confirm('تحذف المنتج ده؟')) { await api('/vendor/products/' + x.id + Q, { method: 'DELETE' }); loadShop() } }
const setPrice = x => { const v = prompt('السعر الجديد', x.price); if (v) putProduct(x, { price: v }) }
const step = async (o, s) => { await api('/vendor/orders/' + o.id + Q, { method: 'PATCH', body: { status: s } }); loadOrders() }
const removeShopImage = () => confirm('تحذف صورة المحل وترجع للصورة الافتراضية؟') && putShop({ image_url: '' })
const putShop = async body => { await api('/vendor/shop' + Q, { method: 'PUT', body }); await loadShop() }
async function saveInfo() { saved.value = ''; try { await putShop(info.value); saved.value = 'تم الحفظ' } catch (e) { saved.value = e.message } }
const wa = o => 'https://wa.me/' + String(o.phone).replace(/^0/, '20').replace(/\D/g, '')
</script>
<template>
  <div v-if="shop">
    <div v-if="alertMsg" class="fixed inset-x-4 top-20 z-40 mx-auto flex max-w-md items-center justify-between rounded-2xl bg-coral px-5 py-3 font-bold text-white shadow-lift">
      <span class="flex items-center gap-2"><Icon name="bell" :size="18" /> {{ alertMsg }}</span><button class="text-sm underline" @click="alertMsg = ''; tab = 'orders'">تمام</button>
    </div>
    <div class="card flex flex-wrap items-center gap-4 p-4 sm:p-5">
      <div class="h-16 w-16 overflow-hidden rounded-2xl"><Cover :src="shop.image_url" :seed="shop.id" icon="store" square :label="shop.name" /></div>
      <div class="flex-1"><p class="text-sm font-semibold text-mute"><RouterLink v-if="shopId" to="/admin" class="text-brand underline">← رجوع للإدارة</RouterLink><template v-else>لوحة المحل</template><template v-if="shopId"> · إدارة منيو المحل</template></p><h1 class="text-2xl font-extrabold">{{ shop.name }}</h1></div>
      <button class="flex items-center gap-2 rounded-full px-4 py-2 font-bold transition active:scale-95" :class="shop.is_open ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'" @click="putShop({ is_open: !shop.is_open })"><span class="h-2 w-2 rounded-full" :class="shop.is_open ? 'bg-emerald-500' : 'bg-gray-400'"></span>{{ shop.is_open ? 'مفتوح للطلبات' : 'مقفول' }}</button>
    </div>
    <p v-if="!shop.is_active" class="mt-4 rounded-xl bg-sun/30 p-3 font-semibold text-[#6b4b00]">المحل في انتظار موافقة الإدارة. مش هيظهر للزباين لحد ما يتفعّل.</p>
    <div class="mt-4 grid grid-cols-3 gap-3">
      <div class="card p-4"><div class="flex items-center gap-1.5 text-[13px] font-semibold text-mute"><Icon name="receipt" :size="15" /> طلبات شغالة</div><div class="mt-1 text-3xl font-extrabold text-coral">{{ num(open) }}</div></div>
      <div class="card p-4"><div class="flex items-center gap-1.5 text-[13px] font-semibold text-mute"><Icon name="box" :size="15" /> كل الطلبات</div><div class="mt-1 text-3xl font-extrabold">{{ num(orders.length) }}</div></div>
      <div class="card p-4"><div class="flex items-center gap-1.5 text-[13px] font-semibold text-mute"><Icon name="cash" :size="15" /> صافي المنتجات بعد العمولة</div><div class="mt-1 text-2xl font-extrabold text-brand">{{ egp(revenue) }}</div></div>
    </div>
    <div class="mt-6 flex flex-wrap gap-2">
      <button class="chip" :class="tab === 'orders' && 'chip-on'" @click="tab = 'orders'">الطلبات</button>
      <button class="chip" :class="tab === 'products' && 'chip-on'" @click="tab = 'products'">المنتجات ({{ num(shop.products.length) }})</button>
      <button class="chip" :class="tab === 'shop' && 'chip-on'" @click="tab = 'shop'">بيانات المحل</button>
    </div>

    <div v-if="tab === 'orders'" class="mt-4 space-y-3">
      <article v-for="o in orders" :key="o.id" class="card p-4" :class="o.status === 'new' && 'ring-2 ring-coral/50'">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-extrabold">طلب {{ num(o.id) }} · {{ o.customer_name }}</h3>
          <span class="rounded-full px-3 py-1 text-sm font-bold" :class="statusTone[o.status]">{{ statusAr[o.status] }}</span>
        </div>
        <p class="mt-2 font-semibold">{{ o.items.map(i => num(i.qty) + ' × ' + i.name).join('، ') }}</p>
        <p class="mt-1 text-sm text-mute">{{ o.address }} · {{ o.phone }}<span v-if="o.note"> · {{ o.note }}</span></p>
        <div class="mt-3 flex flex-wrap items-center gap-3">
          <b>{{ egp(o.total) }}</b><span class="text-sm text-mute">عمولة المنصة {{ egp(o.commission) }}</span>
          <span class="flex-1"></span>
          <a :href="wa(o)" target="_blank" rel="noopener" class="btn-line">واتساب الزبون</a>
          <button v-if="['new', 'accepted'].includes(o.status)" class="btn-line" @click="step(o, 'cancelled')">إلغاء</button>
          <button v-if="flow[o.status]" class="btn !py-2" @click="step(o, flow[o.status])">{{ statusAr[flow[o.status]] }}</button>
        </div>
      </article>
      <div v-if="!orders.length" class="card p-10 text-center"><span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-soft text-brand"><Icon name="bell" :size="24" /></span><p class="mt-3 font-extrabold">مفيش طلبات لسه</p><p class="mt-1 text-sm text-mute">الصفحة بتتحدث لوحدها وهتنبهك بصوت لما يجيلك طلب.</p></div>
    </div>

    <div v-else-if="tab === 'products'" class="mt-4">
      <form class="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" @submit.prevent="add">
        <input v-model="p.name" class="field" placeholder="اسم المنتج" />
        <input v-model="p.price" class="field" placeholder="السعر" inputmode="decimal" />
        <input v-model="p.section" class="field" placeholder="القسم (مثلا: مشروبات)" />
        <input v-model="p.description" class="field" placeholder="وصف قصير (اختياري)" />
        <div class="flex items-center gap-3 sm:col-span-2 lg:col-span-4">
          <div v-if="p.image_url" class="h-12 w-12 overflow-hidden rounded-xl"><Cover :src="p.image_url" square /></div>
          <UploadButton label="رفع صورة المنتج" @uploaded="u => p.image_url = u" />
          <span class="flex-1"></span>
          <button class="btn">إضافة منتج</button>
        </div>
        <p v-if="err" class="text-sm font-semibold text-coral sm:col-span-2 lg:col-span-4">{{ err }}</p>
      </form>
      <div class="card divide-y divide-gray-100">
        <div v-for="x in shop.products" :key="x.id" class="flex flex-wrap items-center gap-3 p-3" :class="!x.available && 'opacity-50'">
          <div class="h-12 w-12 overflow-hidden rounded-xl"><Cover :src="x.image_url" :seed="x.id" icon="store" square /></div>
          <div class="min-w-[8rem] flex-1"><div class="font-bold">{{ x.name }}</div><div class="text-xs text-mute">{{ x.section }}</div></div>
          <span class="font-extrabold text-brand">{{ egp(x.price) }}</span>
          <UploadButton label="صورة" @uploaded="u => putProduct(x, { image_url: u })" />
          <button v-if="x.image_url" class="btn-line !text-coral" @click="putProduct(x, { image_url: '' })">حذف الصورة</button>
          <button class="btn-soft" @click="setPrice(x)">السعر</button>
          <button class="btn-line" @click="putProduct(x, { available: !x.available })">{{ x.available ? 'إخفاء' : 'إظهار' }}</button>
          <button class="btn-line !text-coral" aria-label="حذف" @click="del(x)"><Icon name="trash" :size="16" /></button>
        </div>
      </div>
    </div>

    <form v-else class="card mt-4 max-w-xl space-y-4 p-5" @submit.prevent="saveInfo">
      <div class="flex items-center gap-4">
        <div class="h-24 w-40 overflow-hidden rounded-xl"><Cover :src="shop.image_url" :seed="shop.id" icon="store" /></div>
        <div class="flex flex-col items-start gap-2">
          <UploadButton label="رفع صورة الغلاف" @uploaded="u => putShop({ image_url: u })" />
          <button v-if="shop.image_url" type="button" class="btn-line !text-coral" @click="removeShopImage">حذف الصورة والرجوع للصورة الافتراضية</button>
        </div>
      </div>
      <div><label class="label">اسم المحل</label><input v-model="info.name" class="field" /></div>
      <div><label class="label">وصف</label><input v-model="info.description" class="field" /></div>
      <div><label class="label">العنوان</label><input v-model="info.address" class="field" /></div>
      <div class="grid grid-cols-2 gap-4">
        <div><label class="label">رسوم التوصيل (ج.م)</label><input v-model="info.delivery_fee" class="field" inputmode="decimal" /></div>
        <div><label class="label">أقل طلب (ج.م)</label><input v-model="info.min_order" class="field" inputmode="decimal" /></div>
        <div><label class="label">وقت التجهيز (دقيقة)</label><input v-model="info.prep_min" class="field" inputmode="numeric" /></div>
      </div>
      <div class="flex items-center gap-3"><button class="btn">حفظ</button><span v-if="saved" class="text-sm font-semibold text-emerald-700">{{ saved }}</span></div>
    </form>
  </div>
</template>
