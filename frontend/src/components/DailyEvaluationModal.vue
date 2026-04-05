<!-- فایل: frontend/src/components/DailyEvaluationModal.vue -->
<template>
  <div v-if="isVisible" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div class="bg-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
      
      <div class="bg-indigo-600 text-white p-4 flex justify-between items-center">
        <h3 class="font-bold text-lg">ارزیابی روزانه: {{ player?.name }}</h3>
        <button @click="close" class="text-white hover:text-gray-200 text-2xl">&times;</button>
      </div>

      <div class="p-6 overflow-y-auto flex-1 space-y-6 bg-gray-50">
        <!-- کارت ۱: تعهد -->
        <div class="bg-white p-5 rounded-lg shadow-sm border">
          <h4 class="font-bold text-gray-800 mb-4 border-b pb-2">🎯 تعهد و رفتار تمرینی</h4>
          <div class="space-y-4">
            <div>
              <label class="flex justify-between text-sm font-medium text-gray-700 mb-1"><span>تمرکز در تمرین و دیسیپلین</span><span class="font-bold text-indigo-600">{{ form.focus }}</span></label>
              <input v-model="form.focus" type="range" min="1" max="5" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
            </div>
            <div>
              <label class="flex justify-between text-sm font-medium text-gray-700 mb-1"><span>تلاش و شدت تمرین (Work Rate)</span><span class="font-bold text-indigo-600">{{ form.workRate }}</span></label>
              <input v-model="form.workRate" type="range" min="1" max="5" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
            </div>
          </div>
        </div>
        <!-- کارت ۲: کیفیت تمرین -->
        <div class="bg-white p-5 rounded-lg shadow-sm border">
            <h4 class="font-bold text-gray-800 mb-4 border-b pb-2">⚽ کیفیت تمرین</h4>
            <div class="space-y-4">
              <div>
                <label class="flex justify-between text-sm font-medium text-gray-700 mb-1"><span>کیفیت تکنیکی (پاس و کنترل)</span><span class="font-bold text-indigo-600">{{ form.techQuality }}</span></label>
                <input v-model="form.techQuality" type="range" min="1" max="5" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
              </div>
              <div>
                <label class="flex justify-between text-sm font-medium text-gray-700 mb-1"><span>تصمیم‌گیری و درک تمرین</span><span class="font-bold text-indigo-600">{{ form.decision }}</span></label>
                <input v-model="form.decision" type="range" min="1" max="5" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
              </div>
              <div>
                <label class="flex justify-between text-sm font-medium text-gray-700 mb-1"><span>شدت و درگیری در تمرین</span><span class="font-bold text-indigo-600">{{ form.intensity }}</span></label>
                <input v-model="form.intensity" type="range" min="1" max="5" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600">
              </div>
            </div>
          </div>
        <!-- کارت ۳: وضعیت جسمی -->
        <div class="bg-white p-5 rounded-lg shadow-sm border">
            <h4 class="font-bold text-gray-800 mb-4 border-b pb-2">🩺 وضعیت جسمی روز</h4>
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">سطح انرژی (خستگی)</label>
              <div class="flex gap-2">
                <button @click="form.fatigue = 'سرحال'" :class="form.fatigue === 'سرحال' ? 'bg-green-500 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'" class="flex-1 py-2 border rounded-md transition text-sm flex flex-col items-center"><span class="text-xl mb-1">😄</span> سرحال</button>
                <button @click="form.fatigue = 'معمولی'" :class="form.fatigue === 'معمولی' ? 'bg-blue-500 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'" class="flex-1 py-2 border rounded-md transition text-sm flex flex-col items-center"><span class="text-xl mb-1">🙂</span> معمولی</button>
                <button @click="form.fatigue = 'خسته'" :class="form.fatigue === 'خسته' ? 'bg-orange-500 text-white border-orange-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'" class="flex-1 py-2 border rounded-md transition text-sm flex flex-col items-center"><span class="text-xl mb-1">😓</span> خسته</button>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">وضعیت مصدومیت</label>
              <div class="flex bg-gray-100 p-1 rounded-lg">
                <button @click="form.injury = 'ندارد'" :class="form.injury === 'ندارد' ? 'bg-white shadow text-gray-800 font-bold' : 'text-gray-500'" class="flex-1 py-1.5 text-sm rounded-md transition">ندارد</button>
                <button @click="form.injury = 'جزئی'" :class="form.injury === 'جزئی' ? 'bg-white shadow text-yellow-600 font-bold' : 'text-gray-500'" class="flex-1 py-1.5 text-sm rounded-md transition">جزئی</button>
                <button @click="form.injury = 'بررسی'" :class="form.injury === 'بررسی' ? 'bg-white shadow text-red-600 font-bold' : 'text-gray-500'" class="flex-1 py-1.5 text-sm rounded-md transition">نیاز به بررسی</button>
              </div>
            </div>
        </div>
      </div>

      <div class="bg-white p-4 border-t flex gap-2">
        <button @click="submit" :disabled="submitting" class="flex-1 bg-green-500 text-white py-2 rounded-lg font-bold hover:bg-green-600 transition disabled:bg-gray-400">
          {{ submitting ? 'در حال ثبت...' : 'ثبت نهایی اطلاعات' }}
        </button>
        <button @click="close" class="px-6 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition">انصراف</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import api from '../api';

const props = defineProps({
  player: { type: Object, required: true },
  isVisible: { type: Boolean, default: false }
});

const emit = defineEmits(['close']);

const submitting = ref(false);
const form = reactive({
  focus: 3, workRate: 3, techQuality: 3, decision: 3, intensity: 3,
  fatigue: 'معمولی', injury: 'ندارد'
});

const close = () => {
  emit('close');
};

const submit = async () => {
  submitting.value = true;
  try {
    const payload = { playerId: props.player.id, ...form };
    await api.post('/coach/evaluate/daily', payload);
    alert('✅ اطلاعات بازیکن با موفقیت ثبت شد!');
    close();
  } catch (err) {
    alert('❌ خطا در ثبت اطلاعات!');
  } finally {
    submitting.value = false;
  }
};
</script>