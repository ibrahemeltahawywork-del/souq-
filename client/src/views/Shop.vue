<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import {api, addToCart, changeQty, cart, cartSubtotal, egp, num, config } from '../api.js'
import Icon from '../components/Icon.vue'
import Cover from '../components/Cover.vue'
import { useRouter } from 'vue-router'
const shop = ref(null), err = ref(''), term = ref(''), router = useRouter(), pulse = ref(0)
const add = p => { addToCart(shop.value, p); pulse.value = p.id; setTimeout(() => pulse.value = 0, 300) }
onMounted(async () => { try { shop.value = await api('/shops/' + useRoute().params.id) } catch (e) { err.value = e.message } })
const sections = computed(() => { const m = {}; (shop.value?.products || []).filter(p => !term.value || (p.name + ' ' + (p.description || '')).includes(term.value)).forEach(p => (m[p.section || 'المنيو'] ||= []).push(p)); return m })
const mine = computed(() => cart.shop?.id === shop.value?.id)
const qty = id => mine.value ? (cart.items.find(i => i.id === id)?.qty || 0) : 0
const items = computed(() => mine.value ? cart.items : [])
const count = computed(() => items.value.reduce((a, i) => a + i.qty, 0))
const go = k => document.getElementById('sec-' + k)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
</script>
<template>
  <p v-if="err" class="card p-4 text-coral">{{ err }}</p>
  <div v-else-if="!shop"><div class="card overflow-hidden"><div class="skel h-52"></div><div class="space-y-3 p-5"><div class="skel h-7 w-1/2 rounded"></div><div class="skel h-4 w-2/3 rounded"></div><div class="skel h-16 rounded-2xl"></div></div></div><div class="mt-5 grid gap-3 sm:grid-cols-2"><div v-for="n in 4" :key="n" class="card flex gap-3 p-3"><div class="flex-1 space-y-2"><div class="skel h-5 w-2/3 rounded"></div><div class="skel h-4 w-1/3 rounded"></div></div><div class="skel h-28 w-28 rounded-xl"></div></div></div></div>
  <div v-if="shop">
    <div class="card overflow-hidden">
      <div class="relative h-48 sm:h-64">
        <Cover :src="shop.image_url" :seed="shop.id" :icon="shop.icon" :label="shop.name" />
        <span class="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></span>
        <button class="absolute start-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow-card transition active:scale-90" aria-label="رجوع" @click="router.back()"><Icon name="chevron" :size="20" class="rotate-180" /></button>
        <span v-if="!shop.is_open" class="absolute end-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-sm font-bold text-white">مقفول دلوقتي</span>
      </div>
      <div class="p-5 sm:p-6">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="text-2xl font-extrabold sm:text-3xl">{{ shop.name }}</h1>
          <span v-if="shop.rating_count" class="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 font-extrabold text-emerald-700"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4-5.7-5 7.5-.7z" /></svg>{{ num(shop.rating) }}<span class="text-sm font-semibold text-emerald-700/60">({{ num(shop.rating_count) }} تقييم)</span></span>
          <span v-else class="rounded-lg bg-sun/30 px-2.5 py-1 text-sm font-bold text-[#8a6100]">محل جديد</span>
        </div>
        <p v-if="!shop.is_open" class="mt-3 flex items-center gap-2 rounded-xl bg-coral/10 p-3 font-bold text-coral"><Icon name="clock" :size="18" /> المحل مقفول دلوقتي. تقدر تتصفح المنيو بس مش هتقدر تطلب.</p>
        <p class="mt-1.5 text-mute">{{ shop.category_name }} · {{ shop.description }}</p>
        <div class="mt-4 grid grid-cols-3 divide-x divide-x-reverse divide-gray-100 rounded-2xl border border-gray-100 bg-bg/50 text-center">
          <div class="p-3"><Icon name="clock" :size="20" class="mx-auto text-brand" /><div class="mt-1 text-sm font-extrabold">{{ num(shop.prep_min) }} دقيقة</div><div class="text-[11px] text-mute">وقت التجهيز</div></div>
          <div class="p-3"><Icon name="bike" :size="20" class="mx-auto text-brand" /><div class="mt-1 text-sm font-extrabold">{{ shop.delivery_fee ? egp(shop.delivery_fee) : 'مجاني' }}</div><div class="text-[11px] text-mute">التوصيل</div></div>
          <div class="p-3"><Icon name="basket" :size="20" class="mx-auto text-brand" /><div class="mt-1 text-sm font-extrabold">{{ shop.min_order ? egp(shop.min_order) : 'بدون' }}</div><div class="text-[11px] text-mute">أقل طلب</div></div>
        </div>
        <p class="mt-3 flex items-center gap-1.5 text-sm font-semibold text-mute"><Icon name="pin" :size="15" /> {{ shop.address || 'في البلد' }}</p>
      </div>
    </div>

    <div class="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <div class="min-w-0">
        <label class="relative mb-2 block"><input v-model="term" class="field !rounded-2xl !py-2.5 pe-11" placeholder="ابحث في المنيو..." /><span class="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-mute"><Icon name="search" :size="18" /></span></label>
        <div class="noscroll sticky z-20 flex gap-2 overflow-x-auto bg-bg py-2.5 shadow-[0_1px_0_rgba(26,34,46,.07)]" :class="config.demo ? 'top-[89px]' : 'top-[65px]'">
          <button v-for="(_, k) in sections" :key="k" class="chip" @click="go(k)">{{ k }}</button>
        </div>
        <section v-for="(list, k) in sections" :id="'sec-' + k" :key="k" class="scroll-mt-32 pt-3">
          <h2 class="mb-3 text-lg font-extrabold">{{ k }}</h2>
          <div class="grid gap-3 sm:grid-cols-2">
            <article v-for="p in list" :key="p.id" class="card fadeup flex gap-3 p-3 transition hover:shadow-lift">
              <div class="flex min-w-0 flex-1 flex-col">
                <h3 class="font-bold leading-snug">{{ p.name }}</h3>
                <p v-if="p.description" class="mt-0.5 line-clamp-2 text-[13px] text-mute">{{ p.description }}</p>
                <div class="mt-auto pt-2 font-extrabold text-brand">{{ egp(p.price) }}</div>
              </div>
              <div class="relative h-28 w-28 shrink-0">
                <div class="h-full w-full overflow-hidden rounded-xl"><Cover :src="p.image_url" :seed="p.id + shop.id" :icon="shop.icon" :label="p.name" square /></div>
                <button v-if="!qty(p.id) && shop.is_open" class="absolute -bottom-2 -start-2 grid h-9 w-9 place-items-center rounded-full bg-brand text-white shadow-lift transition hover:bg-brand-dark active:scale-90" :class="pulse === p.id && 'pop'" aria-label="أضف" @click="add(p)"><Icon name="plus" :size="18" /></button>
                <div v-else-if="qty(p.id)" :class="pulse === p.id && 'pop'" class="absolute -bottom-2 -start-3 flex items-center rounded-full bg-brand text-white shadow-lift">
                  <button class="grid h-9 w-8 place-items-center" aria-label="زيادة" @click="changeQty(p.id, 1); pulse = p.id; setTimeout(() => pulse = 0, 300)"><Icon name="plus" :size="16" /></button>
                  <span class="w-5 text-center text-sm font-extrabold">{{ num(qty(p.id)) }}</span>
                  <button class="grid h-9 w-8 place-items-center" aria-label="نقص" @click="changeQty(p.id, -1)"><Icon name="minus" :size="16" /></button>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>

      <aside class="card sticky top-[90px] hidden p-5 lg:block">
        <h2 class="mb-3 flex items-center gap-2 text-lg font-extrabold"><Icon name="bag" :size="19" class="text-brand" /> سلتك</h2>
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
      <h2 class="mb-3 text-lg font-extrabold">آراء الزباين</h2>
      <div class="grid gap-3 sm:grid-cols-2">
        <article v-for="(r, i) in shop.reviews" :key="i" class="card p-4">
          <div class="flex items-center justify-between"><b>{{ r.name }}</b><span class="text-sm tracking-widest text-[#FFB400]">{{ '★'.repeat(r.rating) }}<span class="text-gray-300">{{ '★'.repeat(5 - r.rating) }}</span></span></div>
          <p v-if="r.comment" class="mt-1 text-sm text-mute">{{ r.comment }}</p>
        </article>
      </div>
    </section>

    <RouterLink v-if="count" to="/cart" class="fixed inset-x-4 bottom-20 z-30 mx-auto flex max-w-md items-center justify-between rounded-2xl bg-ink px-5 py-3.5 font-bold text-white shadow-lift transition hover:bg-black lg:hidden">
      <span class="flex items-center gap-2"><span class="grid h-6 min-w-6 place-items-center rounded-full bg-sun px-1 text-xs font-extrabold text-ink">{{ num(count) }}</span> عرض السلة</span>
      <span>{{ egp(cartSubtotal) }}</span>
    </RouterLink>
  </div>
</template>
