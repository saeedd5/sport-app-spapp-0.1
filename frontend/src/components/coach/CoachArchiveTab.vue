<!-- فایل: frontend/src/components/coach/CoachArchiveTab.vue -->
<template>
  <div class="space-y-6">
    <h2 class="text-sm font-bold text-gray-300 ml-1">پایگاه داده آنالیزها</h2>
    <div v-if="archiveLoading" class="text-center text-gray-500 text-sm py-10 animate-pulse">در حال پردازش...</div>
    <div v-else-if="!evaluationArchive.daily.length && !evaluationArchive.monthly.length" class="text-center text-gray-600 p-8 border border-white/5 rounded-xl bg-[#111827]/50">دیتایی ثبت نشده.</div>
    <div v-else class="grid md:grid-cols-2 gap-4">
      <div class="bg-[#111827]/80 p-4 rounded-xl border border-white/5">
        <h3 class="font-bold text-[11px] text-blue-400 mb-3 uppercase">📝 روزانه</h3>
        <ul class="space-y-2">
          <li v-for="item in evaluationArchive.daily" :key="item.id" @click="openArchiveModal(item, 'daily')" class="bg-[#0b0f19] p-3 rounded-lg flex justify-between items-center cursor-pointer hover:border-blue-500/30 transition border border-transparent"><span class="text-xs text-gray-300 font-medium">{{ item.player.name }}</span><span class="text-[9px] text-gray-500 bg-white/5 px-2 py-1 rounded">{{ new Date(item.createdAt).toLocaleDateString('fa-IR') }}</span></li>
        </ul>
      </div>
      <div class="bg-[#111827]/80 p-4 rounded-xl border border-white/5">
        <h3 class="font-bold text-[11px] text-teal-400 mb-3 uppercase">📊 گزارشات ماهانه</h3>
        <ul class="space-y-2">
           <li v-for="item in evaluationArchive.monthly" :key="item.id" @click="openArchiveModal(item, 'monthly')" class="bg-[#0b0f19] p-3 rounded-lg flex justify-between items-center cursor-pointer hover:border-teal-500/30 transition border border-transparent"><span class="text-xs text-gray-300 font-medium">{{ item.player.name }}</span><span class="text-[9px] text-gray-500 bg-white/5 px-2 py-1 rounded">{{ new Date(item.createdAt).toLocaleDateString('fa-IR') }}</span></li>
        </ul>
      </div>
    </div>
    
    <ArchiveViewerModal v-if="isArchiveModalVisible" :evaluation="selectedEvaluation.data" :type="selectedEvaluation.type" :isVisible="isArchiveModalVisible" @close="isArchiveModalVisible = false"/>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api';
import ArchiveViewerModal from '../ArchiveViewerModal.vue';

const isArchiveModalVisible = ref(false);
const selectedEvaluation = ref(null);
const evaluationArchive = ref({ daily: [], monthly: [] });
const archiveLoading = ref(true);

const fetchEvaluationArchive = async () => {
  archiveLoading.value = true;
  try {
    const { data } = await api.get('/coach/evaluations/archive');
    evaluationArchive.value = data;
  } catch (err) { console.error('خطا در دریافت آرشیو'); } 
  finally { archiveLoading.value = false; }
};

const openArchiveModal = (evaluation, type) => {
  selectedEvaluation.value = { data: evaluation, type };
  isArchiveModalVisible.value = true;
};

onMounted(() => {
  fetchEvaluationArchive();
});
</script>