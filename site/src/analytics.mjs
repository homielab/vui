// Google Tag Manager; its container carries the Google Analytics of the docs.
const CONTAINER = 'GTM-WTM9PVQT'

/**
 * Runs in the browser, in the head. Only the live site counts: not a local build, a test or a
 * preview. Demo forms put what was typed in the address when sent: take it out before Google
 * reads the address, and keep campaign tags.
 */
function start(id) {
  if (location.hostname !== 'vui.homielab.com') return
  const url = new URL(location.href)
  for (const key of [...url.searchParams.keys()])
    if (!/^(utm_\w+|gclid|gtm_\w+)$/.test(key)) url.searchParams.delete(key)
  if (url.href !== location.href) history.replaceState(history.state, '', url)
  window.dataLayer = window.dataLayer || []
  // The tag reads the arguments object itself, not an array
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${id}`
  document.head.append(script)
}

export const ANALYTICS = `(${start})('${CONTAINER}')`
