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
    <svg v-if="dark" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
    <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  </button>
</template>
