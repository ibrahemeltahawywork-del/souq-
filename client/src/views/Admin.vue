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
  <p class="text-sm font-bold text-ink/50">لوحة الإدارة</p>
  <h1 class="mb-5 font-display text-4xl font-bold">نظرة على السوق</h1>
  <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <div class="panel p-4"><div class="text-sm text-ink/60">عدد الطلبات</div><div class="text-4xl font-bold">{{ num(stats.orders) }}</div></div>
    <div class="panel p-4"><div class="text-sm text-ink/60">حجم المبيعات</div><div class="text-3xl font-bold">{{ egp(stats.gmv) }}</div></div>
    <div class="panel bg-ink p-4 text-paper"><div class="text-sm text-paper/70">أرباحك من العمولات</div><div class="text-3xl font-bold text-saffron">{{ egp(stats.commission) }}</div></div>
    <div class="panel p-4"><div class="text-sm text-ink/60">محلات شغالة</div><div class="text-3xl font-bold">{{ num(stats.shops) }}</div><div class="mt-1 text-sm text-ink/60"><span class="font-bold text-brick">{{ num(stats.pending) }}</span> منتظرة موافقة · {{ num(stats.customers) }} زبون</div></div>
  </div>
  <h2 class="mb-3 mt-10 font-display text-2xl font-bold">المحلات</h2>
  <div class="border-2 border-ink bg-[#FBF6EC]">
    <div v-for="s in shops" :key="s.id" class="flex flex-wrap items-center gap-3 border-b border-ink/20 px-4 py-3 last:border-0">
      <div class="min-w-[12rem] flex-1">
        <div class="font-bold">{{ s.name }} <span v-if="!s.is_active" class="ms-1 bg-brick px-1.5 py-0.5 text-xs text-paper">في الانتظار</span></div>
        <div class="text-sm text-ink/60">{{ s.category_name }} · {{ s.owner_name }} · {{ num(s.orders) }} طلب · عمولة محصّلة {{ egp(s.commission_earned) }}</div>
      </div>
      <button class="btn-ghost" @click="pct(s)">العمولة {{ num(s.commission_pct) }}٪</button>
      <button :class="s.is_active ? 'btn-ghost' : 'btn !py-1.5'" @click="patch(s, { is_active: !s.is_active })">{{ s.is_active ? 'إيقاف' : 'موافقة وتفعيل' }}</button>
    </div>
  </div>
  <h2 class="mb-3 mt-10 font-display text-2xl font-bold">إضافة قسم</h2>
  <form class="flex max-w-xl gap-3" @submit.prevent="addCat"><input v-model="cat.icon" class="field !w-24 text-center" placeholder="🏪" /><input v-model="cat.name" class="field" placeholder="اسم القسم" /><button class="btn">إضافة</button></form>
  <p v-if="msg" class="mt-2 text-sm text-olive">{{ msg }}</p>
</template>
