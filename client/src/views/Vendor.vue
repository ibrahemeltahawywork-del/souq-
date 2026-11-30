<script setup>
import { ref, onMounted } from 'vue'
import { api, statusAr } from '../api.js'
const shop = ref(null), orders = ref([]), tab = ref('orders'), p = ref({ name: '', price: '', section: '', description: '' }), err = ref('')
const flow = { new: 'accepted', accepted: 'preparing', preparing: 'out_for_delivery', out_for_delivery: 'delivered' }
const load = async () => { shop.value = await api('/vendor/shop'); orders.value = await api('/vendor/orders') }
onMounted(load)
async function add() { err.value = ''; try { await api('/vendor/products', { method: 'POST', body: p.value }); p.value = { name: '', price: '', section: '', description: '' }; load() } catch (e) { err.value = e.message } }
const toggle = async x => { await api('/vendor/products/' + x.id, { method: 'PUT', body: { available: !x.available } }); load() }
const del = async x => { if (confirm('حذف؟')) { await api('/vendor/products/' + x.id, { method: 'DELETE' }); load() } }
const setPrice = async x => { const v = prompt('السعر الجديد', x.price); if (v) { await api('/vendor/products/' + x.id, { method: 'PUT', body: { price: v } }); load() } }
const step = async (o, s) => { await api('/vendor/orders/' + o.id, { method: 'PATCH', body: { status: s } }); load() }
</script>
<template>
  <div v-if="shop">
    <h1 class="text-2xl font-bold">{{ shop.name }}</h1>
    <p v-if="!shop.is_active" class="my-2 rounded bg-yellow-100 p-2 text-yellow-800">المحل في انتظار موافقة الإدارة، مش هيظهر للزباين لحد ما يتفعل.</p>
    <div class="my-3 flex gap-2"><button class="btn-sm" @click="tab = 'orders'">الطلبات ({{ orders.length }})</button><button class="btn-sm" @click="tab = 'products'">المنتجات ({{ shop.products.length }})</button></div>
    <div v-if="tab === 'orders'">
      <div v-for="o in orders" :key="o.id" class="card mb-3">
        <div class="flex justify-between"><b>#{{ o.id }} · {{ o.customer_name }} · {{ o.phone }}</b><span>{{ statusAr[o.status] }}</span></div>
        <div class="text-sm">{{ o.items.map(i => i.name + ' ×' + i.qty).join('، ') }}</div>
        <div class="text-sm text-gray-600">العنوان: {{ o.address }} {{ o.note && '· ' + o.note }}</div>
        <div>الإجمالي {{ o.total }} ج (عمولة المنصة {{ o.commission }} ج)</div>
        <div class="mt-2 flex gap-2">
          <button v-if="flow[o.status]" class="btn" @click="step(o, flow[o.status])">← {{ statusAr[flow[o.status]] }}</button>
          <button v-if="['new', 'accepted'].includes(o.status)" class="btn-sm" @click="step(o, 'cancelled')">إلغاء</button>
        </div>
      </div>
      <p v-if="!orders.length" class="text-gray-500">مفيش طلبات.</p>
    </div>
    <div v-else>
      <form class="card mb-4 grid gap-2 sm:grid-cols-4" @submit.prevent="add">
        <input v-model="p.name" class="input" placeholder="اسم المنتج" /><input v-model="p.price" class="input" placeholder="السعر" inputmode="decimal" />
        <input v-model="p.section" class="input" placeholder="القسم (اختياري)" /><button class="btn">إضافة</button>
        <p v-if="err" class="text-red-600 sm:col-span-4">{{ err }}</p>
      </form>
      <div v-for="x in shop.products" :key="x.id" class="card mb-2 flex items-center justify-between" :class="!x.available && 'opacity-50'">
        <span>{{ x.name }} · {{ x.price }} ج <small class="text-gray-500">{{ x.section }}</small></span>
        <span class="flex gap-2"><button class="btn-sm" @click="setPrice(x)">السعر</button><button class="btn-sm" @click="toggle(x)">{{ x.available ? 'إخفاء' : 'إظهار' }}</button><button class="btn-sm" @click="del(x)">حذف</button></span>
      </div>
    </div>
  </div>
</template>
