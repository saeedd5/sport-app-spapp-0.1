<!-- فایل: frontend/src/views/TeamPlayers.vue -->
<template>
  <div class="max-w-3xl mx-auto mt-6 p-4 md:p-6 animate-fade-in">
    
    <!-- هدر صفحه -->
    <div class="text-center mb-10">
      <!-- لوگوی تیم (جذاب‌تر و بزرگ‌تر) -->
      <div v-if="teamData?.team?.imageUrl" class="w-24 h-24 mx-auto mb-4 rounded-full border-4 border-green-500/20 p-1 shadow-lg">
        <img :src="teamData.team.imageUrl" class="w-full h-full object-cover rounded-full">
      </div>
      
      <h1 class="text-3xl font-black text-gray-100 flex items-center justify-center gap-2">
        <span class="text-green-400">👥</span>
        اعضای تیم
      </h1>
      <p v-if="teamData?.team" class="text-lg text-green-500/80 mt-2 font-bold tracking-widest uppercase">
        {{ teamData.team.name }}
      </p>
    </div>

    <!-- لودینگ -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="w-10 h-10 border-2 border-green-500/20 border-t-green-500 rounded-full animate-spin"></div>
    </div>

    <!-- لیست بازیکنان با UI جدید -->
    <div v-else-if="teamData && teamData.players" class="space-y-3">
      <router-link
        v-for="player in teamData.players" 
        :key="player.id" 
        :to="`/player-profile/${player.id}`"
        class="bg-[#111827]/80 backdrop-blur-md border border-white/5 p-4 rounded-2xl hover:border-green-500/30 hover:bg-[#1e293b] transition-all duration-300 group flex items-center justify-between gap-4"
      >
        <!-- بخش راست: عکس و نام -->
        <div class="flex items-center gap-4">
          <div class="relative shrink-0">
            <div class="w-12 h-12 rounded-full overflow-hidden border-2 border-white/10 group-hover:border-green-400 shadow-lg transition-all duration-500 bg-[#1a2333] flex items-center justify-center">
              <img v-if="player.profilePic" :src="player.profilePic" class="w-full h-full object-cover">
              <span v-else class="text-lg text-gray-500 font-bold">{{ player.name.charAt(0) }}</span>
            </div>
          </div>
          <div class="flex-1 min-w-0">
            <h3 class="font-bold text-gray-100 text-base truncate flex items-center gap-2">
              {{ player.name }}
              <span v-if="player.id === teamData.me?.id" class="text-[8px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-md border border-green-500/20 uppercase font-black">Me</span>
            </h3>
          </div>
        </div>
        
        <!-- بخش چپ: آیکون مشاهده پروفایل -->
        <div class="text-gray-600 group-hover:text-green-500 transition-colors transform group-hover:-translate-x-1">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const teamData = ref(null);
const loading = ref(true);
const hasTeam = ref(false);

onMounted(async () => {
  try {
    const { data } = await api.get('/my-team');
    teamData.value = data;
    hasTeam.value = true;
  } catch (err) {
    if (err.response?.status === 404) hasTeam.value = false;
  } finally {
    loading.value = false;
  }
});
</script>