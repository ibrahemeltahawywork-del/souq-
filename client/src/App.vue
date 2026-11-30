<script setup>
import { auth, setAuth, cartCount } from './api.js'
import { useRouter } from 'vue-router'
import Icon from './components/Icon.vue'
const router = useRouter()
const logout = () => { setAuth(null, null); router.push('/') }
</script>
<template>
  <header class="sticky top-0 z-20 border-b-2 border-ink bg-paper/95 backdrop-blur">
    <div class="pattern h-2"></div>
    <nav class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
      <RouterLink to="/" class="flex items-center gap-2">
        <span class="grid h-10 w-10 place-items-center border-2 border-ink bg-brick text-paper shadow-stallsm"><Icon name="store" :size="22" /></span>
        <span class="font-display text-2xl font-bold leading-none">سوق البلد</span>
      </RouterLink>
      <span class="flex-1"></span>
      <template v-if="auth.user">
        <RouterLink v-if="auth.user.role === 'vendor'" to="/vendor" class="hidden font-bold hover:text-brick sm:block">لوحة المحل</RouterLink>
        <RouterLink v-if="auth.user.role === 'admin'" to="/admin" class="hidden font-bold hover:text-brick sm:block">الإدارة</RouterLink>
        <RouterLink to="/orders" class="hidden font-bold hover:text-brick sm:block">طلباتي</RouterLink>
        <button class="hidden text-sm text-ink/60 hover:text-brick sm:block" @click="logout">خروج</button>
      </template>
      <template v-else>
        <RouterLink to="/login" class="font-bold hover:text-brick">دخول</RouterLink>
        <RouterLink to="/register" class="btn-ghost hidden sm:inline-flex">حساب جديد</RouterLink>
      </template>
      <RouterLink to="/cart" class="relative border-2 border-ink bg-saffron p-2 shadow-stallsm" aria-label="السلة">
        <Icon name="bag" />
        <span v-if="cartCount" class="absolute -top-2 -start-2 grid h-5 min-w-5 place-items-center bg-ink px-1 text-xs font-bold text-paper">{{ cartCount.toLocaleString('ar-EG') }}</span>
      </RouterLink>
    </nav>
    <div v-if="auth.user" class="flex gap-4 border-t border-line px-4 py-1.5 text-sm sm:hidden">
      <RouterLink to="/orders">طلباتي</RouterLink>
      <RouterLink v-if="auth.user.role === 'vendor'" to="/vendor">لوحة المحل</RouterLink>
      <RouterLink v-if="auth.user.role === 'admin'" to="/admin">الإدارة</RouterLink>
      <button class="ms-auto text-ink/60" @click="logout">خروج</button>
    </div>
  </header>
  <main class="mx-auto max-w-6xl px-4 pb-24 pt-6"><RouterView /></main>
  <footer class="pattern mt-8 py-6 text-center text-sm text-paper/70">سوق البلد · بنوصّل من محلات بلدك لحد بابك</footer>
</template>
