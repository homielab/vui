// The script behind the plain-HTML address fields: a province chosen loads its wards. Shared by the
// Address select and Commerce screens pages.
const loader = (words: { retry: string; first: string; loading: string; failed: string }) => `{
for (const box of document.querySelectorAll('.vui-address:not([data-wired])')) {
  const [province, ward] = box.querySelectorAll('select')
  if (!ward) continue
  box.dataset.wired = ''
  const field = ward.closest('.vui-field')
  const note = field.querySelector('.vui-hint')
  const say = (text, failed) => {
    note.textContent = text
    note.hidden = !text
    field.toggleAttribute('data-invalid', Boolean(failed))
    if (failed) {
      ward.setAttribute('aria-invalid', 'true')
      note.innerHTML = '<span class="vui-address-failed">' + text + ' <button type="button" class="vui-btn" data-variant="secondary" data-size="sm">${words.retry}</button></span>'
    } else ward.removeAttribute('aria-invalid')
  }
  const fill = async () => {
    const code = province.value
    // Another province: the ward chosen before goes, only the first (empty) option stays
    ward.length = 1
    ward.disabled = true
    if (!code) return say('${words.first}')
    say('${words.loading}')
    try {
      const response = await fetch('/address/' + code + '.json')
      if (!response.ok) throw new Error(response.status)
      const wards = await response.json()
      if (province.value !== code) return
      for (const [value, name] of wards) ward.add(new Option(name, value))
      ward.disabled = false
      say('')
    } catch {
      if (province.value === code) say('${words.failed}', true)
    }
  }
  province.addEventListener('change', fill)
  note.addEventListener('click', (event) => { if (event.target.closest('button')) fill() })
}
}`

export const addressScript = loader({
  retry: 'Thử lại',
  first: 'Chọn tỉnh, thành phố trước.',
  loading: 'Đang tải…',
  failed: 'Không tải được danh sách phường, xã.'
})

export const addressScriptEn = loader({
  retry: 'Try again',
  first: 'Choose a province or city first.',
  loading: 'Loading…',
  failed: 'The list of wards did not load.'
})
