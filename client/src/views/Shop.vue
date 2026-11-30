<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api, addToCart, changeQty, cart, cartSubtotal, egp, num } from '../api.js'
import Icon from '../components/Icon.vue'
import Cover from '../components/Cover.vue'
import Stars from '../components/Stars.vue'
const shop = ref(null), err = ref('')
onMounted(async () => { try { shop.value = await api('/shops/' + useRoute().params.id) } catch (e) { err.value = e.message } })
const sections = computed(() => { const m = {}; (shop.value?.products || []).forEach(p => (m[p.section || 'المنيو'] ||= []).push(p)); return m })
const mine = computed(() => cart.shop?.id === shop.value?.id)
const qty = id => mine.value ? (cart.items.find(i => i.id === id)?.qty || 0) : 0
const items = computed(() => mine.value ? cart.items : [])
const count = computed(() => items.value.reduce((a, i) => a + i.qty, 0))
const go = k => document.getElementById('sec-' + k)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
</script>
<template>
  <p v-if="err" class="card p-4 text-coral">{{ err }}</p>
  <div v-if="shop">
    <div class="card overflow-hidden">
      <div class="h-44 sm:h-56"><Cover :src="shop.image_url" :seed="shop.id" :icon="shop.icon" :label="shop.name" /></div>
      <div class="p-5">
        <div class="flex flex-wrap items-center gap-3"><h1 class="text-2xl font-extrabold sm:text-3xl">{{ shop.name }}</h1><Stars :value="shop.rating" :count="shop.rating_count" :size="18" /></div>
        <p v-if="!shop.is_open" class="mt-2 rounded-xl bg-coral/10 p-3 font-bold text-coral">المحل مقفول دلوقتي. تقدر تتصفح المنيو بس مش هتقدر تطلب.</p>
        <p class="mt-1 text-mute">{{ shop.category_name }} · {{ shop.description }}</p>
        <div class="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
          <span class="flex items-center gap-1.5 rounded-full bg-bg px-3 py-1"><Icon name="pin" :size="15" /> {{ shop.address || 'في البلد' }}</span>
          <span class="flex items-center gap-1.5 rounded-full bg-bg px-3 py-1"><Icon name="bike" :size="15" /> توصيل {{ egp(shop.delivery_fee) }}</span>
          <span v-if="shop.min_order" class="flex items-center gap-1.5 rounded-full bg-bg px-3 py-1"><Icon name="clock" :size="15" /> أقل طلب {{ egp(shop.min_order) }}</span>
        </div>
      </div>
    </div>

    <div class="mt-5 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        <div class="noscroll sticky top-[65px] z-20 -mx-4 flex gap-2 overflow-x-auto bg-bg/95 px-4 py-2.5 backdrop-blur">
          <button v-for="(_, k) in sections" :key="k" class="chip" @click="go(k)">{{ k }}</button>
        </div>
        <section v-for="(list, k) in sections" :id="'sec-' + k" :key="k" class="scroll-mt-32 pt-3">
          <h2 class="mb-3 text-xl font-extrabold">{{ k }}</h2>
          <div class="grid gap-3 sm:grid-cols-2">
            <article v-for="p in list" :key="p.id" class="card flex gap-3 p-3">
              <div class="flex min-w-0 flex-1 flex-col">
                <h3 class="font-bold leading-snug">{{ p.name }}</h3>
                <p v-if="p.description" class="mt-0.5 line-clamp-2 text-sm text-mute">{{ p.description }}</p>
                <div class="mt-auto pt-2 font-extrabold text-brand">{{ egp(p.price) }}</div>
              </div>
              <div class="relative h-24 w-24 shrink-0">
                <div class="h-full w-full overflow-hidden rounded-xl"><Cover :src="p.image_url" :seed="p.id + shop.id" :icon="shop.icon" :label="p.name" square /></div>
                <button v-if="!qty(p.id) && shop.is_open" class="absolute -bottom-2 -start-2 grid h-9 w-9 place-items-center rounded-full bg-white text-brand shadow-lift transition hover:bg-brand hover:text-white" aria-label="أضف" @click="addToCart(shop, p)"><Icon name="plus" :size="20" /></button>
                <div v-else-if="qty(p.id)" class="absolute -bottom-2 -start-3 flex items-center rounded-full bg-brand text-white shadow-lift">
                  <button class="grid h-9 w-8 place-items-center" aria-label="زيادة" @click="changeQty(p.id, 1)"><Icon name="plus" :size="16" /></button>
                  <span class="w-5 text-center text-sm font-extrabold">{{ num(qty(p.id)) }}</span>
                  <button class="grid h-9 w-8 place-items-center" aria-label="نقص" @click="changeQty(p.id, -1)"><Icon name="minus" :size="16" /></button>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>

      <aside class="card sticky top-[90px] hidden p-4 lg:block">
        <h2 class="mb-3 text-lg font-extrabold">سلتك</h2>
        <p v-if="!count" class="py-6 text-center text-sm text-mute">ضيف حاجة من المنيو وهتظهر هنا.</p>
        <template v-else>
          <div v-for="i in items" :key="i.id" class="flex items-start justify-between gap-2 border-b border-gray-100 py-2.5 text-sm">
            <span class="font-semibold">{{ num(i.qty) }} × {{ i.name }}</span><span class="shrink-0 font-bold">{{ egp(i.qty * i.price) }}</span>
          </div>
          <div class="flex justify-between pt-3 font-extrabold"><span>المجموع</span><span>{{ egp(cartSubtotal) }}</span></div>
          <RouterLink to="/cart" class="btn mt-4 w-full">إتمام الطلب</RouterLink>
        </template>
      </aside>
    </div>

    <section v-if="shop.reviews?.length" class="mt-10">
      <h2 class="mb-3 text-xl font-extrabold">آراء الزباين</h2>
      <div class="grid gap-3 sm:grid-cols-2">
        <article v-for="(r, i) in shop.reviews" :key="i" class="card p-4">
          <div class="flex items-center justify-between"><b>{{ r.name }}</b><span class="text-sm tracking-widest text-[#FFB400]">{{ '★'.repeat(r.rating) }}<span class="text-gray-300">{{ '★'.repeat(5 - r.rating) }}</span></span></div>
          <p v-if="r.comment" class="mt-1 text-sm text-mute">{{ r.comment }}</p>
        </article>
      </div>
    </section>

    <RouterLink v-if="count" to="/cart" class="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-md items-center justify-between rounded-2xl bg-brand px-5 py-3.5 font-bold text-white shadow-lift lg:hidden">
      <span class="flex items-center gap-2"><span class="grid h-6 min-w-6 place-items-center rounded-full bg-sun px-1 text-xs font-extrabold text-ink">{{ num(count) }}</span> عرض السلة</span>
      <span>{{ egp(cartSubtotal) }}</span>
    </RouterLink>
  </div>
</template>
