<script setup>
import { ref, onMounted } from 'vue'
import { api, statusAr, statusTone, steps, egp, num } from '../api.js'
import Icon from '../components/Icon.vue'
const orders = ref([]), loaded = ref(false)
onMounted(async () => { orders.value = await api('/orders'); loaded.value = true })
const idx = s => steps.indexOf(s)
const icons = ['receipt', 'check', 'food', 'bike', 'home']
</script>
<template>
  <h1 class="mb-4 text-2xl font-extrabold">طلباتي</h1>
  <p v-if="loaded && !orders.length" class="card p-10 text-center text-mute">لسه معملتش طلبات. أول طلب هيظهر هنا.</p>
  <div class="space-y-4">
    <article v-for="o in orders" :key="o.id" class="card p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div><h2 class="text-lg font-extrabold">{{ o.shop_name }}</h2><p class="text-sm text-mute">طلب رقم {{ num(o.id) }}</p></div>
        <span class="rounded-full px-3 py-1 text-sm font-bold" :class="statusTone[o.status]">{{ statusAr[o.status] }}</span>
      </div>
      <ol v-if="o.status !== 'cancelled'" class="my-5 flex items-start">
        <li v-for="(s, i) in steps" :key="s" class="relative flex flex-1 flex-col items-center text-center text-xs">
          <span v-if="i" class="absolute end-1/2 top-4 h-0.5 w-full" :class="i <= idx(o.status) ? 'bg-brand' : 'bg-gray-200'"></span>
          <span class="relative z-10 grid h-8 w-8 place-items-center rounded-full" :class="i <= idx(o.status) ? 'bg-brand text-white' : 'bg-gray-200 text-gray-400'"><Icon :name="icons[i]" :size="16" /></span>
          <span class="mt-1.5 font-semibold" :class="i <= idx(o.status) ? 'text-ink' : 'text-gray-400'">{{ statusAr[s] }}</span>
        </li>
      </ol>
      <p class="text-sm text-mute">{{ o.items.map(i => num(i.qty) + ' × ' + i.name).join('، ') }}</p>
      <p class="mt-2 font-extrabold">الإجمالي <span class="text-brand">{{ egp(o.total) }}</span></p>
    </article>
  </div>
</template>
