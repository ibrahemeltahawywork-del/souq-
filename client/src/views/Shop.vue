<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { api, addToCart } from '../api.js'
const shop = ref(null), err = ref('')
onMounted(async () => { try { shop.value = await api('/shops/' + useRoute().params.id) } catch (e) { err.value = e.message } })
const sections = computed(() => { const m = {}; (shop.value?.products || []).forEach(p => (m[p.section || 'المنيو'] ||= []).push(p)); return m })
</script>
<template>
  <p v-if="err" class="text-red-600">{{ err }}</p>
  <div v-if="shop">
    <h1 class="text-2xl font-bold">{{ shop.name }}</h1>
    <p class="text-gray-500">{{ shop.category_name }} · {{ shop.address }} · توصيل {{ shop.delivery_fee }} ج<span v-if="shop.min_order"> · أقل طلب {{ shop.min_order }} ج</span></p>
    <div v-for="(items, sec) in sections" :key="sec" class="mt-5">
      <h2 class="mb-2 text-lg font-bold">{{ sec }}</h2>
      <div class="grid gap-2 sm:grid-cols-2">
        <div v-for="p in items" :key="p.id" class="card flex items-center justify-between">
          <div><div class="font-semibold">{{ p.name }}</div><div class="text-sm text-gray-500">{{ p.description }}</div><div class="text-emerald-700">{{ p.price }} ج</div></div>
          <button class="btn" @click="addToCart(shop, p)">+ أضف</button>
        </div>
      </div>
    </div>
  </div>
</template>
