<script setup>
import { ref, onMounted, watch } from 'vue'
import { api, egp } from '../api.js'
import Icon from '../components/Icon.vue'
import Cover from '../components/Cover.vue'
const cats = ref([]), shops = ref([]), cat = ref(null), q = ref(''), loaded = ref(false)
const load = async () => { shops.value = await api(`/shops?${cat.value ? 'category=' + cat.value + '&' : ''}q=${encodeURIComponent(q.value)}`); loaded.value = true }
onMounted(async () => { cats.value = await api('/categories'); load() })
let t; watch(q, () => { clearTimeout(t); t = setTimeout(load, 300) })
watch(cat, load)
</script>
<template>
  <section class="relative overflow-hidden rounded-3xl bg-gradient-to-l from-brand to-[#16A0A8] px-6 py-8 text-white sm:px-10 sm:py-12">
    <span class="absolute -start-10 -top-16 h-56 w-56 rounded-full bg-white/10"></span>
    <span class="absolute -bottom-20 start-1/3 h-64 w-64 rounded-full bg-sun/25"></span>
    <div class="relative max-w-xl">
      <h1 class="text-3xl font-extrabold leading-tight sm:text-4xl">جعان؟ محتاج حاجة للبيت؟<br />اطلب من محلات بلدك.</h1>
      <p class="mt-2 text-white/85">مطاعم وسوبر ماركت وصيدليات وخضار. التوصيل لحد الباب والدفع كاش.</p>
      <label class="relative mt-5 block">
        <input v-model="q" class="w-full rounded-2xl border-0 bg-white px-5 py-4 pe-14 text-ink shadow-lift placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-sun/60" placeholder="ابحث عن محل أو منتج..." />
        <span class="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-brand"><Icon name="search" /></span>
      </label>
    </div>
  </section>

  <section class="noscroll -mx-4 mt-6 flex gap-2.5 overflow-x-auto px-4 pb-1">
    <button class="chip" :class="!cat && 'chip-on'" @click="cat = null"><Icon name="store" :size="18" /> الكل</button>
    <button v-for="c in cats" :key="c.id" class="chip" :class="cat === c.id && 'chip-on'" @click="cat = c.id"><Icon :name="c.icon" :size="18" /> {{ c.name }}</button>
  </section>

  <div class="mb-3 mt-7 flex items-baseline justify-between">
    <h2 class="text-xl font-extrabold">المحلات المتاحة</h2>
    <span v-if="loaded" class="text-sm font-semibold text-mute">{{ shops.length.toLocaleString('ar-EG') }} محل</span>
  </div>
  <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    <RouterLink v-for="s in shops" :key="s.id" :to="'/shop/' + s.id" class="card group block overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
      <div class="relative h-40">
        <Cover :src="s.image_url" :seed="s.id" :icon="s.icon" :label="s.name" />
        <span class="absolute bottom-3 start-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold shadow-card"><Icon name="bike" :size="14" /> توصيل {{ egp(s.delivery_fee) }}</span>
      </div>
      <div class="p-4">
        <h3 class="text-lg font-extrabold group-hover:text-brand">{{ s.name }}</h3>
        <p class="mt-0.5 line-clamp-1 text-sm text-mute">{{ s.category_name }} · {{ s.description }}</p>
        <div class="mt-3 flex items-center gap-4 text-xs font-semibold text-mute">
          <span class="flex items-center gap-1"><Icon name="pin" :size="14" /> {{ s.address || 'في البلد' }}</span>
          <span v-if="s.min_order" class="flex items-center gap-1"><Icon name="clock" :size="14" /> أقل طلب {{ egp(s.min_order) }}</span>
        </div>
      </div>
    </RouterLink>
  </div>
  <p v-if="loaded && !shops.length" class="card mt-4 p-10 text-center text-mute">مفيش محلات مطابقة. جرب كلمة تانية أو قسم تاني.</p>
</template>
