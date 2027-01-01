import { createApp } from 'vue'
import App from './App.vue'
import { Dark, Quasar } from 'quasar'
// No icon font: components import the SVG icons they use from
// @quasar/extras/material-icons. If you add a Quasar component with
// built-in icons (QSelect, QExpansionItem...), also pass an SVG iconSet.
import 'quasar/src/css/index.sass'
import './styles/app.css'
import { darkSetting, readSavedTheme } from './composables/useThemePreference.js'

createApp(App)
  .use(Quasar, { plugins: { Dark }, config: { dark: darkSetting(readSavedTheme()) } })
  .mount('#app')
