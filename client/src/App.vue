<script setup>
import { auth, setAuth, cartCount } from './api.js'
import { useRouter } from 'vue-router'
const router = useRouter()
const logout = () => { setAuth(null, null); router.push('/') }
</script>
<template>
  <header class="bg-emerald-700 text-white">
    <nav class="mx-auto flex max-w-5xl flex-wrap items-center gap-4 p-3">
      <RouterLink to="/" class="text-xl font-bold">🏪 سوق البلد</RouterLink>
      <span class="flex-1"></span>
      <RouterLink to="/cart">🛒 السلة ({{ cartCount }})</RouterLink>
      <template v-if="auth.user">
        <RouterLink to="/orders">طلباتي</RouterLink>
        <RouterLink v-if="auth.user.role === 'vendor'" to="/vendor">لوحة المحل</RouterLink>
        <RouterLink v-if="auth.user.role === 'admin'" to="/admin">الإدارة</RouterLink>
        <button @click="logout">خروج ({{ auth.user.name }})</button>
      </template>
      <template v-else><RouterLink to="/login">دخول</RouterLink><RouterLink to="/register">حساب جديد</RouterLink></template>
    </nav>
  </header>
  <main class="mx-auto max-w-5xl p-4"><RouterView /></main>
</template>
