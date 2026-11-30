<script setup>
import { ref, onMounted, watch } from 'vue'
import { api, egp } from '../api.js'
import Icon from '../components/Icon.vue'
import Awning from '../components/Awning.vue'
const cats = ref([]), shops = ref([]), cat = ref(null), q = ref(''), loaded = ref(false)
const load = async () => { shops.value = await api(`/shops?${cat.value ? 'category=' + cat.value + '&' : ''}q=${encodeURIComponent(q.value)}`); loaded.value = true }
onMounted(async () => { cats.value = await api('/categories'); load() })
let t; watch(q, () => { clearTimeout(t); t = setTimeout(load, 300) })
watch(cat, load)
</script>
<template>
  <section class="grid items-end gap-6 border-b-2 border-ink pb-8 md:grid-cols-[1.3fr_1fr]">
    <div>
      <p class="mb-2 inline-block bg-ink px-2 py-0.5 text-sm font-bold text-saffron">توصيل من محلات البلد</p>
      <h1 class="font-display text-4xl font-bold leading-[1.25] sm:text-5xl">اللي محتاجه من السوق،<br /><span class="text-brick">يوصلك</span> لحد باب البيت.</h1>
      <p class="mt-3 max-w-lg text-lg text-ink/70">مطاعم وسوبر ماركت وصيدليات وخضار، كلها من ناس تعرفهم في بلدك. اطلب والدفع كاش وقت الاستلام.</p>
    </div>
    <label class="relative block">
      <span class="label">دوّر على محل أو منتج</span>
      <input v-model="q" class="field !py-3.5 !pe-12 text-lg" placeholder="مثلا: فطير، سكر، بنادول" />
      <Icon name="search" class="pointer-events-none absolute bottom-3.5 end-3 text-ink/50" />
    </label>
  </section>

  <section class="mt-8">
    <h2 class="mb-3 font-display text-2xl font-bold">الأقسام</h2>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
      <button class="flex items-center gap-3 border-2 border-ink px-4 py-3 text-start font-bold transition" :class="!cat ? 'bg-ink text-paper shadow-none' : 'bg-[#FBF6EC] shadow-stallsm hover:-translate-y-0.5'" @click="cat = null">
        <Icon name="store" /> الكل
      </button>
      <button v-for="c in cats" :key="c.id" class="flex items-center gap-3 border-2 border-ink px-4 py-3 text-start font-bold transition" :class="cat === c.id ? 'bg-ink text-paper' : 'bg-[#FBF6EC] shadow-stallsm hover:-translate-y-0.5'" @click="cat = c.id">
        <Icon :name="c.icon" /> {{ c.name }}
      </button>
    </div>
  </section>

  <section class="mt-10">
    <h2 class="mb-4 font-display text-2xl font-bold">المحلات المفتوحة</h2>
    <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink v-for="s in shops" :key="s.id" :to="'/shop/' + s.id" class="group block border-2 border-ink bg-[#FBF6EC] shadow-stall transition hover:-translate-y-1">
        <Awning :seed="s.id" />
        <div class="p-4 pt-5">
          <div class="flex items-start justify-between gap-2">
            <h3 class="font-display text-xl font-bold leading-tight group-hover:text-brick">{{ s.name }}</h3>
            <span class="tag shrink-0">{{ s.category_name }}</span>
          </div>
          <p class="mt-1 min-h-[2.5rem] text-sm text-ink/70">{{ s.description }}</p>
          <div class="mt-3 flex items-center justify-between border-t border-dashed border-ink/30 pt-3 text-sm">
            <span class="flex items-center gap-1 text-ink/70"><Icon name="pin" :size="16" /> {{ s.address || 'في البلد' }}</span>
            <span class="flex items-center gap-1 font-bold"><Icon name="bike" :size="16" /> {{ egp(s.delivery_fee) }}</span>
          </div>
        </div>
      </RouterLink>
    </div>
    <p v-if="loaded && !shops.length" class="border-2 border-dashed border-ink/40 p-8 text-center text-ink/60">مفيش محلات مطابقة للبحث ده. جرب كلمة تانية.</p>
  </section>
</template>
