<!-- فایل: frontend/src/components/coach/CoachMatchTab.vue -->
<template>
  <div class="space-y-6">
    <div class="bg-[#111827]/80 p-5 rounded-2xl border border-white/5 shadow-lg">
      <div class="flex justify-between items-center mb-5">
        <h2 class="text-sm font-bold text-purple-400">تخته تاکتیک</h2>
        <div class="flex gap-2 items-center bg-[#0b0f19] p-1.5 rounded-lg border border-white/5">
          <select v-model="selectedFormation" class="bg-transparent border-none text-gray-300 text-xs font-bold outline-none px-2 appearance-none">
            <option value="4-3-3">4-3-3</option>
            <option value="4-4-2">4-4-2</option>
            <option value="3-5-2">3-5-2</option>
          </select>
          <button @click="saveLineup" :disabled="savingLineup" class="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-md text-[10px] font-bold transition">{{ savingLineup ? '...' : 'انتشار' }}</button>
        </div>
      </div>

      <div class="relative w-full max-w-sm h-[450px] mx-auto bg-[#09101c] border border-purple-500/30 rounded-xl shadow-[0_0_30px_rgba(168,85,247,0.1)] overflow-hidden" style="background-image: linear-gradient(#3b076430 1px, transparent 1px), linear-gradient(90deg, #3b076430 1px, transparent 1px); background-size: 25px 25px;">
        <div class="absolute top-1/2 left-0 w-full h-px bg-purple-500/40"></div>
        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 border border-purple-500/40 rounded-full"></div>
        <div v-for="(pos, index) in currentFormationCoordinates" :key="index" class="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10" :style="{ top: pos.y + '%', left: pos.x + '%' }">
          <button @click="openPlayerSelect(index)" class="w-10 h-10 bg-[#111827] rounded-full border-2 border-purple-500/50 shadow-lg flex items-center justify-center font-bold text-gray-300 hover:bg-purple-600 transition overflow-hidden">
            <img v-if="lineup[index]?.profilePic" :src="lineup[index].profilePic" class="w-full h-full object-cover">
            <span v-else>{{ lineup[index]?.name ? lineup[index].name.charAt(0) : '+' }}</span>
          </button>
          <span class="mt-1 bg-[#0b0f19]/90 border border-white/10 text-gray-300 text-[9px] px-1.5 py-0.5 rounded backdrop-blur-sm whitespace-nowrap">{{ lineup[index]?.name || pos.role }}</span>
        </div>
      </div>
    </div>

    <div class="bg-[#111827]/80 p-5 rounded-2xl border border-white/5">
      <h3 class="text-xs font-bold text-gray-400 mb-3 uppercase tracking-widest">آرشیو ترکیب‌های گذشته</h3>
      <div v-if="loadingLineupsArchive" class="text-xs text-gray-500 animate-pulse">در حال واکشی...</div>
      <div v-else-if="lineupsArchive.length === 0" class="text-xs text-gray-600">رکوردی یافت نشد.</div>
      <div v-else class="grid sm:grid-cols-2 gap-3">
        <div v-for="archived in lineupsArchive" :key="archived.id" class="bg-[#0b0f19] p-3 rounded-xl border border-white/5">
          <div class="flex justify-between items-center mb-2"><span class="bg-purple-500/10 text-purple-400 text-[10px] font-bold px-2 py-0.5 rounded">{{ archived.formation }}</span><span class="text-[10px] text-gray-500">{{ new Date(archived.createdAt).toLocaleDateString('fa-IR') }}</span></div>
          <p class="text-[10px] text-gray-400 leading-relaxed">{{ archived.players.map(p => p.player.name).join(' • ') }}</p>
        </div>
      </div>
    </div>

    <!-- مودال انتخاب بازیکن -->
    <div v-if="isPlayerSelectOpen" class="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div class="bg-[#111827] border border-blue-500/20 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div class="bg-[#0b0f19] p-4 flex justify-between items-center border-b border-white/5">
          <h3 class="font-bold text-gray-200 text-sm">انتخاب بازیکن</h3><button @click="isPlayerSelectOpen = false" class="text-gray-500 hover:text-red-400 text-xl">&times;</button>
        </div>
        <div class="p-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
          <button @click="selectPlayerForSlot(null)" class="w-full text-right p-3 rounded-xl text-red-400 hover:bg-red-500/10 text-xs font-bold mb-2 transition">🧹 خالی کردن پست</button>
          <div class="space-y-1">
            <button v-for="player in teamData.players" :key="player.id" @click="selectPlayerForSlot(player)" class="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-blue-500/10 transition group text-right">
              <div class="w-8 h-8 rounded-full bg-[#1a2333] overflow-hidden flex items-center justify-center border border-white/5 group-hover:border-blue-400/50">
                <img v-if="player.profilePic" :src="player.profilePic" class="w-full h-full object-cover">
                <span v-else class="text-[10px] text-gray-500">{{ player.name.charAt(0) }}</span>
              </div>
              <span class="text-gray-300 group-hover:text-blue-400 text-xs font-medium">{{ player.name }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineProps } from 'vue';
import api from '../../api';

const props = defineProps({
  teamData: Object
});

const selectedFormation = ref('4-3-3');
const lineup = ref({}); 
const savingLineup = ref(false);
const isPlayerSelectOpen = ref(false);
const activeSlotIndex = ref(null);
const lineupsArchive = ref([]);
const loadingLineupsArchive = ref(false);

const formationsMap = {
  '4-3-3': [{role: 'GK', x: 50, y: 90}, {role: 'LB', x: 15, y: 75}, {role: 'CB', x: 35, y: 80}, {role: 'CB', x: 65, y: 80}, {role: 'RB', x: 85, y: 75}, {role: 'CM', x: 25, y: 55}, {role: 'CDM', x: 50, y: 65}, {role: 'CM', x: 75, y: 55}, {role: 'LW', x: 20, y: 25}, {role: 'ST', x: 50, y: 20}, {role: 'RW', x: 80, y: 25}],
  '4-4-2': [{role: 'GK', x: 50, y: 90}, {role: 'LB', x: 15, y: 75}, {role: 'CB', x: 35, y: 80}, {role: 'CB', x: 65, y: 80}, {role: 'RB', x: 85, y: 75}, {role: 'LM', x: 15, y: 50}, {role: 'CM', x: 35, y: 55}, {role: 'CM', x: 65, y: 55}, {role: 'RM', x: 85, y: 50}, {role: 'ST', x: 35, y: 25}, {role: 'ST', x: 65, y: 25}],
  '3-5-2': [{role: 'GK', x: 50, y: 90}, {role: 'CB', x: 25, y: 80}, {role: 'CB', x: 50, y: 82}, {role: 'CB', x: 75, y: 80}, {role: 'LWB', x: 15, y: 50}, {role: 'CM', x: 35, y: 60}, {role: 'CDM', x: 50, y: 65}, {role: 'CM', x: 65, y: 60}, {role: 'RWB', x: 85, y: 50}, {role: 'ST', x: 35, y: 25}, {role: 'ST', x: 65, y: 25}]
};
const currentFormationCoordinates = computed(() => formationsMap[selectedFormation.value]);

const openPlayerSelect = (index) => { activeSlotIndex.value = index; isPlayerSelectOpen.value = true; };

const selectPlayerForSlot = (player) => {
  if (player) lineup.value[activeSlotIndex.value] = player;
  else delete lineup.value[activeSlotIndex.value];
  isPlayerSelectOpen.value = false;
};

const saveLineup = async () => {
  const playersData = Object.keys(lineup.value).map(index => ({ positionIndex: parseInt(index), playerId: lineup.value[index].id }));
  savingLineup.value = true;
  try {
    await api.post('/coach/lineup', { formation: selectedFormation.value, players: playersData });
    alert('✅ ترکیب با موفقیت منتشر شد!');
    await loadLineupsArchive(); 
  } catch (err) { alert('❌ خطا در انتشار ترکیب.'); } 
  finally { savingLineup.value = false; }
};

const loadLineupsArchive = async () => {
  loadingLineupsArchive.value = true;
  try {
    const { data } = await api.get('/coach/lineups/archive');
    lineupsArchive.value = data;
  } catch (err) { console.error("خطا در آرشیو ترکیب"); } 
  finally { loadingLineupsArchive.value = false; }
};

onMounted(async () => {
  try {
    const lineupRes = await api.get('/team/lineup');
    if (lineupRes.data) {
      selectedFormation.value = lineupRes.data.formation;
      lineup.value = {}; 
      lineupRes.data.players.forEach(p => { lineup.value[p.positionIndex] = p.player; });
    }
    await loadLineupsArchive();
  } catch (err) {
    console.error("خطا در بارگذاری اولیه ترکیب", err);
  }
});
</script>