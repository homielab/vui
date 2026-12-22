<script setup>
import { computed, ref, useId } from 'vue'

import { lunarText } from '../lib/format.js'

defineProps({ label: String, name: String })

const id = useId()
const date = ref('')
const lunar = computed(() => lunarText(date.value))
</script>

<template>
  <div class="vui-field">
    <label class="vui-label" :for="id">{{ label }}</label>
    <input :id="id" v-model="date" class="vui-input" type="date" :name="name" min="1900-01-01" :aria-describedby="`${id}-lunar`" />
    <div :id="`${id}-lunar`" class="vui-hint">{{ lunar }}</div>
  </div>
</template>
