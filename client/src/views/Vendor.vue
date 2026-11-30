<script setup>
import { ref, onMounted, computed } from 'vue'
import { api, statusAr, statusTone, egp, num } from '../api.js'
const shop = ref(null), orders = ref([]), tab = ref('orders'), p = ref({ name: '', price: '', section: '', description: '' }), err = ref('')
const flow = { new: 'accepted', accepted: 'preparing', preparing: 'out_for_delivery', out_for_delivery: 'delivered' }
const load = async () => { shop.value = await api('/vendor/shop'); orders.value = await api('/vendor/orders') }
onMounted(load)
const open = computed(() => orders.value.filter(o => !['delivered', 'cancelled'].includes(o.status)).length)
const revenue = computed(() => orders.value.filter(o => o.status === 'delivered').reduce((a, o) => a + o.subtotal - o.commission, 0))
async function add() { err.value = ''; try { await api('/vendor/products', { method: 'POST', body: p.value }); p.value = { name: '', price: '', section: '', description: '' }; load() } catch (e) { err.value = e.message } }
const toggle = async x => { await api('/vendor/products/' + x.id, { method: 'PUT', body: { available: !x.available } }); load() }
const del = async x => { if (confirm('تحذف المنتج ده؟')) { await api('/vendor/products/' + x.id, { method: 'DELETE' }); load() } }
const setPrice = async x => { const v = prompt('السعر الجديد', x.price); if (v) { await api('/vendor/products/' + x.id, { method: 'PUT', body: { price: v } }); load() } }
const step = async (o, s) => { await api('/vendor/orders/' + o.id, { method: 'PATCH', body: { status: s } }); load() }
</script>
<template>
  <div v-if="shop">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div><p class="text-sm font-bold text-ink/50">لوحة المحل</p><h1 class="font-display text-4xl font-bold">{{ shop.name }}</h1></div>
    </div>
    <p v-if="!shop.is_active" class="mt-4 border-2 border-saffron bg-saffron/20 p-3 font-medium">المحل في انتظار موافقة الإدارة. مش هيظهر للزباين لحد ما يتفعّل.</p>
    <div class="mt-5 grid grid-cols-3 gap-3">
      <div class="panel p-4"><div class="text-sm text-ink/60">طلبات شغالة</div><div class="text-3xl font-bold text-brick">{{ num(open) }}</div></div>
      <div class="panel p-4"><div class="text-sm text-ink/60">كل الطلبات</div><div class="text-3xl font-bold">{{ num(orders.length) }}</div></div>
      <div class="panel p-4"><div class="text-sm text-ink/60">صافي المبيعات المسلّمة</div><div class="text-2xl font-bold">{{ egp(revenue) }}</div></div>
    </div>
    <div class="mt-6 flex border-b-2 border-ink">
      <button class="px-5 py-2 font-bold" :class="tab === 'orders' ? 'bg-ink text-paper' : 'hover:bg-sand'" @click="tab = 'orders'">الطلبات</button>
      <button class="px-5 py-2 font-bold" :class="tab === 'products' ? 'bg-ink text-paper' : 'hover:bg-sand'" @click="tab = 'products'">المنتجات ({{ num(shop.products.length) }})</button>
    </div>
    <div v-if="tab === 'orders'" class="mt-5 space-y-4">
      <article v-for="o in orders" :key="o.id" class="panel border-s-8 p-4" :class="o.status === 'new' ? '!border-s-brick' : ''">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-lg font-bold">طلب {{ num(o.id) }} · {{ o.customer_name }}</h3>
          <span class="px-3 py-1 text-sm font-bold" :class="statusTone[o.status]">{{ statusAr[o.status] }}</span>
        </div>
        <p class="mt-2">{{ o.items.map(i => i.name + ' × ' + num(i.qty)).join('، ') }}</p>
        <p class="mt-1 text-sm text-ink/70">{{ o.address }} · {{ o.phone }}<span v-if="o.note"> · {{ o.note }}</span></p>
        <div class="mt-3 flex flex-wrap items-center gap-3">
          <b>{{ egp(o.total) }}</b><span class="text-sm text-ink/50">عمولة المنصة {{ egp(o.commission) }}</span>
          <span class="flex-1"></span>
          <button v-if="['new', 'accepted'].includes(o.status)" class="btn-ghost" @click="step(o, 'cancelled')">إلغاء</button>
          <button v-if="flow[o.status]" class="btn !py-1.5" @click="step(o, flow[o.status])">{{ statusAr[flow[o.status]] }}</button>
        </div>
      </article>
      <p v-if="!orders.length" class="border-2 border-dashed border-ink/40 p-8 text-center text-ink/60">مفيش طلبات لسه.</p>
    </div>
    <div v-else class="mt-5">
      <form class="panel mb-5 grid gap-3 p-4 sm:grid-cols-[2fr_1fr_1fr_auto]" @submit.prevent="add">
        <input v-model="p.name" class="field" placeholder="اسم المنتج" />
        <input v-model="p.price" class="field" placeholder="السعر" inputmode="decimal" />
        <input v-model="p.section" class="field" placeholder="القسم" />
        <button class="btn">إضافة</button>
        <p v-if="err" class="text-sm text-brick sm:col-span-4">{{ err }}</p>
      </form>
      <div class="border-2 border-ink bg-[#FBF6EC]">
        <div v-for="x in shop.products" :key="x.id" class="flex flex-wrap items-center gap-3 border-b border-ink/20 px-4 py-3 last:border-0" :class="!x.available && 'opacity-45'">
          <span class="flex-1 font-bold">{{ x.name }} <small class="font-normal text-ink/50">{{ x.section }}</small></span>
          <span class="text-lg font-bold">{{ egp(x.price) }}</span>
          <button class="btn-ghost" @click="setPrice(x)">السعر</button>
          <button class="btn-ghost" @click="toggle(x)">{{ x.available ? 'إخفاء' : 'إظهار' }}</button>
          <button class="btn-ghost" @click="del(x)">حذف</button>
        </div>
      </div>
    </div>
  </div>
</template>
