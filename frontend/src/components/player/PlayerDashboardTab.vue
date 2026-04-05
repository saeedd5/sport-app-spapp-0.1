<!-- فایل: frontend/src/components/player/PlayerDashboardTab.vue -->
<template>
  <div class="space-y-6">
    <!-- اطلاعیه تمرین -->
    <div class="bg-[#111827]/80 backdrop-blur-md border border-blue-500/20 p-5 rounded-2xl shadow-lg relative overflow-hidden">
      <div class="absolute top-0 right-0 w-12 h-12 bg-blue-500/10 rounded-bl-full"></div>
      <h2 class="text-sm font-bold text-blue-400 mb-4 flex items-center gap-2">🗓 برنامه تمرین بعدی</h2>
      
      <div v-if="nextPractice" class="space-y-3">
        <div class="grid grid-cols-3 gap-2 bg-[#0b0f19] p-3 rounded-xl border border-white/5 text-center">
          <div><span class="text-gray-500 block text-[10px]">تاریخ</span><span class="text-xs text-gray-200 font-bold">{{ new Date(nextPractice.date).toLocaleDateString('fa-IR') }}</span></div>
          <div class="border-x border-white/5"><span class="text-gray-500 block text-[10px]">ساعت</span><span class="text-xs text-gray-200 font-bold">{{ nextPractice.startTime }}</span></div>
          <div><span class="text-gray-500 block text-[10px]">مدت</span><span class="text-xs text-gray-200 font-bold">{{ nextPractice.duration }}'</span></div>
        </div>
        <div class="flex items-center justify-between bg-[#0b0f19] p-2.5 rounded-xl border border-white/5">
          <span class="text-[11px] text-gray-400"><span class="text-blue-500 mr-1">📍</span>{{ nextPractice.location }}</span>
          <div class="flex flex-wrap justify-end gap-1">
            <span v-for="focus in nextPractice.focus" :key="focus" class="bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[9px] font-bold px-2 py-0.5 rounded-md">{{ focus }}</span>
          </div>
        </div>
        <p v-if="nextPractice.notes" class="text-gray-400 text-[11px] bg-[#0b0f19] p-2.5 rounded-xl border border-white/5 border-r-2 border-r-blue-500">📝 {{ nextPractice.notes }}</p>
      </div>
      <p v-else class="text-gray-500 text-xs">تمرین جدیدی ثبت نشده است.</p>
    </div>

    <!-- ستارگان تیم -->
    <div v-if="topPlayers && !topPlayers.message" class="bg-gradient-to-br from-[#1e293b] to-[#0f172a] border border-yellow-500/20 p-5 rounded-2xl shadow-[0_0_20px_rgba(234,179,8,0.05)]">
       <h2 class="text-sm font-bold text-yellow-400 mb-4 flex items-center gap-2">✨ ستارگان ماه</h2>
       <div class="grid grid-cols-3 gap-2">
          <div class="bg-[#0b0f19] py-3 px-2 rounded-xl border-t border-yellow-400 text-center"><div class="text-xl mb-1">⭐️</div><p class="text-[9px] text-gray-500 font-bold uppercase truncate">بهترین</p><h3 class="text-xs font-black text-gray-100 mt-1 truncate">{{ topPlayers.bestPlayer.name }}</h3></div>
          <div class="bg-[#0b0f19] py-3 px-2 rounded-xl border-t border-red-500 text-center"><div class="text-xl mb-1">🔥</div><p class="text-[9px] text-gray-500 font-bold uppercase truncate">پرتلاش</p><h3 class="text-xs font-black text-gray-100 mt-1 truncate">{{ topPlayers.hardestWorker.name }}</h3></div>
          <div class="bg-[#0b0f19] py-3 px-2 rounded-xl border-t border-blue-500 text-center"><div class="text-xl mb-1">⏰</div><p class="text-[9px] text-gray-500 font-bold uppercase truncate">منظم‌ترین</p><h3 class="text-xs font-black text-gray-100 mt-1 truncate">{{ topPlayers.mostDisciplined.name }}</h3></div>
       </div>
    </div>

    <!-- تخته تاکتیک -->
    <div class="bg-[#09101c] border border-green-500/30 p-5 rounded-2xl shadow-[0_0_30px_rgba(34,197,94,0.05)] relative overflow-hidden">
      <div class="flex justify-between items-center mb-4 relative z-20">
        <h2 class="text-sm font-bold text-green-400">⚽ ترکیب مسابقه</h2>
        <span v-if="matchLineup" class="bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded text-[10px] text-green-500 font-bold tracking-widest">{{ matchLineup.formation }}</span>
      </div>
      
      <div v-if="matchLineup" class="relative w-full max-w-sm h-[400px] mx-auto z-10 border border-green-500/20 rounded-lg overflow-hidden" style="background-image: linear-gradient(#22c55e10 1px, transparent 1px), linear-gradient(90deg, #22c55e10 1px, transparent 1px); background-size: 20px 20px;">
        <div class="absolute top-1/2 left-0 w-full h-px bg-green-500/30"></div>
        <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 border border-green-500/30 rounded-full"></div>
        <div v-for="(pos, index) in getFormationCoords(matchLineup.formation)" :key="index" class="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center" :style="{ top: pos.y + '%', left: pos.x + '%' }">
          <div class="w-8 h-8 bg-[#111827] rounded-full border border-green-400 shadow-[0_0_10px_rgba(34,197,94,0.3)] flex items-center justify-center font-bold text-white text-[10px] overflow-hidden">
            <img v-if="getPlayerPicAt(index)" :src="getPlayerPicAt(index)" class="w-full h-full object-cover">
            <span v-else>{{ getPlayerNameAt(index) ? getPlayerNameAt(index).charAt(0) : '?' }}</span>
          </div>
          <span class="mt-1 bg-[#0b0f19]/90 border border-white/10 text-gray-300 text-[8px] px-1.5 py-0.5 rounded backdrop-blur-sm font-bold shadow-lg whitespace-nowrap">
            {{ getPlayerNameAt(index) || pos.role }}
          </span>
        </div>
      </div>
      <div v-else class="py-10 text-center text-green-500/40 text-xs">ترکیبی چیده نشده است.</div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

