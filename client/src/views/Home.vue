<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import { api, egp, num } from '../api.js'
import Icon from '../components/Icon.vue'
import Cover from '../components/Cover.vue'
const cats = ref([]), shops = ref([]), cat = ref(null), q = ref(''), sort = ref(''), loaded = ref(false)
const load = async () => { shops.value = await api(`/shops?${cat.value ? 'category=' + cat.value + '&' : ''}sort=${sort.value}&q=${encodeURIComponent(q.value)}`); loaded.value = true }
onMounted(async () => { cats.value = await api('/categories'); load() })
let t; watch(q, () => { clearTimeout(t); t = setTimeout(load, 300) })
watch([cat, sort], load)
const tag = s => s.rating_count === 0 ? 'جديد' : s.rating >= 4.5 ? 'الأعلى تقييما' : null
const fast = computed(() => [...shops.value].filter(s => s.is_open).sort((a, b) => a.prep_min - b.prep_min).slice(0, 4))
const showHome = computed(() => !cat.value && !q.value && !sort.value)
const perks = [{ icon: 'cash', t: 'الدفع كاش', s: 'عند الاستلام' }, { icon: 'bike', t: 'توصيل سريع', s: 'لحد باب البيت' }, { icon: 'store', t: 'محلات بلدك', s: 'كلها في مكان واحد' }]
</script>
<template>
  <section class="fadeup relative overflow-hidden rounded-[28px] shadow-card">
    <img src="/photos/hero-market.jpg" alt="" class="absolute inset-0 h-full w-full object-cover" />
    <span class="absolute inset-0 bg-gradient-to-l from-[#11191F]/85 via-[#11191F]/55 to-[#11191F]/20"></span>
    <div class="relative px-5 py-9 sm:px-9 sm:py-14">
      <h1 class="max-w-md text-[26px] font-extrabold leading-[1.35] text-white sm:text-4xl sm:leading-[1.3]">كل محلات بلدك،<br />لحد باب بيتك</h1>
      <p class="mt-2 max-w-sm text-sm font-semibold text-white/85 sm:text-base">اطلب من المطعم والسوبر ماركت والصيدلية، والدفع كاش عند الاستلام.</p>
      <label class="relative mt-6 block max-w-lg">
        <input v-model="q" class="w-full rounded-2xl border-0 bg-white py-3.5 pe-14 ps-5 font-semibold text-ink shadow-lift placeholder:font-normal placeholder:text-gray-400 focus:outline-none focus:ring-4 focus:ring-sun/60" placeholder="ابحث عن محل أو منتج..." />
        <span class="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-brand"><Icon name="search" /></span>
      </label>
    </div>
  </section>

  <section v-if="showHome" class="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
    <div v-for="(p, i) in perks" :key="p.t" class="card fadeup flex flex-col items-center gap-1.5 px-2 py-3.5 text-center sm:flex-row sm:gap-3 sm:px-4 sm:text-start" :style="{ animationDelay: i * 60 + 'ms' }">
      <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand sm:h-10 sm:w-10"><Icon :name="p.icon" :size="19" /></span>
      <div class="min-w-0 leading-tight"><div class="text-xs font-extrabold sm:text-sm">{{ p.t }}</div><div class="mt-0.5 text-[11px] text-mute sm:text-xs">{{ p.s }}</div></div>
    </div>
  </section>

  <section class="noscroll -mx-4 mt-5 flex gap-2.5 overflow-x-auto px-4 pb-1">
    <button class="group flex w-[72px] shrink-0 flex-col items-center gap-1.5" @click="cat = null">
      <span class="grid h-14 w-14 place-items-center rounded-2xl transition group-active:scale-95" :class="!cat ? 'bg-brand text-white shadow-card' : 'bg-white text-brand shadow-card'"><Icon name="store" :size="25" /></span>
      <span class="text-xs font-bold" :class="!cat ? 'text-brand' : 'text-ink/70'">الكل</span>
    </button>
    <button v-for="c in cats" :key="c.id" class="group flex w-[72px] shrink-0 flex-col items-center gap-1.5" @click="cat = c.id">
      <span class="grid h-14 w-14 place-items-center rounded-2xl transition group-hover:-translate-y-0.5 group-active:scale-95" :class="cat === c.id ? 'bg-brand text-white shadow-card' : 'bg-white text-ink/70 shadow-card'"><Icon :name="c.icon" :size="25" /></span>
      <span class="text-xs font-bold" :class="cat === c.id ? 'text-brand' : 'text-ink/70'">{{ c.name }}</span>
    </button>
  </section>

  <section v-if="showHome && fast.length > 1" class="mt-7">
    <h2 class="mb-3 flex items-center gap-2 text-lg font-extrabold"><span class="grid h-8 w-8 place-items-center rounded-xl bg-sun/40 text-[#8a6100]"><Icon name="bolt" :size="17" /></span> أسرع توصيل</h2>
    <div class="noscroll -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
      <RouterLink v-for="s in fast" :key="s.id" :to="'/shop/' + s.id" class="card group flex w-64 shrink-0 items-center gap-3 p-3 transition hover:shadow-lift active:scale-[.98]">
        <div class="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><Cover :src="s.image_url" :seed="s.id" :icon="s.icon" :label="s.name" square /></div>
        <div class="min-w-0">
          <div class="truncate font-extrabold group-hover:text-brand">{{ s.name }}</div>
          <div class="mt-1 flex items-center gap-1.5 text-xs font-semibold text-mute"><Icon name="clock" :size="13" /> {{ num(s.prep_min) }} دقيقة</div>
          <div class="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-mute"><Icon name="bike" :size="13" /> {{ s.delivery_fee ? egp(s.delivery_fee) : 'توصيل مجاني' }}</div>
        </div>
      </RouterLink>
    </div>
  </section>

  <div class="mb-3 mt-7 flex flex-wrap items-center justify-between gap-2">
    <h2 class="text-lg font-extrabold">{{ q ? 'نتائج البحث' : 'كل المحلات' }}</h2>
    <div class="flex gap-2 text-sm">
      <button class="chip !py-1.5" :class="!sort && 'chip-on'" @click="sort = ''">الكل</button>
      <button class="chip !py-1.5" :class="sort === 'rating' && 'chip-on'" @click="sort = 'rating'">الأعلى تقييما</button>
      <button class="chip !py-1.5" :class="sort === 'fee' && 'chip-on'" @click="sort = 'fee'">أقل توصيل</button>
    </div>
  </div>

  <div v-if="!loaded" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <div v-for="n in 6" :key="n" class="card overflow-hidden"><div class="skel h-44"></div><div class="space-y-3 p-4"><div class="skel h-5 w-2/3 rounded"></div><div class="skel h-4 w-1/2 rounded"></div><div class="skel h-4 w-full rounded"></div></div></div>
  </div>
  <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <RouterLink v-for="(s, i) in shops" :key="s.id" :to="'/shop/' + s.id" class="card fadeup group block overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lift active:scale-[.985]" :style="{ animationDelay: Math.min(i, 8) * 50 + 'ms' }">
      <div class="relative h-44">
        <Cover :src="s.image_url" :seed="s.id" :icon="s.icon" :label="s.name" />
        <span class="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/25 to-transparent"></span>
        <span v-if="tag(s)" class="absolute start-3 top-3 rounded-full bg-sun px-2.5 py-1 text-[11px] font-extrabold text-ink shadow-card">{{ tag(s) }}</span>
        <span v-if="!s.is_open" class="absolute inset-0 grid place-items-center bg-ink/55 text-lg font-extrabold text-white backdrop-blur-[1px]">مقفول دلوقتي</span>
        <span class="absolute bottom-3 end-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-ink shadow-card"><Icon name="clock" :size="13" class="text-brand" /> {{ num(s.prep_min) }} دقيقة</span>
      </div>
      <div class="p-4">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-[17px] font-extrabold leading-snug transition group-hover:text-brand">{{ s.name }}</h3>
          <span v-if="s.rating_count" class="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[13px] font-extrabold text-emerald-700"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4-5.7-5 7.5-.7z" /></svg>{{ num(s.rating) }}<span class="text-[11px] font-semibold text-emerald-700/60">({{ num(s.rating_count) }})</span></span>
          <span v-else class="shrink-0 rounded-lg bg-bg px-2 py-1 text-[11px] font-bold text-mute">بدون تقييم</span>
        </div>
        <p class="mt-1 line-clamp-1 text-[13px] text-mute">{{ s.category_name }} · {{ s.description }}</p>
        <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 text-[11px] font-bold">
          <span class="flex items-center gap-1.5 rounded-full px-2.5 py-1" :class="s.delivery_fee ? 'bg-bg text-ink/80' : 'bg-emerald-50 text-emerald-700'"><Icon name="bike" :size="13" /> {{ s.delivery_fee ? 'توصيل ' + egp(s.delivery_fee) : 'توصيل مجاني' }}</span>
          <span v-if="s.min_order" class="rounded-full bg-bg px-2.5 py-1 text-ink/80">أقل طلب {{ egp(s.min_order) }}</span>
          <span class="flex items-center gap-1 font-semibold text-mute"><Icon name="pin" :size="13" /> {{ s.address || 'في البلد' }}</span>
        </div>
      </div>
    </RouterLink>
  </div>
  <div v-if="loaded && !shops.length" class="card mt-4 p-12 text-center">
    <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-soft text-brand"><Icon name="search" :size="28" /></span>
    <p class="mt-4 font-extrabold">مفيش محلات مطابقة</p>
    <p class="mt-1 text-sm text-mute">جرب كلمة تانية أو قسم تاني.</p>
  </div>
</template>
