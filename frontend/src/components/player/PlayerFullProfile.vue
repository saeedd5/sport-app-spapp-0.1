<!-- فایل: frontend/src/modules/player/PlayerFullProfile.vue -->
<template>
  <div class="max-w-2xl mx-auto p-4 md:p-6 animate-fade-in pb-20">
    
    <!-- دکمه بازگشت -->
    <button @click="$router.back()" class="mb-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-xs">
       <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
       بازگشت به لیست
    </button>

    <div v-if="loading" class="flex justify-center py-20">
      <div class="w-10 h-10 border-2 border-green-500/20 border-t-green-500 rounded-full animate-spin"></div>
    </div>

    <div v-else-if="player" class="space-y-6">
      
      <!-- ================= بخش تیم (بزرگ و جلب توجه کننده) ================= -->
      <div class="relative bg-gradient-to-br from-[#111827] to-[#0b0f19] border border-white/10 rounded-3xl p-8 overflow-hidden shadow-2xl text-center">
        <!-- افکت نوری پشت لوگو -->
        <div class="absolute inset-0 bg-green-500/5 blur-3xl"></div>
        
        <div class="relative z-10 flex flex-col items-center">
          <div class="w-28 h-28 bg-[#1a2333] rounded-2xl border-2 border-white/5 p-2 shadow-2xl mb-4">
            <img v-if="player.team?.imageUrl" :src="player.team.imageUrl" class="w-full h-full object-contain filter drop-shadow-lg">
            <div v-else class="w-full h-full flex items-center justify-center text-4xl opacity-20">🛡️</div>
          </div>
          <p class="text-xs text-green-500 font-black tracking-[0.3em] uppercase mb-1">Current Team</p>
          <h1 class="text-3xl md:text-4xl font-black text-white bg-gradient-to-l from-white to-gray-500 bg-clip-text text-transparent">
            {{ player.team?.name }}
          </h1>
        </div>
      </div>

      <!-- ================= بخش مشخصات فردی (عکس سمت راست، اسم روبرو) ================= -->
      <div class="bg-[#0b0f19]/60 backdrop-blur-md border border-white/5 p-6 rounded-3xl flex items-center justify-between gap-6 shadow-xl">
        <div class="flex-1">
          <p class="text-[10px] text-gray-500 font-bold uppercase mb-1">Full Name</p>
          <h2 class="text-2xl font-black text-gray-100">{{ player.name }}</h2>
        </div>
        
        <div class="relative shrink-0">
          <div class="w-20 h-20 rounded-2xl overflow-hidden border-2 border-green-500/30 bg-[#1a2333] shadow-[0_0_20px_rgba(34,197,94,0.15)]">
            <img v-if="player.profilePic" :src="player.profilePic" class="w-full h-full object-cover">
            <div v-else class="w-full h-full flex items-center justify-center text-2xl text-gray-600 font-bold bg-[#111827]">
              {{ player.name.charAt(0) }}
            </div>
          </div>
        </div>
      </div>

      <!-- ================= گرید مشخصات فنی (ریز و مدرن) ================= -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="bg-[#111827] border border-white/5 p-4 rounded-2xl text-center">
          <span class="block text-[10px] text-gray-500 mb-1 uppercase font-bold">سن</span>
          <span class="text-lg font-black text-gray-100">{{ player.age || '-' }}</span>
        </div>
        <div class="bg-[#111827] border border-white/5 p-4 rounded-2xl text-center">
          <span class="block text-[10px] text-gray-500 mb-1 uppercase font-bold">قد (cm)</span>
          <span class="text-lg font-black text-gray-100">{{ player.height || '-' }}</span>
        </div>
        <div class="bg-[#111827] border border-white/5 p-4 rounded-2xl text-center">
          <span class="block text-[10px] text-gray-500 mb-1 uppercase font-bold">وزن (kg)</span>
          <span class="text-lg font-black text-gray-100">{{ player.weight || '-' }}</span>
        </div>
        <div class="bg-[#111827] border border-white/5 p-4 rounded-2xl text-center">
          <span class="block text-[10px] text-gray-500 mb-1 uppercase font-bold">استان</span>
          <span class="text-xs font-black text-gray-100">{{ player.province || '-' }}</span>
        </div>
      </div>

      <!-- ================= بخش حضور و غیاب (فقط مربی/مدیر) ================= -->
      <div v-if="player.attendanceStats" class="bg-[#0b0f19] border border-blue-500/20 rounded-3xl p-6 shadow-xl">
        <h3 class="text-sm font-bold text-blue-400 mb-5 flex items-center gap-2">
          <span class="w-1.5 h-4 bg-blue-500 rounded-full"></span> آمار حضور در تمرینات
        </h3>
        
        <div class="flex gap-3 mb-6">
          <div class="flex-1 bg-[#111827] p-3 rounded-2xl border border-white/5 text-center">
            <span class="block text-[9px] text-gray-500 mb-1">حاضر</span>
            <span class="text-lg font-black text-green-500">{{ player.attendanceStats.present }}</span>
          </div>
          <div class="flex-1 bg-[#111827] p-3 rounded-2xl border border-white/5 text-center">
            <span class="block text-[9px] text-gray-500 mb-1">غایب</span>
            <span class="text-lg font-black text-red-500">{{ player.attendanceStats.absent }}</span>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5 justify-center">
          <div v-for="att in player.attendanceStats.history" :key="att.id" 
               class="w-8 h-8 rounded-lg flex items-center justify-center border transition-all"
               :class="att.status === 'حاضر' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'">
            <span class="text-xs font-bold">{{ att.status === 'حاضر' ? '✔' : '✖' }}</span>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api from '../../api';

const route = useRoute();
const player = ref(null);
const loading = ref(true);

onMounted(async () => {
  try {
    const { data } = await api.get(`/team/player/${route.params.id}/profile`);
    player.value = data;
  } catch (err) {
    alert('خطا در دریافت پروفایل');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>