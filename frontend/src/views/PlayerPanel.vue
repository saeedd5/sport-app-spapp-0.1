<!-- فایل: frontend/src/views/PlayerPanel.vue -->
<template>
  <div class="max-w-4xl mx-auto w-full p-3 md:p-5 animate-fade-in">
    
    <div v-if="loading" class="flex flex-col items-center justify-center mt-32 space-y-4">
      <div class="relative w-12 h-12">
        <div class="absolute inset-0 border-2 border-green-500/20 rounded-full"></div>
        <div class="absolute inset-0 border-2 border-green-500 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <p class="text-green-500/70 font-bold tracking-widest text-xs animate-pulse">در حال همگام‌سازی...</p>
    </div>

    <div v-else-if="!hasTeam" class="bg-[#111827] border border-green-500/20 p-6 rounded-2xl text-center shadow-[0_0_30px_rgba(34,197,94,0.05)] mt-10 relative overflow-hidden">
      <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-teal-500"></div>
      <div class="text-4xl mb-3">🔍</div>
      <h2 class="text-xl font-bold text-gray-100 mb-2">تیمی یافت نشد</h2>
      <p class="text-gray-400 text-xs">جهت ورود به پنل، QR Code تیم خود را اسکن کنید.</p>
    </div>

    <div v-else>
      <div class="flex gap-2 bg-[#0b0f19] p-1.5 rounded-xl border border-white/5 mb-6 overflow-x-auto custom-scrollbar">
        <button @click="changeTab('dashboard')" :class="tabClass('dashboard')">🏠 داشبورد</button>
        <button @click="changeTab('profile')" :class="tabClass('profile')">👤 پروفایل من</button>
      </div>

      <PlayerDashboardTab 
        v-if="activeTab === 'dashboard'" 
        :nextPractice="nextPractice" 
        :topPlayers="topPlayers" 
        :matchLineup="matchLineup" 
      />
      
  <PlayerProfileTab 
        v-if="activeTab === 'profile' && playerFullInfo" 
        :initialData="playerFullInfo" 
        @profileUpdated="handleProfileUpdate"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../api';

import PlayerDashboardTab from '../components/player/PlayerDashboardTab.vue';
import PlayerProfileTab from '../components/player/PlayerProfileTab.vue';

const route = useRoute();
const router = useRouter();

const activeTab = computed(() => route.query.tab || 'dashboard');

const changeTab = (tabName) => {
  router.push({ query: { tab: tabName } });
};

const tabClass = (tabName) => {
  return activeTab.value === tabName 
    ? 'flex-1 py-2 px-4 rounded-lg text-xs font-bold border transition whitespace-nowrap bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]' 
    : 'flex-1 py-2 px-4 rounded-lg text-xs font-bold border transition whitespace-nowrap text-gray-400 hover:text-gray-200 border-transparent';
};

const loading = ref(true);
const hasTeam = ref(false);
const playerFullInfo = ref(null);
const nextPractice = ref(null);
const matchLineup = ref(null);
const topPlayers = ref(null);

const handleProfileUpdate = (updatedUser) => {
    // وقتی پروفایل با موفقیت آپدیت شد، اطلاعات جدید را جایگزین اطلاعات قدیمی می‌کنیم
    if (playerFullInfo.value) {
        playerFullInfo.value = { ...playerFullInfo.value, ...updatedUser };
    }
};


onMounted(async () => {
  try {
    const [teamRes, practicesRes, lineupRes, topPlayersRes] = await Promise.all([
      api.get('/my-team'),
      api.get('/team/practices'),
      api.get('/team/lineup'),
      api.get('/team/top-players').catch(() => ({ data: null }))
    ]);
    
    hasTeam.value = true;
    
    // ===== بخش اصلاح شده =====
    // حالا کل اطلاعات کاربر مستقیماً از me خوانده می‌شود
    playerFullInfo.value = teamRes.data.me; 
    // =========================
    
    if (practicesRes.data?.length > 0) nextPractice.value = practicesRes.data[0];
    if (lineupRes.data) matchLineup.value = lineupRes.data;
    if (topPlayersRes.data && !topPlayersRes.data.message) topPlayers.value = topPlayersRes.data;

  } catch (err) {
    if (err.response?.status === 404) hasTeam.value = false;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
.custom-scrollbar::-webkit-scrollbar { display: none; }
.custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>