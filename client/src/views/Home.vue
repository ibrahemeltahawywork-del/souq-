<script setup>
import { ref, onMounted, watch } from 'vue'
import { api } from '../api.js'
const cats = ref([]), shops = ref([]), cat = ref(null), q = ref('')
const load = async () => { shops.value = await api(`/shops?${cat.value ? 'category=' + cat.value + '&' : ''}q=${encodeURIComponent(q.value)}`) }
onMounted(async () => { cats.value = await api('/categories'); load() })
let t; watch(q, () => { clearTimeout(t); t = setTimeout(load, 300) })
watch(cat, load)
</script>
<template>
  <input v-model="q" class="input mb-4" placeholder="ابحث عن مطعم، سوبر ماركت، أو منتج..." />
  <div class="mb-4 flex flex-wrap gap-2">
    <button class="btn-sm" :class="!cat && '!bg-emerald-600 text-white'" @click="cat = null">الكل</button>
    <button v-for="c in cats" :key="c.id" class="btn-sm" :class="cat === c.id && '!bg-emerald-600 text-white'" @click="cat = c.id">{{ c.icon }} {{ c.name }}</button>
  </div>
  <div class="grid gap-3 sm:grid-cols-2">
    <RouterLink v-for="s in shops" :key="s.id" :to="'/shop/' + s.id" class="card block hover:shadow-md">
      <div class="text-lg font-bold">{{ s.icon }} {{ s.name }}</div>
      <div class="text-sm text-gray-500">{{ s.category_name }} · {{ s.address }}</div>
      <div class="mt-1 text-sm">{{ s.description }}</div>
      <div class="mt-2 text-sm text-emerald-700">توصيل {{ s.delivery_fee }} ج</div>
    </RouterLink>
    <p v-if="!shops.length" class="text-gray-500">مفيش محلات مطابقة.</p>
  </div>
</template>
