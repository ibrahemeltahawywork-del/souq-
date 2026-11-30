<script setup>
import { ref, onMounted } from 'vue'
import { api, egp, num } from '../api.js'
const stats = ref({}), shops = ref([]), cat = ref({ name: '', icon: '' }), msg = ref('')
const load = async () => { stats.value = await api('/admin/stats'); shops.value = await api('/admin/shops') }
onMounted(load)
const patch = async (s, body) => { await api('/admin/shops/' + s.id, { method: 'PATCH', body }); load() }
const pct = s => { const v = prompt('نسبة العمولة %', s.commission_pct); if (v !== null && v !== '') patch(s, { commission_pct: v }) }
async function addCat() { if (!cat.value.name) return; await api('/admin/categories', { method: 'POST', body: cat.value }); cat.value = { name: '', icon: '' }; msg.value = 'تمت إضافة القسم' }
</script>
<template>
  <p class="text-sm font-semibold text-mute">لوحة الإدارة</p>
  <h1 class="mb-4 text-2xl font-extrabold">نظرة على السوق</h1>
  <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <div class="card p-4"><div class="text-sm text-mute">عدد الطلبات</div><div class="text-3xl font-extrabold">{{ num(stats.orders) }}</div></div>
    <div class="card p-4"><div class="text-sm text-mute">حجم المبيعات</div><div class="text-2xl font-extrabold">{{ egp(stats.gmv) }}</div></div>
    <div class="rounded-2xl bg-brand p-4 text-white shadow-card"><div class="text-sm text-white/80">أرباحك من العمولات</div><div class="text-2xl font-extrabold">{{ egp(stats.commission) }}</div></div>
    <div class="card p-4"><div class="text-sm text-mute">محلات شغالة</div><div class="text-3xl font-extrabold">{{ num(stats.shops) }}</div><div class="mt-0.5 text-sm text-mute"><span class="font-bold text-coral">{{ num(stats.pending) }}</span> منتظرة موافقة · {{ num(stats.customers) }} زبون</div></div>
  </div>
  <h2 class="mb-3 mt-8 text-xl font-extrabold">المحلات</h2>
  <div class="card divide-y divide-gray-100">
    <div v-for="s in shops" :key="s.id" class="flex flex-wrap items-center gap-3 p-4">
      <div class="min-w-[12rem] flex-1">
        <div class="font-bold">{{ s.name }} <span v-if="!s.is_active" class="ms-1 rounded-full bg-coral/10 px-2 py-0.5 text-xs text-coral">في الانتظار</span></div>
        <div class="text-sm text-mute">{{ s.category_name }} · {{ s.owner_name }} · {{ num(s.orders) }} طلب · عمولة محصّلة {{ egp(s.commission_earned) }}</div>
      </div>
      <button class="btn-soft" @click="pct(s)">العمولة {{ num(s.commission_pct) }}٪</button>
      <button :class="s.is_active ? 'btn-line' : 'btn !py-2'" @click="patch(s, { is_active: !s.is_active })">{{ s.is_active ? 'إيقاف' : 'موافقة وتفعيل' }}</button>
    </div>
  </div>
  <h2 class="mb-3 mt-8 text-xl font-extrabold">إضافة قسم</h2>
  <form class="flex max-w-xl gap-3" @submit.prevent="addCat"><input v-model="cat.icon" class="field !w-24 text-center" placeholder="🏪" /><input v-model="cat.name" class="field" placeholder="اسم القسم" /><button class="btn">إضافة</button></form>
  <p v-if="msg" class="mt-2 text-sm font-semibold text-emerald-700">{{ msg }}</p>
</template>
