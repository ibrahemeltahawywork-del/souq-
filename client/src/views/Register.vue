<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api, setAuth } from '../api.js'
const router = useRouter(), cats = ref([]), err = ref('')
const f = ref({ name: '', phone: '', password: '', role: 'customer', shop: { name: '', category_id: null, address: '', description: '' } })
onMounted(async () => { cats.value = await api('/categories') })
async function go() {
  err.value = ''
  try { const r = await api('/auth/register', { method: 'POST', body: f.value }); setAuth(r.token, r.user); router.push(r.user.role === 'vendor' ? '/vendor' : '/') } catch (e) { err.value = e.message }
}
</script>
<template>
  <form class="card fadeup mx-auto mt-6 max-w-lg space-y-4 p-7 sm:p-8" @submit.prevent="go">
    <h1 class="text-2xl font-extrabold">إنشاء حساب</h1>
    <div class="grid grid-cols-2 gap-1 rounded-xl bg-bg p-1 text-center font-bold">
      <button type="button" class="rounded-lg py-2" :class="f.role === 'customer' ? 'bg-white shadow-card' : 'text-mute'" @click="f.role = 'customer'">أنا زبون</button>
      <button type="button" class="rounded-lg py-2" :class="f.role === 'vendor' ? 'bg-white shadow-card' : 'text-mute'" @click="f.role = 'vendor'">عندي محل</button>
    </div>
    <div><label class="label">الاسم</label><input v-model="f.name" class="field" /></div>
    <div class="grid gap-4 sm:grid-cols-2">
      <div><label class="label">رقم الموبايل</label><input v-model="f.phone" class="field" inputmode="tel" /></div>
      <div><label class="label">كلمة السر (٦ حروف على الأقل)</label><input v-model="f.password" type="password" class="field" /></div>
    </div>
    <template v-if="f.role === 'vendor'">
      <div class="space-y-4 rounded-2xl bg-bg p-4">
        <h2 class="font-extrabold">بيانات المحل</h2>
        <div><label class="label">اسم المحل</label><input v-model="f.shop.name" class="field" /></div>
        <div><label class="label">نوع المحل</label><select v-model="f.shop.category_id" class="field"><option :value="null" disabled>اختار القسم</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select></div>
        <div><label class="label">العنوان</label><input v-model="f.shop.address" class="field" /></div>
        <div><label class="label">وصف قصير</label><input v-model="f.shop.description" class="field" /></div>
        <p class="text-sm text-mute">المحل هيظهر للزباين بعد موافقة الإدارة.</p>
      </div>
    </template>
    <p v-if="err" class="rounded-xl bg-coral/10 p-3 text-sm font-semibold text-coral">{{ err }}</p>
    <button class="btn w-full !py-3">إنشاء الحساب</button>
  </form>
</template>
