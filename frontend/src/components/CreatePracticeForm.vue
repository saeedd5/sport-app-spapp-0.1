<!-- فایل: frontend/src/components/coach/CreatePracticeForm.vue -->
<template>
  <div class="bg-[#111827]/80 p-5 rounded-2xl border border-white/5 shadow-lg">
    <div v-if="loadingInitialData" class="text-center text-xs text-gray-500 p-10 animate-pulse">در حال بارگذاری اطلاعات تمرین...</div>
    <div v-else class="space-y-5">
      
      <!-- ================= بخش جدید انتخاب روز (بدون تقویم) ================= -->
      <div>
        <label class="block text-[10px] text-gray-500 mb-2 flex justify-between items-center">
          <span>📅 انتخاب روز تمرین</span>
          <span class="text-blue-400 font-bold">{{ selectedJalaliDateText }}</span>
        </label>
        
        <!-- دکمه‌های سریع فردا و پس‌فردا -->
<!-- دکمه‌های سریع: امروز، فردا و پس‌فردا -->
      <div class="flex gap-2 mb-2">
        <button 
          @click="selectDate(0)" 
          :class="selectedOffset === 0 ? 'bg-green-600 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-[#0b0f19] text-gray-400 hover:bg-white/5 border border-white/5'" 
          class="flex-1 py-2.5 text-xs font-bold rounded-xl transition-all">
          امروز
        </button>
        <button 
          @click="selectDate(1)" 
          :class="selectedOffset === 1 ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-[#0b0f19] text-gray-400 hover:bg-white/5 border border-white/5'" 
          class="flex-1 py-2.5 text-xs font-bold rounded-xl transition-all">
          فردا
        </button>
        <button 
          @click="selectDate(2)" 
          :class="selectedOffset === 2 ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-[#0b0f19] text-gray-400 hover:bg-white/5 border border-white/5'" 
          class="flex-1 py-2.5 text-xs font-bold rounded-xl transition-all">
          پس‌فردا
        </button>
      </div>

        <!-- لیست اسکرول‌شونده 40 روز آینده -->
        <div class="flex overflow-x-auto gap-2 pb-2 custom-scrollbar snap-x">
          <button 
            v-for="day in upcomingDays" 
            :key="day.offset"
            @click="selectDate(day.offset)"
            :class="selectedOffset === day.offset ? 'bg-blue-600/20 border-blue-500/50 text-blue-400' : 'bg-[#0b0f19] border-white/5 text-gray-500 hover:bg-white/5 hover:text-gray-300'"
            class="flex-shrink-0 flex flex-col items-center justify-center min-w-[70px] py-2 rounded-lg border transition-colors snap-center"
          >
            <span class="text-[9px] mb-1 opacity-70">{{ day.dayName }}</span>
            <span class="text-xs font-bold">{{ day.dayNumber }}</span>
            <span class="text-[9px] mt-0.5 opacity-70">{{ day.monthName }}</span>
          </button>
        </div>
      </div>
      <!-- ================================================================== -->
      
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-[10px] text-gray-500 mb-1">⏰ ساعت شروع</label>
          <button @click="isTimePickerOpen = true" class="w-full bg-[#0b0f19] p-3 border border-white/5 text-sm rounded-xl text-gray-200 text-center font-bold shadow-inner">
            {{ form.startTime || 'انتخاب ساعت' }}
          </button>
          <!-- پاپ آپ انتخاب ساعت (حفظ شده از قبل) -->
          <date-picker v-model="form.startTime" :is-open.sync="isTimePickerOpen" type="time" format="HH:mm" display-format="HH:mm" simple auto-submit />
        </div>
        <div>
          <label class="block text-[10px] text-gray-500 mb-1">⏱ مدت تمرین</label>
          <select v-model="form.duration" class="w-full bg-[#0b0f19] p-3 border border-white/5 text-sm rounded-xl text-gray-200 shadow-inner outline-none appearance-none">
            <option v-for="d in [45, 60, 75, 90, 105, 120]" :key="d" :value="d">{{d}} دقیقه</option>
          </select>
        </div>
      </div>
      
      <div>
        <label class="block text-[10px] text-gray-500 mb-1">📍 محل تمرین</label>
        <select v-model="form.location" class="w-full bg-[#0b0f19] p-3 border border-white/5 text-sm rounded-xl text-gray-200 shadow-inner outline-none appearance-none">
          <option v-for="loc in ['زمین اصلی', 'زمین دوم', 'سالن سرپوشیده', 'سالن بدنسازی', 'استخر/ریکاوری', 'سایر']" :key="loc" :value="loc">{{loc}}</option>
        </select>
      </div>
      
      <div>
        <label class="block text-[10px] text-gray-500 mb-2">🎯 محوریت و اهداف تمرین</label>
        <div class="flex flex-wrap gap-2 p-3 bg-[#0b0f19] border border-white/5 rounded-xl shadow-inner">
          <button 
            v-for="f in focusOptions" 
            :key="f" 
            @click="toggleFocus(f)" 
            class="px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border"
            :class="form.focus.includes(f) ? 'bg-blue-600 border-blue-500 text-white shadow-[0_0_10px_rgba(37,99,235,0.3)]' : 'bg-[#111827] border-white/5 text-gray-400 hover:text-gray-200 hover:bg-[#1e293b]'"
          >
            {{f}}
          </button>
        </div>
      </div>
      
      <div>
        <label class="block text-[10px] text-gray-500 mb-1">📝 یادداشت مربی (اختیاری)</label>
        <textarea v-model="form.notes" rows="2" class="w-full bg-[#0b0f19] p-3 border border-white/5 text-xs rounded-xl text-gray-200 shadow-inner outline-none focus:border-blue-500/50 transition-colors" placeholder="نکته‌ای برای بازیکنان بنویسید..."></textarea>
      </div>

      <button @click="submitPractice" :disabled="submitting" class="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 text-sm rounded-xl font-bold shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:from-blue-500 hover:to-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2">
        <span v-if="submitting">
          <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        </span>
        <span v-if="props.editPracticeId">{{ submitting ? 'در حال بروزرسانی...' : '💾 بروزرسانی اطلاعات تمرین' }}</span>
        <span v-else>{{ submitting ? 'در حال ثبت...' : '➕ ثبت نهایی و اطلاع‌رسانی' }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch, computed, onMounted } from 'vue';
