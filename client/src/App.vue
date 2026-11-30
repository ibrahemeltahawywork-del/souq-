<script setup>
import { ref, watch, computed } from 'vue'
import { auth, setAuth, cartCount, cartSubtotal, egp, config } from './api.js'
import { useRouter } from 'vue-router'
import Icon from './components/Icon.vue'
const router = useRouter(), menu = ref(false), bump = ref(false)
watch(cartCount, () => { bump.value = true; setTimeout(() => bump.value = false, 320) })
const tabs = computed(() => [{ to: '/', t: 'الرئيسية', icon: 'home' }, { to: '/orders', t: 'طلباتي', icon: 'receipt' }, { to: '/cart', t: 'السلة', icon: 'bag', badge: true }, auth.user ? { to: auth.user.role === 'vendor' ? '/vendor' : auth.user.role === 'admin' ? '/admin' : '/orders', t: auth.user.role === 'customer' ? 'حسابي' : 'لوحتي', icon: 'user' } : { to: '/login', t: 'دخول', icon: 'user' }])
const logout = () => { menu.value = false; setAuth(null, null); router.push('/') }
</script>
<template>
  <div v-if="config.demo" class="fixed inset-x-0 top-0 z-50 bg-sun py-1 text-center text-xs font-extrabold text-ink shadow-sm">نسخة تجريبية - الطلبات مش حقيقية</div>
  <header class="sticky z-30 bg-white shadow-[0_1px_0_#e6eaed]" :class="config.demo ? 'top-6' : 'top-0'">
    <nav class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
      <RouterLink to="/" class="flex items-center gap-2.5">
        <span class="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white"><Icon name="bag" :size="22" /></span>
        <span class="text-2xl font-extrabold tracking-tight text-brand">سوق<span class="text-ink">البلد</span></span>
      </RouterLink>
      <span class="hidden items-center gap-1.5 rounded-full bg-bg px-3 py-1.5 text-sm font-semibold text-mute md:flex"><Icon name="pin" :size="16" /> التوصيل لحد باب بيتك</span>
      <span class="flex-1"></span>
      <div class="relative">
        <button v-if="auth.user" class="flex items-center gap-2 rounded-full border border-gray-200 py-1.5 pe-3 ps-1.5 font-bold" @click="menu = !menu">
          <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand"><Icon name="user" :size="18" /></span>
          <span class="hidden max-w-[8rem] truncate text-sm sm:block">{{ auth.user.name }}</span>
        </button>
        <RouterLink v-else to="/login" class="btn-line whitespace-nowrap">دخول</RouterLink>
        <div v-if="menu" class="absolute end-0 mt-2 w-52 overflow-hidden rounded-2xl bg-white py-1 shadow-lift" @click="menu = false">
          <RouterLink to="/orders" class="block px-4 py-2.5 font-semibold hover:bg-bg">طلباتي</RouterLink>
          <RouterLink v-if="auth.user?.role === 'vendor'" to="/vendor" class="block px-4 py-2.5 font-semibold hover:bg-bg">لوحة المحل</RouterLink>
          <RouterLink v-if="auth.user?.role === 'admin'" to="/admin" class="block px-4 py-2.5 font-semibold hover:bg-bg">الإدارة</RouterLink>
          <button class="block w-full px-4 py-2.5 text-start font-semibold text-coral hover:bg-bg" @click="logout">تسجيل الخروج</button>
        </div>
      </div>
      <RouterLink to="/cart" class="flex items-center gap-2 whitespace-nowrap rounded-full bg-ink py-2 pe-4 ps-3 font-bold text-white">
        <Icon name="bag" :size="20" />
        <span class="hidden text-sm sm:inline">{{ cartCount ? egp(cartSubtotal) : 'السلة' }}</span>
        <span v-if="cartCount" :class="bump && 'pop'" class="grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-xs font-extrabold text-ink">{{ cartCount.toLocaleString('ar-EG') }}</span>
      </RouterLink>
    </nav>
  </header>
  <main class="mx-auto max-w-6xl px-4 pb-32 lg:pb-16" :class="config.demo ? 'pt-11' : 'pt-5'"><RouterView v-slot="{ Component }"><Transition name="pg" mode="out-in"><component :is="Component" /></Transition></RouterView></main>
  <footer class="hidden border-t border-gray-200 bg-white py-6 text-center text-sm text-mute lg:block">سوق البلد · اطلب من محلات بلدك والدفع كاش عند الاستلام<br /><span class="text-xs">الصور: Unsplash ومساهموها (unsplash.com/license)</span></footer>
  <nav class="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur lg:hidden">
    <div class="mx-auto grid max-w-md grid-cols-4">
      <RouterLink v-for="n in tabs" :key="n.to" :to="n.to" class="relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold text-mute transition active:scale-90" active-class="!text-brand" :exact-active-class="n.to === '/' ? '!text-brand' : ''">
        <span class="relative"><Icon :name="n.icon" :size="23" /><span v-if="n.badge && cartCount" :class="bump && 'pop'" class="absolute -end-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[10px] font-extrabold text-white">{{ cartCount.toLocaleString('ar-EG') }}</span></span>{{ n.t }}
      </RouterLink>
    </div>
  </nav>
</template>
