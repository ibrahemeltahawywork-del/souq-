<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, setAuth } from '../api.js'
import Icon from '../components/Icon.vue'
const router = useRouter(), phone = ref(''), password = ref(''), err = ref('')
async function go() { err.value = ''; try { const r = await api('/auth/login', { method: 'POST', body: { phone: phone.value, password: password.value } }); setAuth(r.token, r.user); router.push(r.user.role === 'vendor' ? '/vendor' : r.user.role === 'admin' ? '/admin' : '/') } catch (e) { err.value = e.message } }
</script>
<template>
  <form class="card fadeup mx-auto mt-8 max-w-md space-y-4 p-7 sm:p-8" @submit.prevent="go">
    <span class="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white shadow-card"><Icon name="bag" :size="26" /></span>
    <div><h1 class="text-2xl font-extrabold">أهلا بيك تاني</h1><p class="text-mute">سجّل دخولك عشان تطلب أو تدير محلك.</p></div>
    <div><label class="label">رقم الموبايل</label><input v-model="phone" class="field" inputmode="tel" autocomplete="username" placeholder="01xxxxxxxxx" /></div>
    <div><label class="label">كلمة السر</label><input v-model="password" type="password" class="field" autocomplete="current-password" /></div>
    <p v-if="err" class="rounded-xl bg-coral/10 p-3 text-sm font-semibold text-coral">{{ err }}</p>
    <button class="btn w-full !py-3">دخول</button>
    <p class="text-center text-sm text-mute">معندكش حساب؟ <RouterLink to="/register" class="font-bold text-brand">إنشاء حساب</RouterLink></p>
  </form>
</template>
