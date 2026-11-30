<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api, statusAr, statusTone, steps, egp, num, clearCart, addToCart } from '../api.js'
import Icon from '../components/Icon.vue'
const router = useRouter(), orders = ref([]), loaded = ref(false), msg = ref(''), rate = ref({})
const load = async () => { orders.value = await api('/orders'); loaded.value = true }
onMounted(load)
const getRate = o => (rate.value[o.id] ||= { stars: 0, comment: '' })
async function cancel(o) { if (!confirm('تلغي الطلب؟')) return; try { await api('/orders/' + o.id + '/cancel', { method: 'PATCH' }); load() } catch (e) { msg.value = e.message } }
async function sendRate(o) { const r = rate.value[o.id]; if (!r?.stars) return; try { await api('/orders/' + o.id + '/review', { method: 'POST', body: { rating: r.stars, comment: r.comment } }); load() } catch (e) { msg.value = e.message } }
async function again(o) {
  try {
    const shop = await api('/shops/' + o.shop_id); clearCart()
    for (const it of o.items) { const p = shop.products.find(x => x.name === it.name); if (p) for (let k = 0; k < it.qty; k++) addToCart(shop, p) }
    router.push('/cart')
  } catch (e) { msg.value = 'المحل مش متاح دلوقتي' }
}
const idx = s => steps.indexOf(s)
const icons = ['receipt', 'check', 'food', 'bike', 'home']
</script>
<template>
  <h1 class="mb-4 text-2xl font-extrabold">طلباتي</h1>
  <p v-if="msg" class="mb-3 rounded-xl bg-coral/10 p-3 text-sm font-semibold text-coral">{{ msg }}</p>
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
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <button v-if="o.status === 'new'" class="btn-line !text-coral" @click="cancel(o)">إلغاء الطلب</button>
        <button v-if="['delivered', 'cancelled'].includes(o.status)" class="btn-soft" @click="again(o)">اطلب تاني</button>
      </div>
      <div v-if="o.status === 'delivered'" class="mt-3 rounded-xl bg-bg p-3">
        <p v-if="o.my_rating" class="text-sm font-bold">تقييمك: <span class="tracking-widest text-[#FFB400]">{{ '★'.repeat(o.my_rating) }}</span></p>
        <template v-else>
          <p class="mb-1 text-sm font-bold">قيّم {{ o.shop_name }}</p>
          <div class="flex gap-1 text-2xl text-gray-300">
            <button v-for="n in 5" :key="n" type="button" :class="(rate[o.id]?.stars || 0) >= n && '!text-[#FFB400]'" @click="getRate(o).stars = n">★</button>
          </div>
          <div class="mt-2 flex gap-2"><input v-model="getRate(o).comment" class="field !py-2" placeholder="تعليق (اختياري)" /><button class="btn !py-2" @click="sendRate(o)">إرسال</button></div>
        </template>
      </div>
    </article>
  </div>
</template>
