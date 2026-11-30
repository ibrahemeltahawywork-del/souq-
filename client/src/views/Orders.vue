<script setup>
import { ref, onMounted } from 'vue'
import { api, statusAr, statusTone, steps, egp, num } from '../api.js'
const orders = ref([]), loaded = ref(false)
onMounted(async () => { orders.value = await api('/orders'); loaded.value = true })
const idx = s => steps.indexOf(s)
</script>
<template>
  <h1 class="mb-5 font-display text-4xl font-bold">طلباتي</h1>
  <p v-if="loaded && !orders.length" class="border-2 border-dashed border-ink/40 p-10 text-center text-ink/60">لسه مفيش طلبات. أول طلب هيظهر هنا.</p>
  <div class="space-y-5">
    <article v-for="o in orders" :key="o.id" class="panel p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-xl font-bold">{{ o.shop_name }} <span class="text-sm font-normal text-ink/50">· طلب رقم {{ num(o.id) }}</span></h2>
        <span class="px-3 py-1 text-sm font-bold" :class="statusTone[o.status]">{{ statusAr[o.status] }}</span>
      </div>
      <ol v-if="o.status !== 'cancelled'" class="my-4 grid grid-cols-5 gap-1 text-center text-xs">
        <li v-for="(s, i) in steps" :key="s">
          <div class="h-1.5" :class="i <= idx(o.status) ? 'bg-brick' : 'bg-ink/15'"></div>
          <span class="mt-1 block" :class="i <= idx(o.status) ? 'font-bold' : 'text-ink/40'">{{ statusAr[s] }}</span>
        </li>
      </ol>
      <p class="text-sm text-ink/70">{{ o.items.map(i => i.name + ' × ' + num(i.qty)).join('، ') }}</p>
      <p class="mt-2 font-bold">الإجمالي: <span class="text-lg text-brick">{{ egp(o.total) }}</span></p>
    </article>
  </div>
</template>
