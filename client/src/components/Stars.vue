<script setup>
defineProps({ value: Number, count: Number, size: { type: Number, default: 14 } })
</script>
<template>
  <span class="inline-flex items-center gap-1 font-bold">
    <svg :width="size" :height="size" viewBox="0 0 24 24" fill="#FFB400"><path d="M12 2l3 6.9 7.5.7-5.7 5 1.8 7.4L12 18l-6.6 4 1.8-7.4-5.7-5 7.5-.7z" /></svg>
    <template v-if="value">{{ Number(value).toLocaleString('ar-EG') }}<span class="font-normal text-mute">({{ Number(count).toLocaleString('ar-EG') }})</span></template>
    <span v-else class="font-normal text-mute">جديد</span>
  </span>
</template>