import DatePicker from 'vue3-persian-datetime-picker'; // فقط برای انتخاب ساعت باقی مانده
import { format as formatJalali } from 'date-fns-jalali';
import { addDays, format, differenceInDays, startOfDay } from 'date-fns';
import api from '../api';

const props = defineProps({ editPracticeId: Number });
const emit = defineEmits(['practiceCreated', 'practiceUpdated']);

const submitting = ref(false);
const loadingInitialData = ref(false);
const focusOptions = ['تکنیک', 'تاکتیک', 'بدنسازی', 'بازی درون تیمی', 'شوت‌زنی', 'پاسکاری', 'دفاع تیمی', 'حمله تیمی', 'ریکاوری', 'آمادگی ذهنی'];

const isTimePickerOpen = ref(false);

// ---- منطق تولید لیست 40 روز آینده ----
const upcomingDays = ref([]);
const selectedOffset = ref(0); // دیفالت: 1 یعنی فردا

const generateUpcomingDays = () => {
  const today = startOfDay(new Date());
  const days = [];
  // از 3 روز بعد تا 40 روز آینده (چون فردا و پس‌فردا دکمه جدا دارند)
  for (let i = 3; i <= 40; i++) {
    const targetDate = addDays(today, i);
    days.push({
      offset: i,
      dayName: formatJalali(targetDate, 'EEEE'),   // مثال: دوشنبه
      dayNumber: formatJalali(targetDate, 'd'),    // مثال: ۱۷
      monthName: formatJalali(targetDate, 'MMMM')  // مثال: فروردین
    });
  }
  upcomingDays.value = days;
};

