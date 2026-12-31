import '@homielab/vietnam-ui-sans/index.css'
import '@homielab/vietnam-ui-serif/display.css'
import '@homielab/vui/vui.css'
import '@homielab/vui/patterns.css'
import './style.css'

import { mount } from 'svelte'

import App from './App.svelte'

export default mount(App, { target: document.getElementById('app') })
