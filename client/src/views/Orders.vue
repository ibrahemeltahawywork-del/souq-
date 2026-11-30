<script setup>
import { ref, onMounted } from 'vue'
import { api, statusAr } from '../api.js'
const orders = ref([])
onMounted(async () => { orders.value = await api('/orders') })
</script>
<template>
  <h1 class="mb-3 text-2xl font-bold">طلباتي</h1>
  <p v-if="!orders.length" class="text-gray-500">لسه مفيش طلبات.</p>
  <div v-for="o in orders" :key="o.id" class="card mb-3">
    <div class="flex justify-between"><b>#{{ o.id }} · {{ o.shop_name }}</b><span class="rounded bg-emerald-100 px-2 text-emerald-800">{{ statusAr[o.status] }}</span></div>
    <div class="text-sm text-gray-600">{{ o.items.map(i => i.name + ' ×' + i.qty).join('، ') }}</div>
    <div class="mt-1">الإجمالي: {{ o.total }} ج</div>
  </div>
</template>
