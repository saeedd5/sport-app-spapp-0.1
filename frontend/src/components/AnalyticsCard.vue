<!-- فایل: frontend/src/components/AnalyticsCard.vue -->
<template>
  <div :class="[bgClass, borderClass]" class="p-6 rounded-xl shadow-sm border">
    <h3 :class="textClass" class="text-lg font-bold mb-4">{{ title }}</h3>
    
    <div v-if="players && players.length > 0" class="space-y-2">
      <div v-for="player in players" :key="player.name" class="bg-white p-3 rounded-md shadow-sm border">
        <p class="font-bold text-gray-800">{{ player.name }}</p>
      </div>
    </div>
    
    <p v-else class="text-sm text-gray-500 p-4 text-center">{{ emptyText }}</p>
  </div>
</template>

<script setup>
// دریافت اطلاعات از کامپوننت پدر
defineProps({
  title: String,
  players: Array,
  bgClass: String,
  borderClass: String,
  textClass: String,
  emptyText: String
});
</script>