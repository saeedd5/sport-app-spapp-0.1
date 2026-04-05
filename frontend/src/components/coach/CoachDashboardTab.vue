<!-- فایل: frontend/src/components/coach/CoachDashboardTab.vue -->
<template>
  <div class="space-y-6 animate-fade-in">
    
    <!-- 1. آمار کلی (کادر فنی و بازیکنان) -->
    <div class="grid grid-cols-2 gap-3">
      <div class="bg-[#111827]/80 p-4 rounded-xl border border-white/5 shadow-lg flex justify-between items-center">
        <div>
          <p class="text-xs text-gray-500 font-bold mb-1">بازیکنان</p>
          <p class="text-2xl font-black text-blue-400">{{ teamData?.players?.length || 0 }}</p>
        </div>
        <div class="w-10 h-10 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500">👥</div>
      </div>
      <div class="bg-[#111827]/80 p-4 rounded-xl border border-white/5 shadow-lg flex justify-between items-center">
        <div>
          <p class="text-xs text-gray-500 font-bold mb-1">کادر فنی</p>
          <p class="text-2xl font-black text-green-400">{{ teamData?.coaches?.length || 0 }}</p>
        </div>
        <div class="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center text-green-500">👔</div>
      </div>
    </div>

    <!-- 2. ستارگان ماه (گیمیفیکیشن) -->
    <div v-if="topPlayers && topPlayers.bestPlayer" class="bg-gradient-to-br from-[#1e293b] to-[#0f172a] border border-yellow-500/20 p-5 rounded-2xl shadow-[0_0_20px_rgba(234,179,8,0.05)]">
      <h2 class="text-sm font-bold text-yellow-400 mb-4 flex items-center gap-2">✨ ستارگان ماه تیم</h2>
      <div class="grid grid-cols-3 gap-2">
        <div class="bg-[#0b0f19] py-3 px-2 rounded-xl border-t border-yellow-400 text-center">
          <div class="text-xl mb-1">🏆</div>
          <p class="text-[9px] text-gray-500 font-bold uppercase truncate">ارزشمندترین</p>
          <h3 class="text-xs font-black text-gray-100 mt-1 truncate">{{ topPlayers.bestPlayer.name }}</h3>
        </div>
        <div class="bg-[#0b0f19] py-3 px-2 rounded-xl border-t border-red-500 text-center">
          <div class="text-xl mb-1">🔥</div>
          <p class="text-[9px] text-gray-500 font-bold uppercase truncate">پرتلاش‌ترین</p>
          <h3 class="text-xs font-black text-gray-100 mt-1 truncate">{{ topPlayers.hardestWorker.name }}</h3>
        </div>
        <div class="bg-[#0b0f19] py-3 px-2 rounded-xl border-t border-blue-500 text-center">
          <div class="text-xl mb-1">⏰</div>
          <p class="text-[9px] text-gray-500 font-bold uppercase truncate">منظم‌ترین</p>
          <h3 class="text-xs font-black text-gray-100 mt-1 truncate">{{ topPlayers.mostDisciplined.name }}</h3>
        </div>
      </div>
    </div>

    <!-- 3. لیست تمرین‌های پیش‌رو -->
    <div class="space-y-4">
      <h2 class="text-sm font-bold text-gray-300 ml-1 flex items-center gap-2">🗓 برنامه تمرینات آینده</h2>
      
      <div v-if="loadingPractices" class="text-xs text-gray-500 animate-pulse bg-[#111827]/50 p-4 rounded-xl border border-white/5 text-center">
        در حال بررسی برنامه تمرین...
      </div>
      
      <div v-else-if="upcomingPractices.length === 0" class="text-xs text-center text-gray-500 bg-[#0b0f19] p-6 rounded-xl border border-white/5">
        در حال حاضر تمرین برنامه‌ریزی شده‌ای وجود ندارد.
      </div>

      <!-- رندر کارت‌های تمرین با گوش دادن به رویدادها -->
      <div v-else class="space-y-4">
        <PracticeCard
          v-for="practice in upcomingPractices"
          :key="practice.id"
          :practice="practice"
          @openAttendance="handleOpenAttendance"
          @editPractice="handleEdit"
          @deletePractice="handleDelete"
        />
      </div>
    </div>

    <!-- 4. کامپوننت مودال حضور غیاب -->
    <AttendanceModal 
      v-if="isModalOpen" 
      :isVisible="isModalOpen" 
      :practice="selectedPractice" 
      :players="teamData?.players"
      @close="isModalOpen = false" 
      @saved="onAttendanceSaved"
    />

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api'; // دقت کنید مسیر API بر اساس پوشه‌بندی شما درست باشد
import PracticeCard from './PracticeCard.vue';
import AttendanceModal from './AttendanceModal.vue';

// دریافت دیتای تیم از کامپوننت پدر (CoachPanel)
const props = defineProps({
  teamData: { type: Object, required: true },
  topPlayers: { type: Object, default: () => ({}) }
});

// تعریف رویدادی که به پدر می‌فرستیم (برای تب ویرایش)
const emit = defineEmits(['edit-practice-request']);

// State های داخلی تب
const upcomingPractices = ref([]);
const loadingPractices = ref(true);

// State های مودال حضور غیاب
const isModalOpen = ref(false);
const selectedPractice = ref(null);

// توابع دریافت داده
const fetchPractices = async () => {
  loadingPractices.value = true;
  try {
    const { data } = await api.get('/team/practices');
    upcomingPractices.value = data;
  } catch (err) {
    console.error("خطا در دریافت تمرینات:", err);
  } finally {
    loadingPractices.value = false;
  }
};

// توابع مدیریت رویدادهای PracticeCard
const handleOpenAttendance = (practice) => {
  selectedPractice.value = practice;
  isModalOpen.value = true;
};

const handleEdit = (id) => {
  emit('edit-practice-request', id);
};

const handleDelete = async (id) => {
  if (confirm('آیا از حذف این تمرین اطمینان دارید؟ این عمل غیرقابل بازگشت است.')) {
    try {
      await api.delete(`/coach/practice/${id}`);
      // حذف موفقیت آمیز بود، لیست را دوباره از سرور می‌گیریم
      await fetchPractices();
    } catch (err) {
      alert('خطا در حذف تمرین');
      console.error(err);
    }
  }
};

// وقتی مودال حضور غیاب با موفقیت ذخیره شد
const onAttendanceSaved = async () => {
  isModalOpen.value = false;
  selectedPractice.value = null;
  // لیست تمرینات را رفرش میکنیم تا تمرین انجام شده ناپدید شود
  await fetchPractices();
};

// اجرا هنگام باز شدن تب
onMounted(() => {
  fetchPractices();
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>