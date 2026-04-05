<!-- فایل: frontend/src/components/coach/CoachPracticeTab.vue -->
<template>
  <div>
    <h2 class="text-sm font-bold text-gray-300 mb-5 ml-1 flex items-center gap-2">
      <span v-if="editingPracticeId" class="text-yellow-400">✏️ ویرایش تمرین</span>
      <span v-else>➕ برنامه‌ریزی تمرین جدید</span>
    </h2>

    <CreatePracticeForm 
      :edit-practice-id="editingPracticeId"
      @practice-created="$emit('change-tab', 'dashboard')" 
      @practice-updated="onPracticeUpdated" 
    />

    <button v-if="editingPracticeId" @click="cancelEdit" class="w-full mt-3 bg-gray-600/20 hover:bg-gray-600/40 text-gray-400 text-xs font-bold py-2 rounded-lg transition">
      انصراف از ویرایش
    </button>
  </div>
</template>

<script setup>
import { ref, defineEmits } from 'vue';
import CreatePracticeForm from '../CreatePracticeForm.vue';

// دریافت آیدی تمرینی که از پنل اصلی پاس داده میشود
const props = defineProps({
  practiceToEdit: Number
});

const emit = defineEmits(['change-tab']);

const editingPracticeId = ref(props.practiceToEdit);

const onPracticeUpdated = () => {
  emit('change-tab', 'dashboard');
  editingPracticeId.value = null; // بازگشت به حالت ایجاد
};

const cancelEdit = () => {
  editingPracticeId.value = null;
  emit('change-tab', 'dashboard');
};
</script>