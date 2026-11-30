<script setup>
import { ref } from 'vue'
import { uploadImage } from '../api.js'
const props = defineProps({ label: { type: String, default: 'رفع صورة' } })
const emit = defineEmits(['uploaded'])
const busy = ref(false), err = ref('')
async function pick(e) {
  const f = e.target.files[0]; e.target.value = ''
  if (!f) return
  err.value = ''; busy.value = true
  try { emit('uploaded', await uploadImage(f)) } catch (x) { err.value = x.message } finally { busy.value = false }
}
</script>
<template>
  <span class="inline-flex flex-col">
    <label class="btn-soft cursor-pointer" :class="busy && 'opacity-60'">
      {{ busy ? 'بيترفع...' : props.label }}
      <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" :disabled="busy" @change="pick" />
    </label>
    <span v-if="err" class="mt-1 text-xs font-semibold text-coral">{{ err }}</span>
  </span>
</template>
