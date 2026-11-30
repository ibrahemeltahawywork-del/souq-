<script setup>
import { ref, onMounted } from 'vue'
import { api, egp, num } from '../api.js'
const stats = ref({}), shops = ref([]), cats = ref([]), cat = ref({ name: '', icon: '' }), msg = ref(''), show = ref(false), err = ref('')
const blank = () => ({ owner_name: '', phone: '', password: '', shop: { name: '', category_id: null, address: '', description: '', delivery_fee: 10, min_order: 0, prep_min: 30, commission_pct: 10 } })
const nf = ref(blank()), made = ref(null)
const load = async () => { stats.value = await api('/admin/stats'); shops.value = await api('/admin/shops'); cats.value = await api('/categories') }
async function createShop() { err.value = ''; try { const r = await api('/admin/shops', { method: 'POST', body: nf.value }); made.value = { id: r.id, phone: nf.value.phone, password: nf.value.password, name: nf.value.shop.name }; nf.value = blank(); show.value = false; load() } catch (e) { err.value = e.message } }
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
  <div class="mb-3 mt-8 flex items-center justify-between"><h2 class="text-xl font-extrabold">المحلات</h2><button class="btn !py-2" @click="show = !show">{{ show ? 'إغلاق' : '+ إضافة محل جديد' }}</button></div>
  <div v-if="made" class="mb-4 rounded-2xl bg-emerald-50 p-4 text-emerald-800"><b>تم إنشاء «{{ made.name }}» وتفعيله.</b> حساب صاحب المحل للدخول: موبايل <b dir="ltr">{{ made.phone }}</b> وكلمة السر اللي كتبتها. اضغط «المنيو» عشان تضيف المنتجات.<button class="ms-3 underline" @click="made = null">تمام</button></div>
  <form v-if="show" class="card mb-4 grid gap-3 p-5 sm:grid-cols-2" @submit.prevent="createShop">
    <h3 class="font-extrabold sm:col-span-2">بيانات المحل</h3>
    <div><label class="label">اسم المحل</label><input v-model="nf.shop.name" class="field" /></div>
    <div><label class="label">القسم</label><select v-model="nf.shop.category_id" class="field"><option :value="null" disabled>اختار القسم</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select></div>
    <div><label class="label">العنوان</label><input v-model="nf.shop.address" class="field" /></div>
    <div><label class="label">وصف قصير</label><input v-model="nf.shop.description" class="field" /></div>
    <div><label class="label">رسوم التوصيل (ج.م)</label><input v-model="nf.shop.delivery_fee" class="field" inputmode="decimal" /></div>
    <div><label class="label">أقل طلب (ج.م)</label><input v-model="nf.shop.min_order" class="field" inputmode="decimal" /></div>
    <div><label class="label">وقت التجهيز (دقيقة)</label><input v-model="nf.shop.prep_min" class="field" inputmode="numeric" /></div>
    <div><label class="label">عمولة المنصة %</label><input v-model="nf.shop.commission_pct" class="field" inputmode="decimal" /></div>
    <h3 class="mt-2 font-extrabold sm:col-span-2">حساب صاحب المحل (للدخول للوحة المحل)</h3>
    <div><label class="label">اسم صاحب المحل</label><input v-model="nf.owner_name" class="field" /></div>
    <div><label class="label">رقم الموبايل</label><input v-model="nf.phone" class="field" inputmode="tel" /></div>
    <div><label class="label">كلمة السر (٦ حروف على الأقل)</label><input v-model="nf.password" class="field" /></div>
    <p v-if="err" class="rounded-xl bg-coral/10 p-3 text-sm font-semibold text-coral sm:col-span-2">{{ err }}</p>
    <button class="btn sm:col-span-2">إنشاء المحل وتفعيله</button>
  </form>
  <div class="card divide-y divide-gray-100">
    <div v-for="s in shops" :key="s.id" class="flex flex-wrap items-center gap-3 p-4">
      <div class="min-w-[12rem] flex-1">
        <div class="font-bold">{{ s.name }} <span v-if="!s.is_active" class="ms-1 rounded-full bg-coral/10 px-2 py-0.5 text-xs text-coral">في الانتظار</span></div>
        <div class="text-sm text-mute">{{ s.category_name }} · {{ s.owner_name }} · {{ num(s.orders) }} طلب · عمولة محصّلة {{ egp(s.commission_earned) }}</div>
      </div>
      <RouterLink :to="'/admin/shop/' + s.id" class="btn !py-2">المنيو</RouterLink>
      <button class="btn-soft" @click="pct(s)">العمولة {{ num(s.commission_pct) }}٪</button>
      <button :class="s.is_active ? 'btn-line' : 'btn !py-2'" @click="patch(s, { is_active: !s.is_active })">{{ s.is_active ? 'إيقاف' : 'موافقة وتفعيل' }}</button>
    </div>
  </div>
  <h2 class="mb-3 mt-8 text-xl font-extrabold">إضافة قسم</h2>
  <form class="flex max-w-xl gap-3" @submit.prevent="addCat"><input v-model="cat.icon" class="field !w-24 text-center" placeholder="🏪" /><input v-model="cat.name" class="field" placeholder="اسم القسم" /><button class="btn">إضافة</button></form>
  <p v-if="msg" class="mt-2 text-sm font-semibold text-emerald-700">{{ msg }}</p>
</template>
