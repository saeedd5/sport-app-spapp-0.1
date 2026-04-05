<!-- فایل: frontend/src/App.vue -->
<template>
  <div class="min-h-screen bg-[#050810] text-gray-200 dir-rtl font-sans flex flex-col">
    
    <!-- هدر سراسری -->
    <header v-if="isLoggedIn" class="sticky top-0 z-40 bg-[#0b0f19]/90 backdrop-blur-xl border-b border-white/5 shadow-sm px-4 h-16 flex items-center justify-between">
      <button @click="isMenuOpen = true" class="p-2 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all">
        <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
      </button>
      <div class="flex items-center gap-3">
        <span class="text-lg font-black bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent">اسپورت پلاس</span>
      </div>
    </header>

    <!-- منوی کشویی سراسری (Sidebar) -->
    <div v-if="isMenuOpen && isLoggedIn" @click="isMenuOpen = false" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity"></div>
    <aside v-if="isLoggedIn" class="fixed top-0 right-0 h-full w-[80vw] max-w-[300px] bg-[#111827] shadow-[0_0_40px_rgba(0,0,0,0.9)] z-[70] transform transition-transform duration-300 flex flex-col border-l border-white/5" :class="isMenuOpen ? 'translate-x-0' : 'translate-x-full'">
      
      <div class="p-5 border-b border-white/5 flex justify-between items-center bg-[#0b0f19]/50">
        <div class="flex flex-col">
          <span class="font-bold text-gray-100">منوی کاربری</span>
          <span class="text-[10px] text-green-500 font-bold tracking-widest mt-1">{{ userRoleName }}</span>
        </div>
        <button @click="isMenuOpen = false" class="text-gray-400 hover:text-red-400 text-3xl leading-none">&times;</button>
      </div>
      
      <nav class="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
        
        <!-- منوهای مخصوص مربی -->
        <template v-if="userRole === 'COACH'">
          <div class="text-xs text-gray-500 font-bold mb-2 pr-2">پنل مربی تیم</div>
          <router-link :to="{ path: '/coach', query: { tab: 'dashboard' } }" @click="isMenuOpen = false" :class="menuItemClass('/coach', 'dashboard')">🏠 داشبورد</router-link>
          <router-link :to="{ path: '/coach', query: { tab: 'evaluation' } }" @click="isMenuOpen = false" :class="menuItemClass('/coach', 'evaluation')">📋 ثبت آنالیز</router-link>
          <router-link :to="{ path: '/coach', query: { tab: 'practice' } }" @click="isMenuOpen = false" :class="menuItemClass('/coach', 'practice')">⏱ ثبت تمرین</router-link>
          <router-link :to="{ path: '/coach', query: { tab: 'match' } }" @click="isMenuOpen = false" :class="menuItemClass('/coach', 'match')">⚽ تخته تاکتیک</router-link>
          <!-- در App.vue، منوی مربی -->
          <router-link :to="{ path: '/coach', query: { tab: 'attendance' } }" @click="isMenuOpen = false" :class="menuItemClass('/coach', 'attendance')">
            📋 حضور و غیاب
          </router-link>
          <router-link :to="{ path: '/coach', query: { tab: 'archive' } }" @click="isMenuOpen = false" :class="menuItemClass('/coach', 'archive')">📂 آرشیو آنالیزها</router-link>
          
          <div class="my-4 border-t border-white/5"></div>
          <router-link to="/team-players" @click="isMenuOpen = false" class="w-full text-right p-3 rounded-xl hover:bg-white/5 hover:text-gray-200 font-medium transition flex items-center gap-3 block text-gray-400">
            <span class="text-xl">👥</span> لیست کل بازیکنان
          </router-link>
        </template>

        <!-- منوهای مخصوص بازیکن -->
        <template v-if="userRole === 'PLAYER'">
          <div class="text-xs text-gray-500 font-bold mb-2 pr-2">پنل بازیکن</div>
          <router-link :to="{ path: '/player', query: { tab: 'dashboard' } }" @click="isMenuOpen = false" :class="menuItemClass('/player', 'dashboard')">🏠 داشبورد من</router-link>
          <router-link :to="{ path: '/player', query: { tab: 'profile' } }" @click="isMenuOpen = false" :class="menuItemClass('/player', 'profile')">👤 تنظیمات پروفایل</router-link>
          
          <div class="my-4 border-t border-white/5"></div>
          <router-link to="/team-players" @click="isMenuOpen = false" class="w-full text-right p-3 rounded-xl hover:bg-white/5 hover:text-gray-200 font-medium transition flex items-center gap-3 block text-gray-400">
            <span class="text-xl">👥</span> هم‌تیمی‌ها
          </router-link>
        </template>

        <!-- منوهای مخصوص ادمین -->
        <template v-if="userRole === 'ADMIN'">
           <router-link to="/admin" @click="isMenuOpen = false" class="w-full text-right p-3 rounded-xl hover:bg-white/5 hover:text-gray-200 font-medium transition flex items-center gap-3 block text-gray-400">
            <span class="text-xl">⚙️</span> پنل مدیریت کل
          </router-link>
        </template>
      </nav>

      <div class="p-4 border-t border-white/5 bg-[#0b0f19]/50 space-y-2">
        <router-link to="/notifications" @click="isMenuOpen = false" class="flex items-center gap-3 w-full p-3 rounded-xl text-gray-300 hover:bg-blue-500/10 hover:text-blue-400 transition border border-transparent">
          <span class="text-xl">🔔</span> پیام‌ها و اعلان‌ها
        </router-link>
        <button @click="logout" class="flex items-center gap-3 w-full p-3 rounded-xl text-red-400 hover:bg-red-500/10 transition border border-transparent">
          <span class="text-xl">🚪</span> خروج از حساب
        </button>
      </div>
    </aside>

    <!-- محتوای متغیر صفحات -->
    <main class="flex-1 pb-24 md:pb-6 relative z-10">
      <router-view />
    </main>

    <!-- منوی چسبان موبایل (Bottom Navigation) -->
    <nav v-if="isLoggedIn && userRole !== 'ADMIN'" class="md:hidden fixed bottom-0 left-0 w-full bg-[#0b0f19]/95 backdrop-blur-xl border-t border-white/10 z-40 px-2 py-3 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] pb-[env(safe-area-inset-bottom)]">
      <div class="flex justify-between items-center max-w-md mx-auto">
        
        <!-- آیتم ۱: تیم / لیست بازیکنان -->
        <router-link to="/team-players" class="flex flex-col items-center gap-1 flex-1 relative group" :class="$route.path === '/team-players' ? 'text-green-400' : 'text-gray-400'">
            <svg class="w-6 h-6 transition-transform group-active:scale-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
            <span class="text-[10px] font-bold">تیم</span>
        </router-link>

        <!-- دکمه مرکزی شناور (داشبورد اصلی وابسته به نقش) -->
        <router-link :to="{ path: `/${userRole?.toLowerCase() || ''}`, query: { tab: 'dashboard' } }" class="relative -top-6 flex-[1.5] flex justify-center group">
          <div class="w-14 h-14 bg-gradient-to-tr from-green-500 to-teal-500 rounded-full flex items-center justify-center shadow-[0_10px_25px_rgba(34,197,94,0.3)] border-4 border-[#050810] group-active:scale-95 transition-transform" :class="isActiveBottomNav(`/${userRole?.toLowerCase()}`, 'dashboard') ? 'ring-2 ring-green-400 ring-offset-2 ring-offset-[#050810]' : ''">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
          </div>
        </router-link>

        <!-- آیتم ۲: پیام ها -->
        <router-link to="/notifications" class="flex flex-col items-center gap-1 flex-1 relative group" :class="$route.path === '/notifications' ? 'text-green-400' : 'text-gray-400'">
          <div class="relative">
            <svg class="w-6 h-6 transition-transform group-active:scale-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
            <span v-if="hasNewNotification" class="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-[#0b0f19]"></span>
          </div>
          <span class="text-[10px] font-bold">پیام‌ها</span>
        </router-link>

      </div>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();
