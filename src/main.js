import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './stores'
import i18n from './i18ns'
import { registerGlobalComponents } from './commons/globalComponents'
import './assets/styles/main.scss'

const app = createApp(App)
app.use(router)
app.use(store)
app.use(i18n)
registerGlobalComponents(app)
app.mount('#root')
