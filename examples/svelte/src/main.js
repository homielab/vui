import '@homielab/vietnam-ui-sans/index.css'
import '@fontsource-variable/alegreya'
import '@homielab/vui/vui.css'
import '@homielab/vui/patterns.css'
import './style.css'

import { mount } from 'svelte'

import App from './App.svelte'

export default mount(App, { target: document.getElementById('app') })
