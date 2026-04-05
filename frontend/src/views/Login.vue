<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100 px-4">
    <div class="w-full max-w-md p-8 space-y-4 bg-white rounded-lg shadow-lg">
      <h2 class="text-2xl font-bold text-center text-gray-800 mb-6">ورود به سیستم</h2>
      
      <div>
        <input v-model="form.email" type="email" placeholder="ایمیل" class="w-full p-2 border rounded" :class="{'border-red-500': errors.email}">
        <p v-if="errors.email" class="text-xs text-red-500 mt-1">{{ errors.email }}</p>
      </div>

      <div>
        <input v-model="form.password" type="password" placeholder="رمز عبور" class="w-full p-2 border rounded" :class="{'border-red-500': errors.password}">
        <p v-if="errors.password" class="text-xs text-red-500 mt-1">{{ errors.password }}</p>
      </div>

      <button @click="handleLogin" :disabled="loading" class="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700 disabled:opacity-50">
        {{ loading ? 'صبر کنید...' : 'ورود' }}
      </button>

      <p class="text-sm text-center text-gray-600 mt-4">
        حساب کاربری ندارید؟ <router-link to="/register" class="text-blue-500">ثبت نام</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api';

const form = reactive({ email: '', password: '' });
const errors = reactive({ email: '', password: '' });
const loading = ref(false);
const router = useRouter();

const handleLogin = async () => {
  errors.email = '';
  errors.password = '';
  loading.value = true;

  try {
    const { data } = await api.post('/auth/login', form);
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);

    const redirectUrl = localStorage.getItem('redirectUrl');
    if (redirectUrl) {
      localStorage.removeItem('redirectUrl');
      router.push(redirectUrl);
    } else {
      router.push(`/${data.role.toLowerCase()}`);
    }
  } catch (err) {
    if (err.response?.data?.field) {
      errors[err.response.data.field] = err.response.data.message;
    } else {
      alert(err.response?.data?.message || 'ارتباط با سرور برقرار نشد');
    }
  } finally {
    loading.value = false;
  }
};
</script>