const props = defineProps({
  nextPractice: Object,
  topPlayers: Object,
  matchLineup: Object,
});

const formationsMap = {
  '4-3-3': [{role: 'GK', x: 50, y: 92}, {role: 'LB', x: 15, y: 75}, {role: 'CB', x: 35, y: 80}, {role: 'CB', x: 65, y: 80}, {role: 'RB', x: 85, y: 75}, {role: 'CM', x: 25, y: 55}, {role: 'CDM', x: 50, y: 65}, {role: 'CM', x: 75, y: 55}, {role: 'LW', x: 20, y: 25}, {role: 'ST', x: 50, y: 20}, {role: 'RW', x: 80, y: 25}],
  '4-4-2': [{role: 'GK', x: 50, y: 92}, {role: 'LB', x: 15, y: 75}, {role: 'CB', x: 35, y: 80}, {role: 'CB', x: 65, y: 80}, {role: 'RB', x: 85, y: 75}, {role: 'LM', x: 15, y: 50}, {role: 'CM', x: 35, y: 55}, {role: 'CM', x: 65, y: 55}, {role: 'RM', x: 85, y: 50}, {role: 'ST', x: 35, y: 25}, {role: 'ST', x: 65, y: 25}],
  '3-5-2': [{role: 'GK', x: 50, y: 92}, {role: 'CB', x: 25, y: 80}, {role: 'CB', x: 50, y: 82}, {role: 'CB', x: 75, y: 80}, {role: 'LWB', x: 15, y: 50}, {role: 'CM', x: 35, y: 60}, {role: 'CDM', x: 50, y: 65}, {role: 'CM', x: 65, y: 60}, {role: 'RWB', x: 85, y: 50}, {role: 'ST', x: 35, y: 25}, {role: 'ST', x: 65, y: 25}]
};

const getFormationCoords = (form) => formationsMap[form] || formationsMap['4-3-3'];
const getPlayerSlot = (index) => props.matchLineup?.players?.find(p => p.positionIndex === index) || null;
const getPlayerNameAt = (index) => getPlayerSlot(index)?.player?.name || null;
const getPlayerPicAt = (index) => getPlayerSlot(index)?.player?.profilePic || null;
</script>