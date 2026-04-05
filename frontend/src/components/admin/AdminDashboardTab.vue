<!-- فایل: frontend/src/components/admin/AdminDashboardTab.vue -->
<template>
  <div class="space-y-6">
    <div v-if="loadingAnalytics" class="text-center text-purple-400 p-10 animate-pulse font-bold tracking-widest text-sm">
      در حال پردازش داده‌ها و تحلیل هوشمند...
    </div>
    
    <div v-else-if="analytics" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- کارت افت عملکرد -->
      <div class="bg-gradient-to-b from-[#1e293b] to-[#0f172a] p-5 rounded-2xl border-t-2 border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.1)]">
         <h3 class="text-orange-400 font-bold text-sm mb-4 flex items-center gap-2">📉 افت محسوس ارزیابی</h3>
         <div v-if="analytics.performanceDrop && analytics.performanceDrop.length > 0" class="space-y-2">
            <div v-for="player in analytics.performanceDrop" :key="player.id" class="text-xs text-gray-300 p-2 bg-[#0b0f19] rounded-md border border-white/5">{{ player.name }}</div>
         </div>
         <div v-else class="text-xs text-gray-500 py-4 text-center border border-white/5 rounded-lg bg-[#0b0f19]">موردی گزارش نشده است.</div>
      </div>
      <!-- کارت مصدومیت -->
      <div class="bg-gradient-to-b from-[#1e293b] to-[#0f172a] p-5 rounded-2xl border-t-2 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
         <h3 class="text-red-400 font-bold text-sm mb-4 flex items-center gap-2">🤕 هشدار مصدومیت طولانی</h3>
         <div v-if="analytics.longTermInjury && analytics.longTermInjury.length > 0" class="space-y-2">
            <div v-for="player in analytics.longTermInjury" :key="player.id" class="text-xs text-gray-300 p-2 bg-[#0b0f19] rounded-md border border-white/5">{{ player.name }}</div>
         </div>
         <div v-else class="text-xs text-gray-500 py-4 text-center border border-white/5 rounded-lg bg-[#0b0f19]">موردی گزارش نشده است.</div>
      </div>
      <!-- کارت حضور غیاب -->
      <div class="bg-gradient-to-b from-[#1e293b] to-[#0f172a] p-5 rounded-2xl border-t-2 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
         <h3 class="text-blue-400 font-bold text-sm mb-4 flex items-center gap-2">⏰ غیبت‌های غیرموجه</h3>
         <div v-if="analytics.lowAttendance && analytics.lowAttendance.length > 0" class="space-y-2">
            <div v-for="player in analytics.lowAttendance" :key="player.id" class="text-xs text-gray-300 p-2 bg-[#0b0f19] rounded-md border border-white/5">{{ player.name }}</div>
         </div>
         <div v-else class="text-xs text-gray-500 py-4 text-center border border-white/5 rounded-lg bg-[#0b0f19]">حضور بازیکنان منظم است.</div>
      </div>
    </div>
    
    <div v-else class="text-center text-gray-600 p-12 bg-[#111827] rounded-2xl border border-white/5">
      <p class="text-lg">داده‌ای برای تحلیل وجود ندارد.</p>
      <p class="text-sm mt-2 text-gray-500">مربیان باید ابتدا فرم‌های ارزیابی روزانه را برای بازیکنان ثبت کنند.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api';

const analytics = ref(null);
const loadingAnalytics = ref(true);

const fetchAnalytics = async () => {
  loadingAnalytics.value = true;
  try {
    const { data } = await api.get('/admin/dashboard-analytics');
    analytics.value = data;
  } catch (err) { 
    console.error("خطا در آنالیز داشبورد", err); 
  } finally { 
    loadingAnalytics.value = false; 
  }
};

onMounted(fetchAnalytics);
</script>