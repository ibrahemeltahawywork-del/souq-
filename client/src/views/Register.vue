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
  <form class="panel mx-auto max-w-lg space-y-4 p-8" @submit.prevent="go">
    <h1 class="font-display text-3xl font-bold">حساب جديد</h1>
    <div class="grid grid-cols-2 border-2 border-ink text-center font-bold">
      <button type="button" class="py-2.5" :class="f.role === 'customer' ? 'bg-ink text-paper' : ''" @click="f.role = 'customer'">أنا زبون</button>
      <button type="button" class="py-2.5" :class="f.role === 'vendor' ? 'bg-ink text-paper' : ''" @click="f.role = 'vendor'">عندي محل</button>
    </div>
    <div><label class="label">الاسم</label><input v-model="f.name" class="field" /></div>
    <div class="grid gap-4 sm:grid-cols-2">
      <div><label class="label">رقم الموبايل</label><input v-model="f.phone" class="field" inputmode="tel" /></div>
      <div><label class="label">كلمة السر (٦ حروف على الأقل)</label><input v-model="f.password" type="password" class="field" /></div>
    </div>
    <template v-if="f.role === 'vendor'">
      <div class="space-y-4 border-t-2 border-dashed border-ink/30 pt-4">
        <div><label class="label">اسم المحل</label><input v-model="f.shop.name" class="field" /></div>
        <div><label class="label">نوع المحل</label><select v-model="f.shop.category_id" class="field"><option :value="null" disabled>اختار القسم</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select></div>
        <div><label class="label">عنوان المحل</label><input v-model="f.shop.address" class="field" /></div>
        <div><label class="label">وصف قصير</label><input v-model="f.shop.description" class="field" /></div>
        <p class="text-sm text-ink/60">المحل هيظهر للزباين بعد ما الإدارة توافق عليه.</p>
      </div>
    </template>
    <p v-if="err" class="border-s-4 border-brick bg-brick/10 p-2 text-sm text-brick">{{ err }}</p>
    <button class="btn w-full !py-3">إنشاء الحساب</button>
  </form>
</template>
