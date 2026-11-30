<script setup>
import { ref, onMounted, computed } from 'vue'
import { api, statusAr, statusTone, egp, num } from '../api.js'
import Icon from '../components/Icon.vue'
import Cover from '../components/Cover.vue'
const shop = ref(null), orders = ref([]), tab = ref('orders'), err = ref('')
const blank = () => ({ name: '', price: '', section: '', description: '', image_url: '' })
const p = ref(blank()), cover = ref('')
const flow = { new: 'accepted', accepted: 'preparing', preparing: 'out_for_delivery', out_for_delivery: 'delivered' }
const load = async () => { shop.value = await api('/vendor/shop'); cover.value = shop.value.image_url || ''; orders.value = await api('/vendor/orders') }
onMounted(load)
const open = computed(() => orders.value.filter(o => !['delivered', 'cancelled'].includes(o.status)).length)
const revenue = computed(() => orders.value.filter(o => o.status === 'delivered').reduce((a, o) => a + o.subtotal - o.commission, 0))
async function add() { err.value = ''; try { await api('/vendor/products', { method: 'POST', body: p.value }); p.value = blank(); load() } catch (e) { err.value = e.message } }
const saveCover = async () => { await api('/vendor/shop', { method: 'PUT', body: { image_url: cover.value } }); load() }
const toggle = async x => { await api('/vendor/products/' + x.id, { method: 'PUT', body: { available: !x.available } }); load() }
const del = async x => { if (confirm('تحذف المنتج ده؟')) { await api('/vendor/products/' + x.id, { method: 'DELETE' }); load() } }
const setPrice = async x => { const v = prompt('السعر الجديد', x.price); if (v) { await api('/vendor/products/' + x.id, { method: 'PUT', body: { price: v } }); load() } }
const step = async (o, s) => { await api('/vendor/orders/' + o.id, { method: 'PATCH', body: { status: s } }); load() }
</script>
<template>
  <div v-if="shop">
    <div class="flex items-center gap-4">
      <div class="h-16 w-16 overflow-hidden rounded-2xl"><Cover :src="shop.image_url" :seed="shop.id" icon="store" square /></div>
      <div><p class="text-sm font-semibold text-mute">لوحة المحل</p><h1 class="text-2xl font-extrabold">{{ shop.name }}</h1></div>
    </div>
    <p v-if="!shop.is_active" class="mt-4 rounded-xl bg-sun/30 p-3 font-semibold text-[#6b4b00]">المحل في انتظار موافقة الإدارة. مش هيظهر للزباين لحد ما يتفعّل.</p>
    <div class="mt-5 grid grid-cols-3 gap-3">
      <div class="card p-4"><div class="text-sm text-mute">طلبات شغالة</div><div class="text-3xl font-extrabold text-coral">{{ num(open) }}</div></div>
      <div class="card p-4"><div class="text-sm text-mute">كل الطلبات</div><div class="text-3xl font-extrabold">{{ num(orders.length) }}</div></div>
      <div class="card p-4"><div class="text-sm text-mute">صافي المبيعات المسلّمة</div><div class="text-2xl font-extrabold text-brand">{{ egp(revenue) }}</div></div>
    </div>
    <div class="mt-6 flex gap-2">
      <button class="chip" :class="tab === 'orders' && 'chip-on'" @click="tab = 'orders'">الطلبات</button>
      <button class="chip" :class="tab === 'products' && 'chip-on'" @click="tab = 'products'">المنتجات ({{ num(shop.products.length) }})</button>
      <button class="chip" :class="tab === 'shop' && 'chip-on'" @click="tab = 'shop'">بيانات المحل</button>
    </div>

    <div v-if="tab === 'orders'" class="mt-4 space-y-3">
      <article v-for="o in orders" :key="o.id" class="card p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-extrabold">طلب {{ num(o.id) }} · {{ o.customer_name }}</h3>
          <span class="rounded-full px-3 py-1 text-sm font-bold" :class="statusTone[o.status]">{{ statusAr[o.status] }}</span>
        </div>
        <p class="mt-2 font-semibold">{{ o.items.map(i => num(i.qty) + ' × ' + i.name).join('، ') }}</p>
        <p class="mt-1 text-sm text-mute">{{ o.address }} · {{ o.phone }}<span v-if="o.note"> · {{ o.note }}</span></p>
        <div class="mt-3 flex flex-wrap items-center gap-3">
          <b>{{ egp(o.total) }}</b><span class="text-sm text-mute">عمولة المنصة {{ egp(o.commission) }}</span>
          <span class="flex-1"></span>
          <button v-if="['new', 'accepted'].includes(o.status)" class="btn-line" @click="step(o, 'cancelled')">إلغاء</button>
          <button v-if="flow[o.status]" class="btn !py-2" @click="step(o, flow[o.status])">{{ statusAr[flow[o.status]] }}</button>
        </div>
      </article>
      <p v-if="!orders.length" class="card p-8 text-center text-mute">مفيش طلبات لسه.</p>
    </div>

    <div v-else-if="tab === 'products'" class="mt-4">
      <form class="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" @submit.prevent="add">
        <input v-model="p.name" class="field" placeholder="اسم المنتج" />
        <input v-model="p.price" class="field" placeholder="السعر" inputmode="decimal" />
        <input v-model="p.section" class="field" placeholder="القسم (مثلا: مشروبات)" />
        <input v-model="p.image_url" class="field" dir="ltr" placeholder="رابط صورة (اختياري)" />
        <button class="btn sm:col-span-2 lg:col-span-4">إضافة منتج</button>
        <p v-if="err" class="text-sm font-semibold text-coral sm:col-span-2 lg:col-span-4">{{ err }}</p>
      </form>
      <div class="card divide-y divide-gray-100">
        <div v-for="x in shop.products" :key="x.id" class="flex flex-wrap items-center gap-3 p-3" :class="!x.available && 'opacity-50'">
          <div class="h-12 w-12 overflow-hidden rounded-xl"><Cover :src="x.image_url" :seed="x.id" icon="store" square /></div>
          <div class="min-w-[8rem] flex-1"><div class="font-bold">{{ x.name }}</div><div class="text-xs text-mute">{{ x.section }}</div></div>
          <span class="font-extrabold text-brand">{{ egp(x.price) }}</span>
          <button class="btn-soft" @click="setPrice(x)">السعر</button>
          <button class="btn-line" @click="toggle(x)">{{ x.available ? 'إخفاء' : 'إظهار' }}</button>
          <button class="btn-line !text-coral" @click="del(x)"><Icon name="trash" :size="16" /></button>
        </div>
      </div>
    </div>

    <form v-else class="card mt-4 max-w-xl space-y-3 p-5" @submit.prevent="saveCover">
      <label class="label">رابط صورة المحل</label>
      <input v-model="cover" class="field" dir="ltr" placeholder="https://..." />
      <p class="text-sm text-mute">اللينك لازم يبدأ بـ https. لو سيبته فاضي هيظهر شكل ملون بأيقونة القسم.</p>
      <button class="btn">حفظ</button>
    </form>
  </div>
</template>
