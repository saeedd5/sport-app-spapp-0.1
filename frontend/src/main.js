import { createApp } from 'vue'
import './style.css' // استایل‌های Tailwind
import App from './App.vue'
import router from './router' // ایمپورت کردن روتری که ساختیم

const app = createApp(App)

app.use(router) // معرفی روتر به Vue
app.mount('#app')