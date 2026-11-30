<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {api, auth, cart, changeQty, clearCart, cartSubtotal, egp, num, config } from '../api.js'
import Icon from '../components/Icon.vue'
const router = useRouter()
const address = ref(''), phone = ref(auth.user?.phone || ''), note = ref(''), err = ref(''), busy = ref(false)
const total = computed(() => cartSubtotal.value + (cart.shop?.delivery_fee || 0))
async function order() {
  err.value = ''; busy.value = true
  try {
    await api('/orders', { method: 'POST', body: { shop_id: cart.shop.id, items: cart.items.map(i => ({ product_id: i.id, qty: i.qty })), address: address.value, phone: phone.value, note: note.value } })
    clearCart(); router.push('/orders')
  } catch (e) { err.value = e.message } finally { busy.value = false }
}
</script>
<template>
  <h1 class="mb-5 text-2xl font-extrabold">إتمام الطلب</h1>
  <div v-if="!cart.items.length" class="card p-12 text-center">
    <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-brand"><Icon name="bag" :size="30" /></span>
    <p class="mt-4 text-lg font-extrabold">السلة فاضية</p>
    <p class="mt-1 text-sm text-mute">اختار محل وضيف اللي نفسك فيه.</p>
    <RouterLink to="/" class="btn mt-5">تصفح المحلات</RouterLink>
  </div>
  <div v-else class="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
    <div class="space-y-5">
      <section class="card p-5 sm:p-6">
        <h2 class="mb-1 flex items-center gap-2 text-lg font-extrabold"><span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand"><Icon name="pin" :size="18" /></span> عنوان التوصيل</h2>
        <template v-if="auth.user">
          <div class="mt-4 space-y-4">
            <div><label class="label">العنوان بالتفصيل</label><input v-model="address" class="field" placeholder="الشارع، أقرب علامة مميزة، رقم البيت" /></div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div><label class="label">رقم الموبايل</label><input v-model="phone" class="field" inputmode="tel" /></div>
              <div><label class="label">ملاحظات (اختياري)</label><input v-model="note" class="field" placeholder="مثلا: من غير بصل" /></div>
            </div>
          </div>
        </template>
        <p v-else class="mt-2 text-mute">سجّل دخولك عشان تكمل الطلب.</p>
      </section>
      <section class="card p-5 sm:p-6">
        <h2 class="mb-1 flex items-center gap-2 text-lg font-extrabold"><span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand"><Icon name="cash" :size="18" /></span> الدفع</h2>
        <p class="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 font-bold text-emerald-700"><Icon name="check" :size="18" /> كاش عند الاستلام</p>
        <p v-if="config.demo" class="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-700"><Icon name="bell" :size="18" /> دي نسخة تجريبية: طلبك مش هيوصل للمحل الحقيقي</p>
      </section>
    </div>
    <aside class="card p-5 sm:p-6 lg:sticky" :class="config.demo ? 'lg:top-[120px]' : 'lg:top-24'">
      <h2 class="text-lg font-extrabold">ملخص الطلب</h2>
      <p class="text-sm text-mute">من {{ cart.shop.name }}</p>
      <div v-for="i in cart.items" :key="i.id" class="flex items-center gap-2 border-b border-gray-100 py-3">
        <div class="flex items-center rounded-full border border-gray-200 bg-white">
          <button class="grid h-8 w-8 place-items-center text-brand transition active:scale-90" aria-label="زيادة" @click="changeQty(i.id, 1)"><Icon name="plus" :size="14" /></button>
          <span class="w-5 text-center text-sm font-bold">{{ num(i.qty) }}</span>
          <button class="grid h-8 w-8 place-items-center text-brand transition active:scale-90" aria-label="نقص" @click="changeQty(i.id, -1)"><Icon name="minus" :size="14" /></button>
        </div>
        <span class="flex-1 text-sm font-semibold">{{ i.name }}</span>
        <span class="text-sm font-bold">{{ egp(i.price * i.qty) }}</span>
      </div>
      <div class="space-y-1.5 pt-3 text-sm">
        <div class="flex justify-between"><span class="text-mute">المنتجات</span><span class="font-semibold">{{ egp(cartSubtotal) }}</span></div>
        <div class="flex justify-between"><span class="text-mute">التوصيل</span><span class="font-semibold">{{ egp(cart.shop.delivery_fee) }}</span></div>
        <div class="flex justify-between border-t border-gray-100 pt-3 text-lg font-extrabold"><span>الإجمالي</span><span class="text-brand">{{ egp(total) }}</span></div>
      </div>
      <p v-if="err" class="mt-3 rounded-xl bg-coral/10 p-3 text-sm font-semibold text-coral">{{ err }}</p>
      <button v-if="auth.user" class="btn mt-4 w-full !py-3.5 text-lg" :disabled="busy" @click="order">{{ busy ? 'لحظة...' : 'تأكيد الطلب' }}</button>
      <RouterLink v-else to="/login" class="btn mt-4 w-full">تسجيل الدخول</RouterLink>
    </aside>
  </div>
</template>
