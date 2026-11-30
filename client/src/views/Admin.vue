<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../api.js'
const stats = ref({}), shops = ref([]), cat = ref({ name: '', icon: '' })
const load = async () => { stats.value = await api('/admin/stats'); shops.value = await api('/admin/shops') }
onMounted(load)
const patch = async (s, body) => { await api('/admin/shops/' + s.id, { method: 'PATCH', body }); load() }
const pct = s => { const v = prompt('نسبة العمولة %', s.commission_pct); if (v !== null && v !== '') patch(s, { commission_pct: v }) }
async function addCat() { if (!cat.value.name) return; await api('/admin/categories', { method: 'POST', body: cat.value }); cat.value = { name: '', icon: '' } }
</script>
<template>
  <h1 class="mb-3 text-2xl font-bold">لوحة الإدارة</h1>
  <div class="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
    <div class="card"><div class="text-sm text-gray-500">الطلبات</div><b class="text-xl">{{ stats.orders }}</b></div>
    <div class="card"><div class="text-sm text-gray-500">حجم المبيعات</div><b class="text-xl">{{ stats.gmv }} ج</b></div>
    <div class="card"><div class="text-sm text-gray-500">أرباحك (عمولات)</div><b class="text-xl text-emerald-700">{{ stats.commission }} ج</b></div>
    <div class="card"><div class="text-sm text-gray-500">محلات / معلقة / زباين</div><b class="text-xl">{{ stats.shops }} / {{ stats.pending }} / {{ stats.customers }}</b></div>
  </div>
  <h2 class="mb-2 font-bold">المحلات</h2>
  <div v-for="s in shops" :key="s.id" class="card mb-2 flex flex-wrap items-center justify-between gap-2">
    <div><b>{{ s.name }}</b> <small class="text-gray-500">{{ s.category_name }} · {{ s.owner_name }} · {{ s.orders }} طلب · عمولة محصلة {{ s.commission_earned }} ج</small></div>
    <div class="flex gap-2"><button class="btn-sm" @click="pct(s)">العمولة {{ s.commission_pct }}%</button>
      <button class="btn-sm" :class="!s.is_active && '!bg-emerald-600 text-white'" @click="patch(s, { is_active: !s.is_active })">{{ s.is_active ? 'إيقاف' : 'موافقة وتفعيل' }}</button></div>
  </div>
  <h2 class="mb-2 mt-5 font-bold">إضافة قسم</h2>
  <form class="flex gap-2" @submit.prevent="addCat"><input v-model="cat.icon" class="input !w-20" placeholder="🏪" /><input v-model="cat.name" class="input" placeholder="اسم القسم" /><button class="btn">إضافة</button></form>
</template>
