<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { api, auth, cart, changeQty, clearCart, cartSubtotal } from '../api.js'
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
  <h1 class="mb-3 text-2xl font-bold">السلة</h1>
  <p v-if="!cart.items.length" class="text-gray-500">السلة فاضية.</p>
  <div v-else class="card space-y-3">
    <div class="font-bold">من: {{ cart.shop.name }}</div>
    <div v-for="i in cart.items" :key="i.id" class="flex items-center justify-between">
      <span>{{ i.name }} × {{ i.qty }}</span>
      <span class="flex items-center gap-2">{{ i.price * i.qty }} ج <button class="btn-sm" @click="changeQty(i.id, 1)">+</button><button class="btn-sm" @click="changeQty(i.id, -1)">−</button></span>
    </div>
    <div class="border-t pt-2">المنتجات: {{ cartSubtotal }} ج · التوصيل: {{ cart.shop.delivery_fee }} ج · <b>الإجمالي: {{ total }} ج</b></div>
    <p class="text-sm text-gray-500">الدفع كاش عند الاستلام.</p>
    <template v-if="auth.user">
      <input v-model="address" class="input" placeholder="العنوان بالتفصيل" />
      <input v-model="phone" class="input" placeholder="رقم الموبايل" />
      <input v-model="note" class="input" placeholder="ملاحظات (اختياري)" />
      <p v-if="err" class="text-red-600">{{ err }}</p>
      <button class="btn" :disabled="busy" @click="order">تأكيد الطلب</button>
    </template>
    <RouterLink v-else to="/login" class="btn">سجل دخول عشان تطلب</RouterLink>
  </div>
</template>
