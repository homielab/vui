<script setup>
import lotus from '@homielab/vui/lotus.svg?raw'
import { ref } from 'vue'

import CurrencyField from './components/CurrencyField.vue'
import DateField from './components/DateField.vue'
import ThemeToggle from './components/ThemeToggle.vue'

const message = ref('')

function onSubmit(event) {
  const name = new FormData(event.currentTarget).get('name').trim()
  message.value = `Đã ghi nhận đăng ký của ${name}.`
}
</script>

<template>
  <div class="page">
    <!-- v-html is safe for a file of the package; never give it text a user typed -->
    <!-- nosemgrep: javascript.vue.security.audit.xss.templates.avoid-v-html.avoid-v-html -->
    <div class="vui-lotus lotus" aria-hidden="true" v-html="lotus"></div>
    <div class="content">
      <header class="top">
        <h1>Vietnam UI</h1>
        <ThemeToggle />
      </header>
      <main class="vui-card">
        <form class="vui-card-body" @submit.prevent="onSubmit">
          <h2 class="vui-card-title">Đăng ký lớp học</h2>
          <div class="vui-field">
            <label class="vui-label" for="name">Họ và tên <span class="vui-required" aria-hidden="true">*</span></label>
            <input id="name" class="vui-input" name="name" autocomplete="name" required />
          </div>
          <DateField label="Ngày sinh" name="birthday" />
          <CurrencyField label="Học phí" name="fee" :initial="1500000" />
          <button class="vui-btn" data-variant="primary" type="submit">Đăng ký</button>
          <p class="done" role="status">{{ message }}</p>
        </form>
      </main>
    </div>
  </div>
</template>
