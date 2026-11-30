<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api, setAuth } from '../api.js'
const router = useRouter(), cats = ref([]), err = ref('')
const f = ref({ name: '', phone: '', password: '', role: 'customer', shop: { name: '', category_id: null, address: '', description: '' } })
onMounted(async () => { cats.value = await api('/categories') })
async function go() {
  try { const r = await api('/auth/register', { method: 'POST', body: f.value }); setAuth(r.token, r.user); router.push(r.user.role === 'vendor' ? '/vendor' : '/') } catch (e) { err.value = e.message }
}
</script>
<template>
  <form class="card mx-auto max-w-sm space-y-3" @submit.prevent="go">
    <h1 class="text-xl font-bold">حساب جديد</h1>
    <select v-model="f.role" class="input"><option value="customer">أنا زبون</option><option value="vendor">عندي محل وعايز أبيع</option></select>
    <input v-model="f.name" class="input" placeholder="الاسم" />
    <input v-model="f.phone" class="input" placeholder="الموبايل" inputmode="tel" />
    <input v-model="f.password" type="password" class="input" placeholder="كلمة السر (6 على الأقل)" />
    <template v-if="f.role === 'vendor'">
      <input v-model="f.shop.name" class="input" placeholder="اسم المحل" />
      <select v-model="f.shop.category_id" class="input"><option :value="null" disabled>نوع المحل</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select>
      <input v-model="f.shop.address" class="input" placeholder="عنوان المحل" />
      <input v-model="f.shop.description" class="input" placeholder="وصف قصير" />
      <p class="text-sm text-gray-500">المحل هيظهر للزباين بعد موافقة الإدارة.</p>
    </template>
    <p v-if="err" class="text-red-600">{{ err }}</p>
    <button class="btn w-full">إنشاء الحساب</button>
  </form>
</template>
