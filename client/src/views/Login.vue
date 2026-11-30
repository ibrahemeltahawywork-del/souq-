<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, setAuth } from '../api.js'
const router = useRouter(), phone = ref(''), password = ref(''), err = ref('')
async function go() { try { const r = await api('/auth/login', { method: 'POST', body: { phone: phone.value, password: password.value } }); setAuth(r.token, r.user); router.push(r.user.role === 'vendor' ? '/vendor' : r.user.role === 'admin' ? '/admin' : '/') } catch (e) { err.value = e.message } }
</script>
<template>
  <form class="card mx-auto max-w-sm space-y-3" @submit.prevent="go">
    <h1 class="text-xl font-bold">تسجيل الدخول</h1>
    <input v-model="phone" class="input" placeholder="الموبايل" inputmode="tel" />
    <input v-model="password" type="password" class="input" placeholder="كلمة السر" />
    <p v-if="err" class="text-red-600">{{ err }}</p>
    <button class="btn w-full">دخول</button>
  </form>
</template>
