<!-- فایل: frontend/src/components/coach/AttendanceDatabaseTab.vue -->
<template>
  <div class="space-y-6 animate-fade-in">
    <div class="flex justify-between items-center">
      <h2 class="text-sm font-bold text-gray-300 ml-1">دیتابیس کلی حضور و غیاب</h2>
      <button @click="$emit('showListView')" class="text-gray-400 hover:text-white text-xs font-bold px-4 py-2 rounded-lg">
        بازگشت به لیست
      </button>
    </div>

    <div v-if="loading" class="text-xs text-gray-500 text-center py-10 animate-pulse">در حال پردازش دیتابیس...</div>
    <div v-else-if="!matrixData.dates.length" class="text-xs text-gray-500 text-center bg-[#0b0f19] p-8 rounded-xl border border-white/5">
      داده‌ای برای نمایش وجود ندارد.
    </div>

    <div v-else class="overflow-x-auto custom-scrollbar bg-[#0b0f19] p-2 rounded-xl border border-white/5">
      <table class="w-full text-xs text-center whitespace-nowrap">
        <thead>
          <tr class="text-gray-500 font-bold">
            <th class="sticky left-0 bg-[#0b0f19] p-3">نام بازیکن</th>
            <th v-for="date in matrixData.dates" :key="date" class="p-3 min-w-[80px]">{{ date }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="player in matrixData.players" :key="player.id" class="border-t border-white/5">
            <td class="sticky left-0 bg-[#0b0f19] p-3 font-bold text-gray-200 text-right">{{ player.name }}</td>
            <td v-for="date in matrixData.dates" :key="date" class="p-3">
              <span v-if="player.records[date] === 'حاضر'" class="text-green-500 text-lg">✔</span>
              <span v-else-if="player.records[date] === 'غایب'" class="text-red-500 text-lg">✖</span>
              <span v-else class="text-gray-600">-</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api'; // <-- آدرس API

defineEmits(['showListView']);

const matrixData = ref({ players: [], dates: [] });
const loading = ref(true);

const processDataForMatrix = (archive) => {
  const players = {};
  const datesSet = new Set();
  archive.forEach(practice => {
    const dateKey = new Date(practice.date).toLocaleDateString('fa-IR', { month: '2-digit', day: '2-digit' });
    datesSet.add(dateKey);
    practice.attendances.forEach(att => {
      if (!players[att.player.id]) players[att.player.id] = { id: att.player.id, name: att.player.name, records: {} };
      players[att.player.id].records[dateKey] = att.status;
    });
  });
  return { players: Object.values(players), dates: Array.from(datesSet).sort() };
};

onMounted(async () => {
  try {
    const { data } = await api.get('/coach/attendance/archive');
    matrixData.value = processDataForMatrix(data);
  } catch (err) { console.error('خطا در پردازش ماتریس:', err); } 
  finally { loading.value = false; }
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { height: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #3b82f650; border-radius: 10px; }
</style>