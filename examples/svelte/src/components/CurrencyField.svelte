<script>
  import { grouped, inWords, typeAmount } from '../lib/format.js'

  let { label, name, initial = null } = $props()

  const id = $props.id()
  // svelte-ignore state_referenced_locally
  let amount = $state(initial)
</script>

<div class="vui-field">
  <label class="vui-label" for={id}>{label}</label>
  <div class="vui-currency">
    <input
      {id}
      class="vui-currency-input"
      inputmode="numeric"
      autocomplete="transaction-amount"
      value={grouped(amount)}
      aria-describedby="{id}-words"
      oninput={(event) => (amount = typeAmount(event.currentTarget))} />
    <span class="vui-currency-unit" aria-hidden="true">₫</span>
  </div>
  <div id="{id}-words" class="vui-currency-words">{inWords(amount)}</div>
  <!-- The form sends the plain number, not the dotted text -->
  <input type="hidden" {name} value={amount ?? ''} />
</div>
