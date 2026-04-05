<!-- فایل: frontend/src/components/coach/CoachEvaluationTab.vue -->
<template>
  <div class="space-y-4">
    <h2 class="text-sm font-bold text-gray-300 ml-1">ثبت فرم ارزیابی بازیکنان</h2>
    <div class="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
      <div v-for="player in teamData.players" :key="player.id" class="bg-[#111827]/80 p-4 rounded-xl border border-white/5 hover:border-blue-500/30 transition group">
        <div class="flex items-center gap-3 mb-3">
          <div class="w-10 h-10 rounded-full bg-[#1a2333] border border-white/10 overflow-hidden flex items-center justify-center">
            <img v-if="player.profilePic" :src="player.profilePic" class="w-full h-full object-cover">
            <span v-else class="text-gray-500 font-bold text-sm">{{ player.name.charAt(0) }}</span>
          </div>
          <span class="font-bold text-sm text-gray-200">{{ player.name }}</span>
        </div>
        <div class="flex gap-2">
          <button @click="openDailyModal(player)" class="flex-1 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/30 text-blue-400 text-[10px] font-bold py-2 rounded-lg transition">روزانه</button>
          <button @click="openMonthlyModal(player)" class="flex-1 bg-teal-600/10 hover:bg-teal-600/20 border border-teal-600/30 text-teal-400 text-[10px] font-bold py-2 rounded-lg transition">ماهانه</button>
        </div>
      </div>
    </div>

    <!-- مودال‌های فرم -->
    <DailyEvaluationModal v-if="isDailyModalVisible" :player="selectedPlayerForEval" :isVisible="isDailyModalVisible" @close="isDailyModalVisible = false"/>
    <MonthlyEvaluationModal v-if="isMonthlyModalVisible" :player="selectedPlayerForEval" :isVisible="isMonthlyModalVisible" @close="isMonthlyModalVisible = false"/>
  </div>
</template>

<script setup>
import { ref, defineProps } from 'vue';
import DailyEvaluationModal from '../DailyEvaluationModal.vue';
import MonthlyEvaluationModal from '../MonthlyEvaluationModal.vue';

const props = defineProps({
  teamData: Object
});

const isDailyModalVisible = ref(false);
const isMonthlyModalVisible = ref(false);
const selectedPlayerForEval = ref(null);

const openDailyModal = (player) => {
  selectedPlayerForEval.value = player;
  isDailyModalVisible.value = true;
};
const openMonthlyModal = (player) => {
  selectedPlayerForEval.value = player;
  isMonthlyModalVisible.value = true;
};
</script>