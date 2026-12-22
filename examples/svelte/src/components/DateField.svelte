<script>
  import { lunarText } from '../lib/format.js'

  let { label, name } = $props()

  const id = $props.id()
  let date = $state('')
</script>

<div class="vui-field">
  <label class="vui-label" for={id}>{label}</label>
  <input {id} class="vui-input" type="date" {name} min="1900-01-01" bind:value={date} aria-describedby="{id}-lunar" />
  <div id="{id}-lunar" class="vui-hint">{lunarText(date)}</div>
</div>
