import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: () => import('../views/Login.vue') },
  { path: '/register', component: () => import('../views/Register.vue') },
  { path: '/admin', component: () => import('../views/AdminPanel.vue'), meta: { requiresAuth: true, role: 'ADMIN' } },
  { path: '/coach', component: () => import('../views/CoachPanel.vue'), meta: { requiresAuth: true, role: 'COACH' } },
  { path: '/player', component: () => import('../views/PlayerPanel.vue'), meta: { requiresAuth: true, role: 'PLAYER' } },
  { path: '/join/:token', component: () => import('../views/JoinTeam.vue'), meta: { requiresAuth: true } },
  { path: '/notifications', component: () => import('../views/Notifications.vue'), meta: { requiresAuth: true, role: 'PLAYER' } },
  { path: '/team-players', component: () => import('../views/TeamPlayers.vue'), meta: { requiresAuth: true } },
// ... بقیه روت ها ...
  { path: '/player-profile/:id', component: () => import('../views/PlayerProfile.vue'), meta: { requiresAuth: true } },
// ...
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// روش مدرن و جدید Vue Router v4 (بدون استفاده از next)
router.beforeEach((to, from) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  // مسیرهایی که مخصوص کاربران مهمان است (لاگین و ثبت‌نام)
  const isGuestRoute = to.path === '/login' || to.path === '/register';

  // ۱. اگر کاربر لاگین کرده و می‌خواهد به صفحه ثبت‌نام/ورود برود -> ریدایرکت به پنل خودش
  if (token && isGuestRoute) {
    return `/${role.toLowerCase()}`;
  }

  // ۲. اگر صفحه نیاز به لاگین دارد ولی کاربر توکن ندارد -> ریدایرکت به لاگین
  if (to.meta.requiresAuth && !token) {
    if (to.path.startsWith('/join/')) {
      localStorage.setItem('redirectUrl', to.fullPath);
    }
    return '/login'; 
  }
  
  // ۳. جلوگیری از ورود بازیکن به پنل مربی و برعکس
  if (to.meta.role && to.meta.role !== role) {
    return `/${role.toLowerCase()}`; 
  }


  
  return true; 
});

export default router;