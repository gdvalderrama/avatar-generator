import { createApp } from 'vue'
import App from './App.vue'
import { Dark, Quasar } from 'quasar'
import '@quasar/extras/material-icons/material-icons.css'
import 'quasar/src/css/index.sass'
import './styles/app.css'

createApp(App)
  .use(Quasar, { plugins: { Dark }, config: { dark: 'auto' } })
  .mount('#app')
