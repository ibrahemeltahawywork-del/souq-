<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api, addToCart, changeQty, cart, cartSubtotal, egp, num } from '../api.js'
import Icon from '../components/Icon.vue'
import Awning from '../components/Awning.vue'
const shop = ref(null), err = ref('')
onMounted(async () => { try { shop.value = await api('/shops/' + useRoute().params.id) } catch (e) { err.value = e.message } })
const sections = computed(() => { const m = {}; (shop.value?.products || []).forEach(p => (m[p.section || 'المنيو'] ||= []).push(p)); return m })
const qty = id => cart.shop?.id === shop.value?.id ? (cart.items.find(i => i.id === id)?.qty || 0) : 0
const here = computed(() => cart.shop?.id === shop.value?.id && cart.items.length)
</script>
<template>
  <p v-if="err" class="border-2 border-brick p-4 text-brick">{{ err }}</p>
  <div v-if="shop">
    <div class="border-2 border-ink bg-[#FBF6EC] shadow-stall">
      <Awning :seed="shop.id" tall />
      <div class="flex flex-wrap items-end justify-between gap-3 p-5 pt-8">
        <div>
          <span class="tag">{{ shop.category_name }}</span>
          <h1 class="mt-1 font-display text-4xl font-bold">{{ shop.name }}</h1>
          <p class="mt-1 text-ink/70">{{ shop.description }}</p>
        </div>
        <div class="flex flex-wrap gap-4 text-sm font-medium">
          <span class="flex items-center gap-1"><Icon name="pin" :size="18" /> {{ shop.address || 'في البلد' }}</span>
          <span class="flex items-center gap-1"><Icon name="bike" :size="18" /> توصيل {{ egp(shop.delivery_fee) }}</span>
          <span v-if="shop.min_order" class="flex items-center gap-1"><Icon name="clock" :size="18" /> أقل طلب {{ egp(shop.min_order) }}</span>
        </div>
      </div>
    </div>

    <div v-for="(items, sec) in sections" :key="sec" class="mt-8">
      <h2 class="mb-3 flex items-center gap-3 font-display text-2xl font-bold">{{ sec }}<span class="h-0.5 flex-1 bg-ink/20"></span></h2>
      <div class="grid gap-x-10 gap-y-1 md:grid-cols-2">
        <div v-for="p in items" :key="p.id" class="flex items-center gap-3 py-3">
          <div class="min-w-0 flex-1">
            <div class="flex items-baseline"><span class="font-bold">{{ p.name }}</span><span class="leader"></span><span class="text-lg font-bold text-brick">{{ egp(p.price) }}</span></div>
            <p v-if="p.description" class="text-sm text-ink/60">{{ p.description }}</p>
          </div>
          <button v-if="!qty(p.id)" class="grid h-10 w-10 shrink-0 place-items-center border-2 border-ink bg-saffron shadow-stallsm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none" aria-label="أضف" @click="addToCart(shop, p)"><Icon name="plus" :size="20" /></button>
          <div v-else class="flex shrink-0 items-center border-2 border-ink bg-ink text-paper">
            <button class="grid h-10 w-9 place-items-center" aria-label="زيادة" @click="changeQty(p.id, 1)"><Icon name="plus" :size="16" /></button>
            <span class="w-7 text-center font-bold">{{ num(qty(p.id)) }}</span>
            <button class="grid h-10 w-9 place-items-center" aria-label="نقص" @click="changeQty(p.id, -1)"><Icon name="minus" :size="16" /></button>
          </div>
        </div>
      </div>
    </div>

    <RouterLink v-if="here" to="/cart" class="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-xl items-center justify-between border-2 border-ink bg-brick px-5 py-3.5 font-bold text-paper shadow-stall">
      <span class="flex items-center gap-2"><Icon name="bag" /> شوف السلة ({{ num(cart.items.reduce((a, i) => a + i.qty, 0)) }})</span>
      <span class="text-xl">{{ egp(cartSubtotal) }}</span>
    </RouterLink>
  </div>
</template>
