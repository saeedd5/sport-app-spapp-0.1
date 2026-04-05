<!-- فایل: frontend/src/components/admin/AdminPracticesTab.vue -->
<template>
  <div>
    <div class="bg-[#111827]/80 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/5">
      <h2 class="text-lg font-bold text-gray-100 mb-6 flex items-center gap-2">
        <span class="w-2 h-5 bg-blue-500 rounded-full"></span>
        پایگاه داده تمرینات ثبت شده
      </h2>

      <div v-if="loading" class="text-center text-gray-500 animate-pulse p-8">در حال بارگذاری آرشیو...</div>
      <div v-else-if="practices.length === 0" class="text-center text-gray-600 p-12 border border-white/5 rounded-xl bg-[#0b0f19]">
        <p class="text-sm">هنوز رکوردی در سرور ثبت نشده است.</p>
      </div>
      <div v-else class="space-y-3">
        <div v-for="practice in practices" :key="practice.id" class="border border-white/5 bg-[#0b0f19] rounded-xl p-5 hover:border-blue-500/30 transition">
          <div class="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
            <div>
              <span class="bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[10px] font-bold px-3 py-1 rounded-full">{{ practice.team.name }}</span>
              <h3 class="font-bold text-md text-gray-200 mt-2">تمرین مورخ {{ new Date(practice.date).toLocaleDateString('fa-IR') }}</h3>
            </div>
            <div class="text-right text-xs text-gray-400 bg-[#111827] p-2 border border-white/5 rounded-md space-y-1">
              <p>⏰ ساعت: <span class="font-bold text-gray-200">{{ practice.startTime }}</span></p>
              <p>⏱ مدت: <span class="font-bold text-gray-200">{{ practice.duration }} دقیقه</span></p>
              <p>📍 محل: <span class="font-bold text-gray-200">{{ practice.location }}</span></p>
            </div>
          </div>
          <div>
            <strong class="text-xs text-gray-500 block mb-2 font-bold uppercase tracking-wider">🎯 محوریت:</strong>
            <div class="flex flex-wrap gap-2">
              <span v-for="focus in practice.focus" :key="focus" class="bg-white/5 text-gray-300 text-[10px] px-3 py-1 rounded-md">{{ focus }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api';

const practices = ref([]);
const loading = ref(true);

const loadPracticeArchive = async () => {
  loading.value = true;
  try {
    const { data } = await api.get('/admin/practices/archive');
    practices.value = data;
  } catch (err) { 
    alert('خطا در دریافت آرشیو تمرینات'); 
  } finally { 
    loading.value = false; 
  }
};

onMounted(loadPracticeArchive);
</script>