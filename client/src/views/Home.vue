<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { api, egp, num } from '../api.js'
import Icon from '../components/Icon.vue'
import Cover from '../components/Cover.vue'
import { art } from '../art.js'
const cats = ref([]), shops = ref([]), cat = ref(null), q = ref(''), sort = ref(''), loaded = ref(false)
const load = async () => { shops.value = await api(`/shops?${cat.value ? 'category=' + cat.value + '&' : ''}sort=${sort.value}&q=${encodeURIComponent(q.value)}`); loaded.value = true }
onMounted(async () => { cats.value = await api('/categories'); load() })
let t; watch(q, () => { clearTimeout(t); t = setTimeout(load, 300) })
watch([cat, sort], load)
const byIcon = i => cats.value.find(c => c.icon === i)?.id
const banners = computed(() => [
  { t: 'اطلب وانت مرتاح', s: 'التوصيل لحد باب بيتك والدفع كاش عند الاستلام', a: '1f6f5', b: 'from-[#0E7C86] to-[#2BB3BB]', e: ['1f354', '1f35f', '1f964'], go: null },
  { t: 'سوبر ماركت البلد', s: 'كل احتياجات البيت من بقالة وألبان وخضار', a: '1f6d2', b: 'from-[#F2553F] to-[#FF9A6B]', e: ['1f95b', '1f35e', '1f9c0'], go: byIcon('🛒') },
  { t: 'صيدليات قريبة منك', s: 'أدوية ومستلزمات تتوصلك بسرعة', a: '1f48a', b: 'from-[#5B4BC4] to-[#9A8CF0]', e: ['1fa79', '1f9f4', '1f321'], go: byIcon('💊') },
  { t: 'خضار وفاكهة طازجة', s: 'من السوق على باب بيتك كل يوم', a: '1f96c', b: 'from-[#2E8B57] to-[#7FD3A0]', e: ['1f345', '1f955', '1f34a'], go: byIcon('🥬') }
])
const tag = s => s.rating_count === 0 ? 'جديد' : s.rating >= 4.5 ? 'الأعلى تقييما' : null
const fast = computed(() => [...shops.value].filter(s => s.is_open).sort((a, b) => a.prep_min - b.prep_min).slice(0, 4))
const showHome = computed(() => !cat.value && !q.value && !sort.value)
</script>
<template>
  <section class="rounded-3xl bg-gradient-to-l from-brand to-[#16A0A8] p-4 sm:p-6">
    <label class="relative block">
      <input v-model="q" class="w-full rounded-2xl border-0 bg-white px-5 py-3.5 pe-14 text-ink shadow-lift placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-sun/60" placeholder="ابحث عن محل أو منتج..." />
      <span class="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-brand"><Icon name="search" /></span>
    </label>
  </section>

  <section v-if="showHome" class="noscroll -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
    <button v-for="(b, i) in banners" :key="i" class="fadeup group relative h-36 w-[85%] shrink-0 snap-center overflow-hidden rounded-3xl bg-gradient-to-l p-5 text-start text-white sm:h-44 sm:w-[46%] lg:w-[32%]" :class="b.b" :style="{ animationDelay: i * 70 + 'ms' }" @click="b.go && (cat = b.go)">
      <span class="absolute inset-0 opacity-15" style="background-image:radial-gradient(#fff 1.4px,transparent 1.4px);background-size:14px 14px"></span>
      <div class="relative max-w-[60%]"><h3 class="text-xl font-extrabold leading-snug sm:text-2xl">{{ b.t }}</h3><p class="mt-1 text-sm text-white/90">{{ b.s }}</p></div>
      <img :src="art(b.a)" alt="" class="absolute -bottom-3 end-3 h-28 drop-shadow-[0_8px_10px_rgba(0,0,0,.25)] transition duration-300 group-hover:scale-110 group-hover:-rotate-6 sm:h-36" />
      <img v-for="(e, k) in b.e.slice(0, 2)" :key="k" :src="art(e)" alt="" class="absolute top-3 h-8 opacity-90 drop-shadow" :style="{ insetInlineEnd: (14 + k * 15) + '%', transform: `rotate(${k ? 14 : -12}deg)` }" />
    </button>
  </section>

  <section class="noscroll -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 pb-1">
    <button class="group flex w-[74px] shrink-0 flex-col items-center gap-1.5" @click="cat = null">
      <span class="grid h-16 w-16 place-items-center rounded-2xl text-brand shadow-card transition group-active:scale-95" :class="!cat ? 'bg-brand text-white' : 'bg-white'"><Icon name="store" :size="28" /></span>
      <span class="text-xs font-bold" :class="!cat && 'text-brand'">الكل</span>
    </button>
    <button v-for="c in cats" :key="c.id" class="group flex w-[74px] shrink-0 flex-col items-center gap-1.5" @click="cat = c.id">
      <span class="grid h-16 w-16 place-items-center rounded-2xl shadow-card transition group-hover:-translate-y-0.5 group-active:scale-95" :class="cat === c.id ? 'bg-sun ring-2 ring-ink/80' : 'bg-white'"><img :src="art({ '🍔': '1f354', '🛒': '1f6d2', '💊': '1f48a', '🥬': '1f96c' }[c.icon] || '1f381')" alt="" class="h-9 w-9" /></span>
      <span class="text-xs font-bold" :class="cat === c.id && 'text-brand'">{{ c.name }}</span>
    </button>
  </section>

  <section v-if="showHome && fast.length > 1" class="mt-6">
    <h2 class="mb-3 flex items-center gap-2 text-xl font-extrabold"><img :src="art('1f525')" class="h-6" alt="" /> أسرع توصيل</h2>
    <div class="noscroll -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
      <RouterLink v-for="s in fast" :key="s.id" :to="'/shop/' + s.id" class="card group flex w-60 shrink-0 items-center gap-3 p-2.5 transition active:scale-[.98]">
        <div class="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><Cover :src="s.image_url" :seed="s.id" :icon="s.icon" :label="s.name" square /></div>
        <div class="min-w-0"><div class="truncate font-extrabold">{{ s.name }}</div><div class="mt-0.5 flex items-center gap-1 text-xs font-semibold text-mute"><img :src="art('23f1')" class="h-3.5" alt="" /> {{ num(s.prep_min) }} دقيقة · توصيل {{ egp(s.delivery_fee) }}</div></div>
      </RouterLink>
    </div>
  </section>

  <div class="mb-3 mt-6 flex flex-wrap items-center justify-between gap-2">
    <h2 class="text-xl font-extrabold">{{ q ? 'نتائج البحث' : 'كل المحلات' }}</h2>
    <div class="flex gap-2 text-sm">
      <button class="chip !py-1" :class="!sort && 'chip-on'" @click="sort = ''">الكل</button>
      <button class="chip !py-1" :class="sort === 'rating' && 'chip-on'" @click="sort = 'rating'">الأعلى تقييما</button>
      <button class="chip !py-1" :class="sort === 'fee' && 'chip-on'" @click="sort = 'fee'">أقل توصيل</button>
    </div>
  </div>

  <div v-if="!loaded" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    <div v-for="n in 6" :key="n" class="card overflow-hidden"><div class="skel h-40"></div><div class="space-y-3 p-4"><div class="skel h-5 w-2/3 rounded"></div><div class="skel h-4 w-1/2 rounded"></div><div class="skel h-4 w-full rounded"></div></div></div>
  </div>
  <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    <RouterLink v-for="(s, i) in shops" :key="s.id" :to="'/shop/' + s.id" class="card fadeup group block overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lift active:scale-[.985]" :style="{ animationDelay: i * 50 + 'ms' }">
      <div class="relative h-40">
        <Cover :src="s.image_url" :seed="s.id" :icon="s.icon" :label="s.name" />
        <span v-if="tag(s)" class="absolute start-3 top-3 rounded-full bg-sun px-2.5 py-1 text-xs font-extrabold text-ink shadow-card">{{ tag(s) }}</span>
        <span v-if="!s.is_open" class="absolute inset-0 grid place-items-center bg-ink/60 text-lg font-extrabold text-white backdrop-blur-[1px]">مقفول دلوقتي</span>
        <span class="absolute bottom-3 end-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold shadow-card"><img :src="art('23f1')" class="h-3.5" alt="" /> {{ num(s.prep_min) }} د</span>
      </div>
      <div class="p-4">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-lg font-extrabold leading-tight group-hover:text-brand">{{ s.name }}</h3>
          <span v-if="s.rating_count" class="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-sm font-extrabold text-emerald-700"><img :src="art('2b50')" class="h-3.5" alt="" />{{ num(s.rating) }}<span class="text-xs font-semibold text-emerald-700/70">({{ num(s.rating_count) }})</span></span>
          <span v-else class="shrink-0 rounded-lg bg-bg px-2 py-0.5 text-xs font-bold text-mute">بدون تقييم</span>
        </div>
        <p class="mt-0.5 line-clamp-1 text-sm text-mute">{{ s.category_name }} · {{ s.description }}</p>
        <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-xs font-bold">
          <span class="flex items-center gap-1 rounded-full px-2.5 py-1" :class="s.delivery_fee ? 'bg-bg text-ink' : 'bg-emerald-50 text-emerald-700'"><img :src="art('1f6f5')" class="h-3.5" alt="" /> {{ s.delivery_fee ? 'توصيل ' + egp(s.delivery_fee) : 'توصيل مجاني' }}</span>
          <span v-if="s.min_order" class="rounded-full bg-bg px-2.5 py-1">أقل طلب {{ egp(s.min_order) }}</span>
          <span class="flex items-center gap-1 text-mute"><Icon name="pin" :size="13" /> {{ s.address || 'في البلد' }}</span>
        </div>
      </div>
    </RouterLink>
  </div>
  <div v-if="loaded && !shops.length" class="card mt-4 p-10 text-center"><img :src="art('1f9ff')" class="mx-auto h-14" alt="" /><p class="mt-3 font-bold">مفيش محلات مطابقة</p><p class="text-sm text-mute">جرب كلمة تانية أو قسم تاني.</p></div>
</template>
