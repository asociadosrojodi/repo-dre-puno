import { computed, createApp } from 'vue'
import router from './router'
import store from './common/store'
import './style.css'
import App from './modules/app/App.vue'
import VueApexCharts from 'vue3-apexcharts'
import { FormBuilder } from '@/common/ire-forms'
import { VueReCaptcha } from 'vue-recaptcha-v3'
import { Environment } from './common/services/environment'

FormBuilder.config({
  icons: 'bi',
  stylesheets: [
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=fallback',
    '/node_modules/bootstrap-icons/font/bootstrap-icons.css',
  ],
})

const app = createApp(App)
const recaptchaKey = Environment.getRecaptchaKey()

app.use(router)
app.use(store)
app.use(VueApexCharts)

store.dispatch('fetchSettings').then(() => {
  const useRecaptcha = computed(() => store.state.settings?.usedRecaptcha)
  if (recaptchaKey && useRecaptcha.value) {
    app.use(VueReCaptcha, {
      siteKey: recaptchaKey,
      loaderOptions: {
        autoHideBadge: false,
      },
    })
  }
  app.mount('#app')
})
