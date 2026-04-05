<!-- فایل: frontend/src/views/Notifications.vue -->
<template>
  <div class="max-w-4xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg border">
    <div class="flex items-center justify-between pb-4 border-b mb-6">
      <h1 class="text-2xl font-bold text-gray-800">مرکز اعلان‌ها</h1>
      <router-link to="/player" class="text-sm text-blue-500 hover:underline">بازگشت به پنل</router-link>
    </div>

    <div v-if="loading" class="text-center text-gray-500 p-8">
      در حال بارگذاری اعلان‌ها...
    </div>

    <div v-else-if="notifications.length === 0" class="text-center text-gray-400 p-12">
      <svg class="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
      <p>در حال حاضر هیچ اعلان جدیدی برای شما وجود ندارد.</p>
    </div>

    <ul v-else class="space-y-4">
      <li 
        v-for="notif in notifications" 
        :key="notif.id"
        class="p-4 rounded-lg flex items-start gap-4 transition"
        :class="notif.isRead ? 'bg-gray-50 text-gray-500' : 'bg-blue-50 border border-blue-200'"
      >
        <div class="w-2 h-2 rounded-full mt-1.5" :class="notif.isRead ? 'bg-gray-300' : 'bg-blue-500 animate-pulse'"></div>
        <div class="flex-1">
          <p class="font-medium" :class="notif.isRead ? '' : 'text-gray-800'">{{ notif.message }}</p>
          <p class="text-xs text-gray-400 mt-1">{{ formatTimeAgo(notif.createdAt) }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const notifications = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const { data } = await api.get('/notifications');
    notifications.value = data;
  } catch (err) {
    alert('خطا در دریافت اعلان‌ها');
  } finally {
    loading.value = false;
  }
});

// تابع کمکی برای نمایش زمان به صورت "۲ ساعت پیش"
const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " سال پیش";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " ماه پیش";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " روز پیش";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " ساعت پیش";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " دقیقه پیش";
  return "همین چند لحظه پیش";
};
</script>