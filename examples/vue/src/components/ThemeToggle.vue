<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

import { isDark, toggleTheme, watchTheme } from '../lib/theme.js'

const dark = ref(isDark())
let stop
onMounted(() => (stop = watchTheme((value) => (dark.value = value))))
onUnmounted(() => stop())
</script>

<template>
  <button
    class="vui-btn"
    data-variant="secondary"
    data-size="sm"
    data-icon
    type="button"
    :aria-label="dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'"
    @click="toggleTheme">
    <svg v-if="dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true">
      <path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true">
      <path d="M20.5 14.25A8.75 8.75 0 1 1 9.75 3.5a7 7 0 0 0 10.75 10.75Z" />
    </svg>
  </button>
</template>
