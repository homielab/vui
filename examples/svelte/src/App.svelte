<script>
  import lotus from '@homielab/vui/lotus.svg?raw'

  import CurrencyField from './components/CurrencyField.svelte'
  import DateField from './components/DateField.svelte'
  import ThemeToggle from './components/ThemeToggle.svelte'

  let message = $state('')

  function onsubmit(event) {
    event.preventDefault()
    const name = new FormData(event.currentTarget).get('name').trim()
    message = `Đã ghi nhận đăng ký của ${name}.`
  }
</script>

<div class="page">
  <div class="vui-lotus lotus" aria-hidden="true">{@html lotus}</div>
  <div class="content">
    <header class="top">
      <h1>Vietnam UI</h1>
      <ThemeToggle />
    </header>
    <main class="vui-card">
      <form class="vui-card-body" {onsubmit}>
        <h2 class="vui-card-title">Đăng ký lớp học</h2>
        <div class="vui-field">
          <label class="vui-label" for="name">Họ và tên <span class="vui-required" aria-hidden="true">*</span></label>
          <input id="name" class="vui-input" name="name" autocomplete="name" required />
        </div>
        <DateField label="Ngày sinh" name="birthday" />
        <CurrencyField label="Học phí" name="fee" initial={1500000} />
        <button class="vui-btn" data-variant="primary" type="submit">Đăng ký</button>
        <p class="done" role="status">{message}</p>
      </form>
    </main>
  </div>
</div>
