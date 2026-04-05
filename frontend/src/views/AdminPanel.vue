<!-- فایل: frontend/src/views/AdminPanel.vue -->
<template>
  <div class="flex flex-col animate-fade-in">
    <!-- هدر و منو، بدون تغییر باقی می‌مانند، اما با روتر کار می‌کنند -->
    <div v-if="isMenuOpen" @click="isMenuOpen = false" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"></div>
    <aside 
      class="fixed top-0 right-0 h-full w-[80vw] max-w-[320px] bg-[#111827] border-l border-white/5 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col"
      :class="isMenuOpen ? 'translate-x-0' : 'translate-x-full'"
    >
      <div class="flex items-center justify-between p-5 border-b border-white/5 bg-[#0b0f19]/50">
        <span class="text-lg font-bold text-gray-100">کنترل پنل</span>
        <button @click="isMenuOpen = false" class="p-2 text-gray-400 hover:text-red-400 bg-white/5 rounded-full transition-colors">
          &times;
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto p-4 space-y-2">
        <button @click="changeTab('dashboard')" :class="menuItemClass('dashboard')">📊 داشبورد هوشمند</button>
        <button @click="changeTab('teams')" :class="menuItemClass('teams')">⚽ مدیریت تیم‌ها</button>
        <button @click="changeTab('practices')" :class="menuItemClass('practices')">📂 مانیتورینگ تمرینات</button>
      </nav>

      <div class="p-4 border-t border-white/5 bg-[#0b0f19]/50">
        <button @click="logout" class="flex items-center gap-3 w-full p-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all border border-red-500/10 hover:border-red-500/30">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          <span class="font-bold text-sm">خروج از حساب</span>
        </button>
      </div>
    </aside>

    <!-- محتوای اصلی -->
    <main class="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 pb-10">
      <!-- کامپوننت‌های پویا بر اساس تب فعال -->
      <AdminDashboardTab v-if="activeTab === 'dashboard'" />
      <AdminTeamsTab v-if="activeTab === 'teams'" />
      <AdminPracticesTab v-if="activeTab === 'practices'" />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';

// ایمپورت کامپوننت‌های جدید
import AdminDashboardTab from '../components/admin/AdminDashboardTab.vue';
import AdminTeamsTab from '../components/admin/AdminTeamsTab.vue';
import AdminPracticesTab from '../components/admin/AdminPracticesTab.vue';

const router = useRouter();
const route = useRoute();
const isMenuOpen = ref(false);

const activeTab = computed(() => route.query.tab || 'dashboard');

const changeTab = (tabName) => {
  router.push({ query: { tab: tabName } });
  isMenuOpen.value = false;
};

const menuItemClass = (tabName) => {
  return activeTab.value === tabName 
    ? 'w-full text-right p-3 rounded-xl bg-purple-500/10 text-purple-400 font-bold border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] transition-all' 
    : 'w-full text-right p-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-gray-200 font-medium transition-all';
};

const logout = () => {
  if (confirm('آیا برای خروج از حساب کاربری مطمئن هستید؟')) {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    router.push('/login');
  }
};

// دیگر نیازی به فراخوانی API در این فایل نیست، چون هر کامپوننت مسئول داده‌های خودش است.
onMounted(() => {
  // اگر نیاز به یک فراخوانی عمومی برای همه تب‌ها بود، اینجا قرار می‌گیرد.
});

</script>

<style scoped>
.animate-fade-in { 
  animation: fadeIn 0.4s ease-out forwards; 
}
@keyframes fadeIn { 
  from { opacity: 0; } 
  to { opacity: 1; } 
}
</style>