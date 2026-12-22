<script setup>
import { ref, useId } from 'vue'

import { grouped, inWords, typeAmount } from '../lib/format.js'

const props = defineProps({ label: String, name: String, initial: { type: Number, default: null } })

const id = useId()
const amount = ref(props.initial)
</script>

<template>
  <div class="vui-field">
    <label class="vui-label" :for="id">{{ label }}</label>
    <div class="vui-currency">
      <input
        :id="id"
        class="vui-currency-input"
        inputmode="numeric"
        autocomplete="transaction-amount"
        :value="grouped(amount)"
        :aria-describedby="`${id}-words`"
        @input="amount = typeAmount($event.target)" />
      <span class="vui-currency-unit" aria-hidden="true">₫</span>
    </div>
    <div :id="`${id}-words`" class="vui-currency-words">{{ inWords(amount) }}</div>
    <!-- The form sends the plain number, not the dotted text -->
    <input type="hidden" :name="name" :value="amount ?? ''" />
  </div>
</template>
