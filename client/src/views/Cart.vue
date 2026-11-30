<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api, auth, cart, changeQty, clearCart, cartSubtotal, egp, num } from '../api.js'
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
  <h1 class="mb-5 font-display text-4xl font-bold">السلة</h1>
  <div v-if="!cart.items.length" class="border-2 border-dashed border-ink/40 p-12 text-center">
    <Icon name="bag" :size="40" class="mx-auto text-ink/40" />
    <p class="mt-3 text-lg text-ink/60">السلة فاضية لسه.</p>
    <RouterLink to="/" class="btn mt-4">شوف المحلات</RouterLink>
  </div>
  <div v-else class="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
    <div class="space-y-6">
      <div class="panel p-5">
        <h2 class="mb-1 font-display text-xl font-bold">طلبك من {{ cart.shop.name }}</h2>
        <div v-for="i in cart.items" :key="i.id" class="flex items-center gap-3 border-b border-dashed border-ink/25 py-3 last:border-0">
          <span class="flex-1 font-bold">{{ i.name }}</span>
          <div class="flex items-center border-2 border-ink">
            <button class="grid h-8 w-8 place-items-center hover:bg-ink hover:text-paper" @click="changeQty(i.id, 1)"><Icon name="plus" :size="14" /></button>
            <span class="w-7 text-center text-sm font-bold">{{ num(i.qty) }}</span>
            <button class="grid h-8 w-8 place-items-center hover:bg-ink hover:text-paper" @click="changeQty(i.id, -1)"><Icon name="minus" :size="14" /></button>
          </div>
          <span class="w-24 text-end font-bold">{{ egp(i.price * i.qty) }}</span>
        </div>
      </div>
      <div v-if="auth.user" class="panel space-y-4 p-5">
        <h2 class="font-display text-xl font-bold">بيانات التوصيل</h2>
        <div><label class="label">العنوان بالتفصيل</label><input v-model="address" class="field" placeholder="الشارع، أقرب علامة، رقم البيت" /></div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="label">رقم الموبايل</label><input v-model="phone" class="field" inputmode="tel" /></div>
          <div><label class="label">ملاحظات (اختياري)</label><input v-model="note" class="field" placeholder="مثلا: من غير بصل" /></div>
        </div>
      </div>
    </div>
    <aside class="lg:sticky lg:top-28">
      <div class="receipt p-5 pb-7">
        <h2 class="mb-3 border-b-2 border-ink pb-2 font-display text-xl font-bold">الحساب</h2>
        <div class="flex justify-between py-1"><span>المنتجات</span><span>{{ egp(cartSubtotal) }}</span></div>
        <div class="flex justify-between py-1"><span>التوصيل</span><span>{{ egp(cart.shop.delivery_fee) }}</span></div>
        <div class="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-ink pt-3"><span class="font-bold">الإجمالي</span><span class="text-3xl font-bold text-brick">{{ egp(total) }}</span></div>
        <p class="mt-2 text-sm text-ink/60">الدفع كاش عند الاستلام.</p>
        <p v-if="err" class="mt-3 border-s-4 border-brick bg-brick/10 p-2 text-sm text-brick">{{ err }}</p>
        <button v-if="auth.user" class="btn mt-4 w-full !py-3 text-lg" :disabled="busy" @click="order">تأكيد الطلب</button>
        <RouterLink v-else to="/login" class="btn mt-4 w-full">سجّل دخولك عشان تطلب</RouterLink>
      </div>
    </aside>
  </div>
</template>
