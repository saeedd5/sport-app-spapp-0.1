import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0', // اجازه می‌دهد با IP سرور (187.77.219.229) باز شود
    port: 4006,      // فرانت‌اند روی 4006 اجرا می‌شود تا با بک‌اند (4005) تداخل نکند
    strictPort: true // اگر پورت اشغال بود ارور بدهد تا متوجه تداخل بشویم
  }
})