<!-- فایل: frontend/src/views/CoachPanel.vue -->
<template>
  <div class="max-w-6xl mx-auto w-full p-3 md:p-5 animate-fade-in">
    
    <div v-if="loading" class="flex flex-col items-center justify-center mt-32 space-y-4">
      <div class="relative w-12 h-12">
        <div class="absolute inset-0 border-2 border-blue-500/20 rounded-full"></div>
        <div class="absolute inset-0 border-2 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <p class="text-blue-500/70 font-bold tracking-widest text-xs animate-pulse">همگام‌سازی پنل مربی...</p>
    </div>

    <div v-else-if="!hasTeam" class="bg-[#111827] border border-blue-500/20 p-6 rounded-2xl text-center shadow-[0_0_30px_rgba(59,130,246,0.05)] mt-10">
      <h2 class="text-xl font-bold text-gray-100 mb-2">تیمی یافت نشد</h2>
      <p class="text-gray-400 text-xs">برای دسترسی به ابزارها، QR Code تیم را اسکن کنید.</p>
    </div>

    <div v-else>
      <div class="flex items-center justify-between mb-4 px-1">
        <h1 class="text-lg font-black text-gray-100">{{ teamData.team.name }}</h1>
        <span class="text-[9px] bg-blue-500/20 border border-blue-500/30 text-blue-400 px-2 py-0.5 rounded-full font-bold tracking-widest uppercase">Coach Mode</span>
      </div>

      <!-- رندر تب‌ها به همان شیوه تمیز قبلی -->
      <CoachDashboardTab 
        v-if="activeTab === 'dashboard'" 
        :teamData="teamData" 
        :topPlayers="topPlayers"
        @edit-practice-request="handleEditRequest"
      />
      <CoachEvaluationTab 
        v-if="activeTab === 'evaluation'" 
        :teamData="teamData"
      />
      <CoachPracticeTab 
        v-if="activeTab === 'practice'" 
        :practice-to-edit="editingPracticeId"
        @change-tab="onTabChangeFromChild"
      />
      <CoachMatchTab 
        v-if="activeTab === 'match'" 
        :teamData="teamData"
      />
      <CoachArchiveTab 
        v-if="activeTab === 'archive'" 
      />
      <!-- تب جدید حضور و غیاب که همه چیز را خودش هندل می‌کند -->
      <CoachAttendanceTab 
        v-if="activeTab === 'attendance'" 
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../api';

// ایمپورت کامپوننت‌های تب
import CoachDashboardTab from '../components/coach/CoachDashboardTab.vue';
import CoachEvaluationTab from '../components/coach/CoachEvaluationTab.vue';
import CoachPracticeTab from '../components/coach/CoachPracticeTab.vue';
import CoachMatchTab from '../components/coach/CoachMatchTab.vue';
import CoachArchiveTab from '../components/coach/CoachArchiveTab.vue';
import CoachAttendanceTab from '../components/coach/CoachAttendanceTab.vue'; // <-- ایمپورت تب جدید

const route = useRoute();
const router = useRouter();

const teamData = ref(null);
const topPlayers = ref(null);
const loading = ref(true);
const hasTeam = ref(false);

const editingPracticeId = ref(null);
const activeTab = computed(() => route.query.tab || 'dashboard');

const handleEditRequest = (id) => {
  editingPracticeId.value = id;
  router.push({ path: '/coach', query: { tab: 'practice' } });
};

const onTabChangeFromChild = (newTab) => {
  editingPracticeId.value = null;
  router.push({ path: '/coach', query: { tab: newTab } });
};

watch(() => route.query.tab, (newTab) => {
  if (newTab !== 'practice') {
    editingPracticeId.value = null;
  }
});

onMounted(async () => {
  try {
    const [teamRes, topPlayersRes] = await Promise.all([
      api.get('/my-team'),
      api.get('/team/top-players').catch(() => ({ data: null }))
    ]);
    teamData.value = teamRes.data; 
    hasTeam.value = true;
    if (topPlayersRes.data && !topPlayersRes.data.message) {
      topPlayers.value = topPlayersRes.data;
    }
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
</style>