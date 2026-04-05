<!-- فایل: frontend/src/components/coach/CoachAttendanceTab.vue -->
<template>
  <div class="space-y-6 animate-fade-in">
    
    <!-- هدر تب -->
    <div class="flex justify-between items-center bg-[#111827]/80 p-4 rounded-xl border border-white/5 shadow-lg">
      <h2 class="text-sm font-bold text-gray-200 flex items-center gap-2">
        <span class="text-blue-400">📋</span> 
        {{ viewMode === 'list' ? 'آرشیو حضور و غیاب' : 'دیتابیس جامع حضور و غیاب' }}
      </h2>
      
      <!-- دکمه جابجایی بین نماها -->
      <button 
        @click="toggleView" 
        class="bg-blue-600/10 text-blue-400 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-blue-500/20 hover:bg-blue-600/20 transition-all flex items-center gap-1"
      >
        <span v-if="viewMode === 'list'">📊 نمایش دیتابیس کلی</span>
        <span v-else>📄 بازگشت به لیست آرشیو</span>
      </button>
    </div>

    <!-- لودینگ مشترک -->
    <div v-if="loading" class="text-xs text-gray-500 text-center py-10 animate-pulse bg-[#0b0f19] rounded-xl border border-white/5">
      در حال پردازش اطلاعات حضور و غیاب...
    </div>

    <!-- حالت بدون داده -->
    <div v-else-if="archive.length === 0" class="text-xs text-gray-500 text-center bg-[#0b0f19] p-8 rounded-xl border border-white/5">
      هنوز هیچ حضور و غیابی توسط شما ثبت نشده است.
    </div>

    <div v-else>
      <!-- ============================================== -->
      <!-- نمای 1: لیست آرشیو (List View) -->
      <!-- ============================================== -->
      <div v-if="viewMode === 'list'" class="space-y-3">
        <div v-for="practice in archive" :key="practice.id" class="bg-[#111827]/80 p-4 rounded-xl border border-white/5 hover:border-blue-500/20 transition-colors">
          <div class="flex justify-between items-center mb-3">
            <span class="font-bold text-xs text-gray-200">تمرین مورخ {{ new Date(practice.date).toLocaleDateString('fa-IR') }}</span>
            <div class="flex gap-3 text-[10px]">
              <span class="bg-green-500/10 text-green-400 px-2 py-1 rounded border border-green-500/20 font-bold">حاضر: {{ countStatus(practice.attendances, 'حاضر') }}</span>
              <span class="bg-red-500/10 text-red-400 px-2 py-1 rounded border border-red-500/20 font-bold">غایب: {{ countStatus(practice.attendances, 'غایب') }}</span>
            </div>
          </div>
          <div class="text-[10px] text-gray-400 border-t border-white/5 pt-2 flex items-center gap-1">
            <span class="text-blue-500">🎯</span> محوریت: {{ practice.focus.join('، ') }}
          </div>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- نمای 2: دیتابیس ماتریسی (Database View) -->
      <!-- ============================================== -->
      <div v-if="viewMode === 'database'" class="overflow-x-auto custom-scrollbar bg-[#0b0f19] p-2 rounded-xl border border-white/5 shadow-inner">
        <table class="w-full text-[10px] text-center whitespace-nowrap">
          <thead>
            <tr class="text-gray-400 font-bold border-b border-white/10">
              <th class="sticky left-0 bg-[#0b0f19] p-3 text-right z-10 shadow-[2px_0_5px_rgba(0,0,0,0.5)]">نام بازیکن</th>
              <th v-for="date in matrixData.dates" :key="date" class="p-3 min-w-[70px]">{{ date }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="player in matrixData.players" :key="player.id" class="border-b border-white/5 hover:bg-white/5 transition-colors">
              <td class="sticky left-0 bg-[#0b0f19] p-3 font-bold text-gray-200 text-right z-10 shadow-[2px_0_5px_rgba(0,0,0,0.5)]">{{ player.name }}</td>
              <td v-for="date in matrixData.dates" :key="date" class="p-3">
                <span v-if="player.records[date] === 'حاضر'" class="text-green-500 text-sm">✔</span>
                <span v-else-if="player.records[date] === 'غایب'" class="text-red-500 text-sm">✖</span>
                <span v-else class="text-gray-600">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../../api'; // مطمئن شوید مسیر API درست است

const archive = ref([]);
const loading = ref(true);
const viewMode = ref('list'); // حالت پیش‌فرض: لیست

// جابجایی بین دو نما
const toggleView = () => {
  viewMode.value = viewMode.value === 'list' ? 'database' : 'list';
};

// شمارش تعداد حاضرین و غایبین برای یک تمرین خاص
const countStatus = (attendances, status) => {
  return attendances.filter(a => a.status === status).length;
};

// دریافت داده‌ها از بک‌اند
const fetchArchive = async () => {
  loading.value = true;
  try {
    // این همان API است که در قدم‌های قبلی در بک‌اند ساختیم
    const { data } = await api.get('/coach/attendance/archive');
    archive.value = data;
  } catch (err) {
    console.error('خطا در دریافت آرشیو حضور و غیاب:', err);
  } finally {
    loading.value = false;
  }
};

// --- پردازش داده‌ها برای جدول ماتریسی (فقط زمانی که نیاز باشد محاسبه می‌شود) ---
const matrixData = computed(() => {
  if (archive.value.length === 0) return { players: [], dates: [] };

  const playersObj = {};
  const datesSet = new Set();

  archive.value.forEach(practice => {
    // فرمت کردن تاریخ برای ستون‌های جدول (مثلا: 10/12)
    const dateObj = new Date(practice.date);
    const dateKey = dateObj.toLocaleDateString('fa-IR', { month: '2-digit', day: '2-digit' });
    datesSet.add(dateKey);

    practice.attendances.forEach(att => {
      if (!playersObj[att.player.id]) {
        playersObj[att.player.id] = { id: att.player.id, name: att.player.name, records: {} };
      }
      playersObj[att.player.id].records[dateKey] = att.status;
    });
  });

  return {
    players: Object.values(playersObj),
    dates: Array.from(datesSet).sort() // تاریخ‌ها را مرتب می‌کنیم
  };
});

onMounted(() => {
  fetchArchive();
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { height: 6px; }
.custom-scrollbar::-webkit-scrollbar-track { background: #0b0f19; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #3b82f650; border-radius: 10px; }
.animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
</style>