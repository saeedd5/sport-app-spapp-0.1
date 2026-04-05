<!-- فایل: frontend/src/views/PlayerProfile.vue -->
<template>
  <div class="max-w-md mx-auto mt-4 p-4 animate-fade-in text-right" dir="rtl">
    
    <!-- دکمه بازگشت هوشمند و ریز -->
    <button @click="$router.back()" class="mb-4 flex items-center gap-1 text-gray-500 hover:text-white transition-colors text-[10px] font-bold">
      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"></path></svg>
      بازگشت به لیست
    </button>

    <!-- لودینگ -->
    <div v-if="loading" class="flex flex-col items-center justify-center py-20">
      <div class="w-8 h-8 border-2 border-green-500/20 border-t-green-500 rounded-full animate-spin"></div>
    </div>

    <!-- بدنه اصلی پروفایل (بسیار فشرده) -->
    <div v-else-if="player" class="bg-[#111827]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
      
      <!-- بخش هدر: عکس و اسم (راست) | لوگو و تیم (چپ - کمی پایین‌تر) -->
      <div class="flex justify-between items-start mb-8">
        
        <!-- راست: عکس و نام (بزرگترین آیتم) -->
        <div class="flex items-center gap-3">
          <div class="w-16 h-16 rounded-2xl overflow-hidden border-2 border-green-500/30 bg-[#1a2333] shadow-[0_0_15px_rgba(34,197,94,0.2)]">
            <img v-if="player.profilePic" :src="player.profilePic" class="w-full h-full object-cover">
            <span v-else class="w-full h-full flex items-center justify-center text-2xl text-gray-600 font-bold">{{ player.name.charAt(0) }}</span>
          </div>
          <h2 class="text-lg font-black text-gray-100 leading-tight">
            {{ player.name }}
          </h2>
        </div>

        <!-- چپ: لوگو و نام تیم (اندازه متوسط) -->
        <div class="flex flex-col items-center mt-6">
          <div class="w-10 h-10 rounded-full border border-white/10 p-0.5 bg-[#0b0f19] shadow-lg">
            <img v-if="player.team?.imageUrl" :src="player.team.imageUrl" class="w-full h-full object-cover rounded-full">
            <div v-else class="w-full h-full flex items-center justify-center text-[10px] text-blue-400 font-bold">{{ player.team?.name.charAt(0) }}</div>
          </div>
          <span class="text-[11px] font-black text-blue-400 mt-1 tracking-tighter uppercase">
            {{ player.team?.name }}
          </span>
        </div>
      </div>

      <!-- شبکه اطلاعات فیزیکی (بسیار ریز و شیک) -->
      <div class="grid grid-cols-3 gap-2 mb-4">
        <div class="bg-[#0b0f19]/50 border border-white/5 rounded-xl p-2 text-center">
          <span class="block text-[8px] text-gray-500 uppercase font-bold mb-0.5 tracking-widest">Age</span>
          <span class="text-xs font-bold text-gray-200">{{ player.age || '-' }}</span>
        </div>
        <div class="bg-[#0b0f19]/50 border border-white/5 rounded-xl p-2 text-center">
          <span class="block text-[8px] text-gray-500 uppercase font-bold mb-0.5 tracking-widest">Height</span>
          <span class="text-xs font-bold text-gray-200">{{ player.height ? player.height + 'cm' : '-' }}</span>
        </div>
        <div class="bg-[#0b0f19]/50 border border-white/5 rounded-xl p-2 text-center">
          <span class="block text-[8px] text-gray-500 uppercase font-bold mb-0.5 tracking-widest">Weight</span>
          <span class="text-xs font-bold text-gray-200">{{ player.weight ? player.weight + 'kg' : '-' }}</span>
        </div>
      </div>

      <!-- استان سکونت -->
      <div class="bg-[#0b0f19]/50 border border-white/5 rounded-xl p-2.5 flex justify-between items-center mb-6">
        <span class="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Province</span>
        <span class="text-[11px] font-bold text-gray-300">{{ player.province || 'نامشخص' }}</span>
      </div>

      <!-- بخش تاریخچه حضور و غیاب (نمایش هوشمند برای مربی/مدیر) -->
      <div v-if="player.attendanceStats" class="mt-4 pt-4 border-t border-white/5">
        <div class="flex justify-between items-center mb-3">
          <h3 class="text-[10px] font-black text-blue-500 uppercase tracking-widest">Attendance History</h3>
          <span class="text-[9px] text-gray-500">۱۰ جلسه اخیر</span>
        </div>
        
        <div class="flex flex-wrap gap-1 justify-start">
          <div v-for="att in player.attendanceStats.history" :key="att.id" 
               class="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] border transition-all duration-300"
               :class="att.status === 'حاضر' ? 'bg-green-500/10 border-green-500/20 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 border-red-500/20 text-red-500'"
               :title="new Date(att.practice.date).toLocaleDateString('fa-IR')">
            <span v-if="att.status === 'حاضر'">✔</span>
            <span v-else>✖</span>
          </div>
          <div v-if="player.attendanceStats.history.length === 0" class="text-[10px] text-gray-600 w-full text-center py-2">رکوردی ثبت نشده است</div>
        </div>

        <!-- آمار کلی ریز -->
        <div class="flex gap-4 mt-4 text-[9px] font-bold text-gray-500 justify-center">
          <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 bg-green-500 rounded-full"></span> حاضر: {{ player.attendanceStats.present }}</div>
          <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 bg-red-500 rounded-full"></span> غایب: {{ player.attendanceStats.absent }}</div>
          <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 bg-blue-500 rounded-full"></span> کل: {{ player.attendanceStats.total }}</div>
        </div>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api from '../api';

const route = useRoute();
const player = ref(null);
const loading = ref(true);

onMounted(async () => {
  const playerId = route.params.id;
  try {
    const { data } = await api.get(`/team/player/${playerId}/profile`);
    player.value = data;
  } catch (err) {
    console.error(err);
    alert('خطا در دریافت اطلاعات');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

/* زیباسازی اسکرول برای موبایل */
.custom-scrollbar::-webkit-scrollbar { width: 3px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
</style>