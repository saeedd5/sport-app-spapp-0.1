<!-- فایل: frontend/src/components/coach/AttendanceModal.vue -->
<template>
  <div v-if="isVisible" class="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div class="bg-[#111827] border border-blue-500/30 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
      
      <!-- هدر -->
      <div class="bg-[#0b0f19] p-4 flex justify-between items-center border-b border-white/5">
        <div>
          <h3 class="font-bold text-gray-100 flex items-center gap-2">
            <span class="text-blue-400">📋</span> لیست حضور و غیاب
          </h3>
          <p class="text-xs text-gray-500 mt-1">تمرین مورخ {{ new Date(practice.date).toLocaleDateString('fa-IR') }}</p>
        </div>
        <button @click="close" class="text-gray-500 hover:text-red-400 text-2xl">&times;</button>
      </div>

      <!-- لیست بازیکنان -->
      <div class="p-4 overflow-y-auto flex-1 space-y-2 custom-scrollbar">
        <div v-for="player in players" :key="player.id" 
             class="flex items-center justify-between bg-[#0b0f19] p-3 rounded-xl border border-white/5 hover:border-blue-500/20 transition">
          
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-[#1a2333] border border-white/10 overflow-hidden flex items-center justify-center">
              <img v-if="player.profilePic" :src="player.profilePic" class="w-full h-full object-cover">
              <span v-else class="text-gray-500 font-bold text-sm">{{ player.name.charAt(0) }}</span>
            </div>
            <span class="font-bold text-sm text-gray-200">{{ player.name }}</span>
          </div>

          <!-- دکمه‌های وضعیت -->
          <div class="flex bg-[#111827] rounded-lg p-1 border border-white/5">
            <button @click="setStatus(player.id, 'حاضر')" 
                    :class="attendanceList[player.id] === 'حاضر' ? 'bg-green-500 text-white shadow-[0_0_10px_#22c55e]' : 'text-gray-500 hover:text-green-400'"
                    class="px-3 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1">
              ✅ حاضر
            </button>
            <button @click="setStatus(player.id, 'غایب')" 
                    :class="attendanceList[player.id] === 'غایب' ? 'bg-red-500 text-white shadow-[0_0_10px_#ef4444]' : 'text-gray-500 hover:text-red-400'"
                    class="px-3 py-1.5 rounded-md text-xs font-bold transition flex items-center gap-1">
              ❌ غایب
            </button>
          </div>

        </div>
      </div>

      <!-- فوتر -->
      <div class="bg-[#0b0f19] p-4 border-t border-white/5">
        <button @click="submit" :disabled="saving" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.4)] transition disabled:opacity-50">
          {{ saving ? 'در حال ثبت...' : '💾 ذخیره نهایی لیست' }}
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import api from '../../api';

const props = defineProps({
  isVisible: Boolean,
  practice: Object,
  players: Array
});

const emit = defineEmits(['close', 'saved']);

const attendanceList = ref({});
const saving = ref(false);

// وقتی مودال باز می‌شود، به صورت پیش‌فرض همه را "حاضر" می‌زنیم تا کار مربی راحت شود
watch(() => props.isVisible, (newVal) => {
  if (newVal && props.players) {
    props.players.forEach(p => {
      attendanceList.value[p.id] = 'حاضر';
    });
  }
});

const setStatus = (playerId, status) => {
  attendanceList.value[playerId] = status;
};

const close = () => emit('close');

const submit = async () => {
  saving.value = true;
  try {
    // تبدیل آبجکت به آرایه برای ارسال به بک‌اند
    const payload = {
      attendances: Object.keys(attendanceList.value).map(id => ({
        playerId: parseInt(id),
        status: attendanceList.value[id]
      }))
    };

    await api.post(`/coach/practice/${props.practice.id}/attendance`, payload);
    alert('✅ حضور و غیاب با موفقیت در دیتابیس ثبت شد!');
    emit('saved');
    close();
  } catch (err) {
    alert('❌ خطا در ثبت اطلاعات');
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: #3b82f650; border-radius: 10px; }
</style>