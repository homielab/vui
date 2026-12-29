<script>
  import { onMount } from 'svelte'

  import { isDark, toggleTheme, watchTheme } from '../lib/theme.js'

  let dark = $state(isDark())
  // The returned function stops watching when the button goes away
  onMount(() => watchTheme((value) => (dark = value)))
</script>

<button
  class="vui-btn"
  data-variant="secondary"
  data-size="sm"
  data-icon
  type="button"
  aria-label={dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
  onclick={toggleTheme}>
  {#if dark}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true">
      <path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  {:else}
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" width="16" height="16" aria-hidden="true">
      <path d="M20.5 14.25A8.75 8.75 0 1 1 9.75 3.5a7 7 0 0 0 10.75 10.75Z" />
    </svg>
  {/if}
</button>