const isMenuOpen = ref(false);
const hasNewNotification = ref(true); // برای نمایش نقطه قرمز روی آیکون

const isLoggedIn = computed(() => !['/login', '/register'].includes(route.path));
const userRole = computed(() => localStorage.getItem('role'));

const userRoleName = computed(() => {
  if (userRole.value === 'PLAYER') return 'بازیکن تیم';
  if (userRole.value === 'COACH') return 'مربی تیم';
  if (userRole.value === 'ADMIN') return 'مدیریت باشگاه';
  return '';
});

// توابع کمکی برای تشخیص فعال بودن منوها بر اساس Query Tab
const menuItemClass = (path, tab) => {
  const isActive = route.path === path && (route.query.tab === tab || (!route.query.tab && tab === 'dashboard'));
  return isActive 
    ? 'w-full text-right p-3 rounded-xl bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)] transition-all block' 
    : 'w-full text-right p-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-gray-200 font-medium transition-all block';
};

const isActiveBottomNav = (path, tab) => {
  return route.path === path && (route.query.tab === tab || (!route.query.tab && tab === 'dashboard'));
};

const logout = () => {
  if(confirm('آیا مطمئن هستید که می‌خواهید از حساب خود خارج شوید؟')) {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    isMenuOpen.value = false;
    router.push('/login');
  }
};
</script>

<style>
.dir-rtl { direction: rtl; }
@import url('https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css');
body { font-family: 'Vazirmatn', sans-serif; background-color: #050810; }
.custom-scrollbar::-webkit-scrollbar { display: none; }
.custom-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>