// ---- فرم ----
const getInitialForm = () => {
  const now = new Date();
  return {
    date: format(now, 'yyyy-MM-dd'),
    startTime: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    duration: 90,
    location: 'زمین اصلی',
    focus: [],
    notes: ''
  };
};

const form = reactive(getInitialForm());

// نمایش متنی تاریخ انتخاب شده (مثال: دوشنبه، ۱۷ فروردین ۱۴۰۵)
const selectedJalaliDateText = computed(() => {
  if (!form.date) return '';
  const [y, m, d] = form.date.split('-');
  return formatJalali(new Date(y, m - 1, d), 'EEEE, d MMMM yyyy');
});

// انتخاب تاریخ با کلیک روی آیتم‌های لیست یا دکمه‌های فردا/پس‌فردا
const selectDate = (offsetDays) => {
  selectedOffset.value = offsetDays;
  form.date = format(addDays(startOfDay(new Date()), offsetDays), 'yyyy-MM-dd');
};

const toggleFocus = (item) => { 
  const i = form.focus.indexOf(item); 
  i > -1 ? form.focus.splice(i, 1) : form.focus.push(item); 
};

// دریافت اطلاعات برای ویرایش
watch(() => props.editPracticeId, async (newId) => {
  if (newId) {
    loadingInitialData.value = true;
    try {
      const { data } = await api.get(`/coach/practice/${newId}`);
      
      const practiceDate = new Date(data.date);
      form.date = format(practiceDate, 'yyyy-MM-dd');
      form.startTime = data.startTime;
      form.duration = data.duration;
      form.location = data.location;
      form.focus = data.focus || [];
      form.notes = data.notes || '';
      
      // محاسبه offset برای روشن کردن دکمه درست در UI
      const diffDays = differenceInDays(startOfDay(practiceDate), startOfDay(new Date()));
      selectedOffset.value = diffDays >= 0 ? diffDays : -1; // اگر گذشته بود دکمه‌ای روشن نشود
      
    } catch (err) { alert('خطا در دریافت اطلاعات تمرین'); } 
    finally { loadingInitialData.value = false; }
  } else {
    Object.assign(form, getInitialForm());
    selectedOffset.value = 1; // ریست به فردا
  }
}, { immediate: true });

onMounted(() => {
  generateUpcomingDays();
});

const submitPractice = async () => {
  submitting.value = true;
  try {
    if (props.editPracticeId) {
      await api.put(`/coach/practice/${props.editPracticeId}`, form);
      alert('✅ تمرین با موفقیت بروزرسانی شد.');
      emit('practiceUpdated');
    } else {
      await api.post('/coach/practice', form);
      alert('✅ تمرین جدید در سیستم ثبت شد.');
      emit('practiceCreated');
    }
  } catch (err) { alert(err.response?.data?.message || 'خطا در ثبت اطلاعات'); } 
  finally { submitting.value = false; }
};
</script>

<style scoped>
/* پنهان کردن اسکرول بار افقی برای زیبایی بیشتر */
.custom-scrollbar::-webkit-scrollbar { display: none; }
.custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

/* استایل دارک برای تقویم */
.vpd-input-group, .vpd-input-group input { display: none; }
.vpd-wrapper {
  position: fixed !important;
  inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(5px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
}
.vpd-main {
  background: #111827;
  border: 1px solid #3b82f640;
  border-radius: 1rem;
  box-shadow: 0 0 30px rgba(59,130,246,0.2);
}
.vpd-header, .vpd-actions { background: #0b0f19; }
.vpd-header-title, .vpd-day-name, .vpd-day-text { color: #d1d5db; }
.vpd-day-text--today { color: #3b82f6 !important; font-weight: bold; }
.vpd-day-text--selected { background: #3b82f6 !important; color: white !important; }
</style>