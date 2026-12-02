import { createApp } from 'vue'
import router from './router'
import store from './common/store'
import './style.css'
import App from './modules/app/App.vue'

import { FormBuilder } from '@/common/ire-forms'

FormBuilder.config({
  icons: 'bi',
  //   theme: Themes.mosaic, // NOT working
  stylesheets: [
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=fallback',
    '/node_modules/bootstrap-icons/font/bootstrap-icons.css',
  ],
})

const app = createApp(App)
app.use(router)
app.use(store)
app.mount('#app')
