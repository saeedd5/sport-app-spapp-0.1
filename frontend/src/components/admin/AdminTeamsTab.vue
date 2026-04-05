<!-- فایل: frontend/src/components/admin/AdminTeamsTab.vue -->
<template>
  <div class="space-y-6">
    <div class="bg-[#111827]/80 backdrop-blur-md p-6 rounded-2xl border border-white/5 shadow-xl">
      <h2 class="text-lg font-bold text-gray-100 mb-4 flex items-center gap-2">➕ ایجاد تیم جدید</h2>
      <div class="flex flex-col md:flex-row gap-4 items-end">
        <div class="flex-1 w-full">
          <label class="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">نام تیم</label>
          <input v-model="newTeam.name" placeholder="مثلا: تیم الف بزرگسالان" class="w-full bg-[#0b0f19] border border-white/10 text-white rounded-lg p-3 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none transition text-sm">
        </div>
        <div class="flex-1 w-full">
          <label class="block text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">آدرس لوگو (URL)</label>
          <input v-model="newTeam.imageUrl" placeholder="https://..." dir="ltr" class="w-full bg-[#0b0f19] border border-white/10 text-white rounded-lg p-3 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none transition text-left text-sm">
        </div>
        <button @click="createTeam" :disabled="creating" class="w-full md:w-auto bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-8 rounded-lg transition disabled:bg-gray-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
          {{ creating ? 'در حال ثبت...' : 'ثبت در سیستم' }}
        </button>
      </div>
    </div>

    <div v-if="loadingTeams" class="text-center text-gray-500 animate-pulse p-8">در حال دریافت لیست تیم‌ها...</div>
    <div v-else-if="teams.length === 0" class="text-center text-gray-600 p-8 bg-[#111827] rounded-2xl border border-white/5">
      هنوز تیمی ایجاد نشده است.
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="team in teams" :key="team.id" class="bg-[#111827]/60 border border-white/5 p-6 rounded-2xl hover:border-purple-500/30 transition group text-center relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition"></div>
        <div class="w-20 h-20 bg-[#0b0f19] rounded-2xl mx-auto mb-4 border-2 border-white/10 flex items-center justify-center group-hover:-translate-y-1 transition-transform shadow-lg overflow-hidden">
           <img v-if="team.imageUrl" :src="team.imageUrl" class="w-full h-full object-cover" />
           <span v-else class="text-2xl font-black text-gray-600">{{ team.name.charAt(0) }}</span>
        </div>
        <h3 class="font-bold text-lg text-gray-200">{{ team.name }}</h3>
        <p class="text-[10px] text-gray-500 mt-1 mb-4">{{ new Date(team.createdAt).toLocaleDateString('fa-IR') }}</p>
        <div class="w-full border-t border-white/5 my-4"></div>
        <p class="text-[10px] text-gray-500 mb-2 font-bold tracking-widest uppercase">QR Code سیستم</p>
        <div class="w-32 h-32 bg-white rounded-xl mx-auto p-1.5 opacity-80 group-hover:opacity-100 transition shadow-md">
          <img :src="team.qrCode" alt="QR Code" class="w-full h-full rounded-md" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../../api';

const teams = ref([]);
const newTeam = ref({ name: '', imageUrl: '' });
const loadingTeams = ref(true);
const creating = ref(false);

const fetchTeams = async () => {
  loadingTeams.value = true;
  try {
    const { data } = await api.get('/admin/teams');
    teams.value = data;
  } catch (err) { 
    alert('خطا در دریافت لیست تیم‌ها'); 
  } finally { 
    loadingTeams.value = false; 
  }
};

const createTeam = async () => {
  if (!newTeam.value.name.trim()) return alert('نام تیم الزامی است');
  creating.value = true;
  try {
    await api.post('/admin/teams', newTeam.value);
    newTeam.value = { name: '', imageUrl: '' };
    await fetchTeams(); // Refresh the list
    alert('✅ تیم با موفقیت ایجاد شد');
  } catch (err) { 
    alert('❌ خطا در ایجاد تیم'); 
  } finally { 
    creating.value = false; 
  }
};

onMounted(fetchTeams);
</script>