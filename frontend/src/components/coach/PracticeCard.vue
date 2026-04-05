<!-- فایل: frontend/src/components/coach/PracticeCard.vue -->
<template>
  <div class="bg-[#0b0f19] border border-blue-500/20 rounded-2xl shadow-[0_0_40px_rgba(59,130,246,0.05)] overflow-hidden relative group transition-all hover:border-blue-500/40">
    
    <!-- هدر کارت: عنوان و آیکون‌های مدیریتی -->
    <div class="flex justify-between items-center p-4 border-b border-white/5 bg-white/[0.02]">
      <div class="flex items-center gap-2">
        <span class="text-blue-400 text-lg">🗓</span>
        <h2 class="text-xs font-bold text-gray-200 tracking-tight">تمرین برنامه‌ریزی شده</h2>
      </div>
      
      <!-- آیکون‌های ادیت و دلیت (اصلاح شده) -->
      <div class="flex gap-2">
        <button @click="$emit('editPractice', practice.id)" class="w-8 h-8 flex items-center justify-center bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 rounded-lg transition-all border border-yellow-500/20" title="ویرایش">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
        </button>
        <button @click="$emit('deletePractice', practice.id)" class="w-8 h-8 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-all border border-red-500/20" title="حذف">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
        </button>
      </div>
    </div>

    <div class="p-5 space-y-5">
      
      <!-- جزئیات زمان و مکان (باکس‌های ریز و شیک) -->
      <div class="grid grid-cols-2 gap-2">
        <div class="bg-[#111827] p-2.5 rounded-xl border border-white/5">
          <span class="block text-[9px] text-gray-500 mb-1">تاریخ و ساعت شروع</span>
          <span class="text-[11px] font-bold text-gray-200">{{ jalaliDate }} <span class="text-blue-400 mx-1">|</span> {{ practice.startTime }}</span>
        </div>
        <div class="bg-[#111827] p-2.5 rounded-xl border border-white/5">
          <span class="block text-[9px] text-gray-500 mb-1">مدت و محل تمرین</span>
          <span class="text-[11px] font-bold text-gray-200">{{ practice.duration }} دقیقه <span class="text-blue-400 mx-1">|</span> {{ practice.location }}</span>
        </div>
      </div>

      <!-- محوریت تمرین (Chips) -->
      <div v-if="practice.focus?.length" class="flex flex-wrap gap-1.5">
        <span v-for="f in practice.focus" :key="f" class="bg-blue-500/5 border border-blue-500/20 text-blue-400 text-[9px] font-bold px-2.5 py-1 rounded-md">
          # {{ f }}
        </span>
      </div>

      <!-- پیام مربی (بخش بسیار مهم و تو چشم) -->
      <div v-if="practice.notes" class="bg-blue-500/10 border-r-4 border-blue-500 p-3 rounded-l-xl">
        <span class="block text-[10px] text-blue-400 font-bold mb-1 uppercase tracking-wider">یادداشت مربی:</span>
        <p class="text-xs text-gray-200 leading-relaxed italic">"{{ practice.notes }}"</p>
      </div>

      <!-- تایمر معکوس (ریز و فشرده در یک خط) -->
      <div class="flex items-center justify-between px-1">
        <span class="text-[10px] text-gray-500">زمان باقی‌مانده:</span>
        <div v-if="timeLeft > 0" class="flex items-center gap-1.5 font-mono text-sm font-black text-blue-400" dir="ltr">
          <span>{{ countdown.days }}d</span>
          <span class="text-gray-700">:</span>
          <span>{{ countdown.hours }}h</span>
          <span class="text-gray-700">:</span>
          <span>{{ countdown.minutes }}m</span>
          <span class="text-gray-700">:</span>
          <span class="text-white w-5 inline-block text-center">{{ countdown.seconds }}s</span>
        </div>
        <div v-else class="text-green-500 font-bold text-[11px] animate-pulse">زمان تمرین فرا رسیده است</div>
      </div>

      <!-- دکمه حضور غیاب داینامیک -->
      <button 
        @click="$emit('openAttendance', practice)" 
        :disabled="!isAttendanceActive"
        class="w-full py-3.5 rounded-xl font-bold text-xs transition-all duration-300 flex justify-center items-center gap-2 border"
        :class="isAttendanceActive 
          ? 'bg-green-600 hover:bg-green-500 text-white border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]' 
          : 'bg-[#1e293b]/50 text-gray-500 border-white/5 cursor-not-allowed'"
      >
        <span v-if="!isAttendanceActive">📋 حضورغیاب (فعال شدن ۲۰ دقیقه قبل تمرین)</span>
        <span v-else class="flex items-center gap-2">
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          شروع حضور غیاب
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { format as formatJalali } from 'date-fns-jalali';

const props = defineProps({ practice: Object });
const emit = defineEmits(['openAttendance', 'editPractice', 'deletePractice']);

const countdown = ref({ days: '0', hours: '00', minutes: '00', seconds: '00' });
const timeLeft = ref(0);
const isAttendanceActive = ref(false);
let timerInterval = null;

// محاسبه تاریخ و ساعت دقیق تمرین
const practiceDateTime = computed(() => new Date(props.practice.date));
const jalaliDate = computed(() => formatJalali(practiceDateTime.value, 'yyyy/MM/dd'));

const updateCountdown = () => {
  const diff = practiceDateTime.value.getTime() - new Date().getTime();
  timeLeft.value = diff;

  if (diff <= 0) {
    // تمرین شروع شده؛ دکمه تا پایان مدت تمرین فعال بماند
    const endTime = new Date(practiceDateTime.value.getTime() + props.practice.duration * 60000);
    isAttendanceActive.value = new Date() <= endTime;
    countdown.value = { days: '0', hours: '00', minutes: '00', seconds: '00' };
    return;
  }
  
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diff % (1000 * 60)) / 1000);

  countdown.value = {
    days: String(d),
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0')
  };
  
  // فعال شدن در ۲۰ دقیقه (۱,۲۰۰,۰۰۰ میلی‌ثانیه) قبل از تمرین
  isAttendanceActive.value = diff <= 20 * 60 * 1000;
};

onMounted(() => {
  updateCountdown();
  timerInterval = setInterval(updateCountdown, 1000);
});

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval);
});
</script>

<style scoped>
/* انیمیشن ورود کارت */
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>