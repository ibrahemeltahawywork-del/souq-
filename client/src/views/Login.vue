<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, setAuth } from '../api.js'
import Icon from '../components/Icon.vue'
const router = useRouter(), phone = ref(''), password = ref(''), err = ref('')
async function go() { err.value = ''; try { const r = await api('/auth/login', { method: 'POST', body: { phone: phone.value, password: password.value } }); setAuth(r.token, r.user); router.push(r.user.role === 'vendor' ? '/vendor' : r.user.role === 'admin' ? '/admin' : '/') } catch (e) { err.value = e.message } }
</script>
<template>
  <div class="mx-auto grid max-w-3xl overflow-hidden border-2 border-ink shadow-stall md:grid-cols-[1fr_1.2fr]">
    <div class="pattern hidden flex-col justify-end p-8 text-paper md:flex">
      <Icon name="store" :size="36" class="text-saffron" />
      <p class="mt-3 font-display text-3xl font-bold leading-snug">أهلا بيك في سوق البلد</p>
      <p class="mt-2 text-sm text-paper/70">اطلب من محلات بلدك أو افتح محلك واستلم طلباتك من مكان واحد.</p>
    </div>
    <form class="space-y-4 bg-[#FBF6EC] p-8" @submit.prevent="go">
      <h1 class="font-display text-3xl font-bold">تسجيل الدخول</h1>
      <div><label class="label">رقم الموبايل</label><input v-model="phone" class="field" inputmode="tel" autocomplete="username" /></div>
      <div><label class="label">كلمة السر</label><input v-model="password" type="password" class="field" autocomplete="current-password" /></div>
      <p v-if="err" class="border-s-4 border-brick bg-brick/10 p-2 text-sm text-brick">{{ err }}</p>
      <button class="btn w-full !py-3">دخول</button>
      <p class="text-center text-sm text-ink/60">معندكش حساب؟ <RouterLink to="/register" class="font-bold text-brick underline">سجّل دلوقتي</RouterLink></p>
    </form>
  </div>
</template>
