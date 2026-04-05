<!-- فایل: frontend/src/components/ArchiveViewerModal.vue -->
<template>
  <div v-if="isVisible" class="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-2 md:p-6">
    <div class="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
      
      <div class="bg-gray-700 text-white p-4 flex justify-between items-center">
        <div>
          <h3 class="font-bold text-lg">جزئیات ارزیابی برای: {{ evaluation.player.name }}</h3>
          <p class="text-xs text-gray-300">ثبت شده در تاریخ: {{ new Date(evaluation.createdAt).toLocaleDateString('fa-IR') }}</p>
        </div>
        <button @click="$emit('close')" class="text-white hover:text-red-300 text-3xl transition">&times;</button>
      </div>

      <div class="p-6 overflow-y-auto flex-1 space-y-6 bg-gray-50">
        <!-- نمایش ارزیابی روزانه -->
        <div v-if="type === 'daily'" class="space-y-4">
          <div v-for="item in dailyData" :key="item.label" class="bg-white p-4 rounded-lg shadow-sm border">
            <span class="text-sm text-gray-500">{{ item.label }}:</span>
            <span class="font-bold text-lg text-indigo-700 block mt-1">{{ item.value }}</span>
          </div>
        </div>

        <!-- نمایش ارزیابی ماهانه -->
        <div v-if="type === 'monthly'" class="space-y-4">
          <div class="bg-white p-4 rounded-lg shadow-sm border">
            <h4 class="font-bold text-blue-800 mb-2 border-b pb-2">📈 جمع‌بندی</h4>
            <div class="grid grid-cols-2 gap-2 text-sm">
                <p><strong>روند پیشرفت:</strong> {{ evaluation.sumProgress }}</p>
                <p><strong>نقاط قوت:</strong> {{ evaluation.sumStrengths }}</p>
                <p><strong>موارد بهبود:</strong> {{ evaluation.sumImprovements }}</p>
                <p><strong>تمرکز ماه آینده:</strong> {{ evaluation.sumNextFocus.join('، ') }}</p>
            </div>
          </div>
          <!-- می‌توانید سایر بخش‌ها را هم به همین شکل اضافه کنید -->
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  evaluation: { type: Object, required: true },
  type: { type: String, required: true, validator: (value) => ['daily', 'monthly'].includes(value) },
  isVisible: { type: Boolean, default: false }
});

defineEmits(['close']);

// تبدیل داده‌های روزانه به فرمت نمایشی
const dailyData = computed(() => {
  if (props.type !== 'daily') return [];
  return [
    { label: 'تمرکز و دیسیپلین', value: `${props.evaluation.focus} / 5` },
    { label: 'تلاش و شدت', value: `${props.evaluation.workRate} / 5` },
    { label: 'کیفیت تکنیکی', value: `${props.evaluation.techQuality} / 5` },
    { label: 'تصمیم‌گیری', value: `${props.evaluation.decision} / 5` },
    { label: 'درگیری در تمرین', value: `${props.evaluation.intensity} / 5` },
    { label: 'سطح انرژی', value: props.evaluation.fatigue },
    { label: 'وضعیت مصدومیت', value: props.evaluation.injury },
  ];
});
</script>