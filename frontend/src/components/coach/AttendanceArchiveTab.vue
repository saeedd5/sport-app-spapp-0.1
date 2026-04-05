<!-- فایل: frontend/src/components/coach/AttendanceArchiveTab.vue -->
<template>
  <div class="space-y-6 animate-fade-in">
    <div class="flex justify-between items-center">
      <h2 class="text-sm font-bold text-gray-300 ml-1">آرشیو حضور و غیاب</h2>
      <button @click="$emit('showDatabaseView')" class="bg-blue-600/10 text-blue-400 text-xs font-bold px-4 py-2 rounded-lg border border-blue-500/20 hover:bg-blue-600/20">
        نمایش دیتابیس کلی
      </button>
    </div>

    <div v-if="loading" class="text-xs text-gray-500 text-center py-10 animate-pulse">در حال بارگذاری آرشیو...</div>
    <div v-else-if="archive.length === 0" class="text-xs text-gray-500 text-center bg-[#0b0f19] p-8 rounded-xl border border-white/5">
      هنوز هیچ حضور و غیابی ثبت نشده است.
    </div>

    <div v-else class="space-y-3">
      <div v-for="practice in archive" :key="practice.id" class="bg-[#111827]/80 p-4 rounded-xl border border-white/5">
        <div class="flex justify-between items-center mb-3">
          <span class="font-bold text-sm text-gray-200">تمرین مورخ {{ new Date(practice.date).toLocaleDateString('fa-IR') }}</span>
          <div class="flex gap-4 text-xs">
            <span class="text-green-400 font-bold">حاضر: {{ countStatus(practice.attendances, 'حاضر') }}</span>
            <span class="text-red-400 font-bold">غایب: {{ countStatus(practice.attendances, 'غایب') }}</span>
          </div>
        </div>
        <div class="text-xs text-gray-400 border-t border-white/5 pt-2">
          موضوع تمرین: {{ practice.focus.join('، ') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api'; // <-- آدرس API بر اساس پوشه بندی شما

defineEmits(['showDatabaseView']);

const archive = ref([]);
const loading = ref(true);

const fetchArchive = async () => {
  try {
    const { data } = await api.get('/coach/attendance/archive');
    archive.value = data;
  } catch (err) { console.error('خطا در دریافت آرشیو حضور و غیاب:', err); } 
  finally { loading.value = false; }
};

const countStatus = (attendances, status) => {
  return attendances.filter(a => a.status === status).length;
};

onMounted(fetchArchive);
</script>