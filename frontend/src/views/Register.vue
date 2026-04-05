<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100 px-4">
  <form @submit.prevent="handleRegister" class="space-y-4">

    <div class="w-full max-w-md p-8 space-y-4 bg-white rounded-lg shadow-lg">
      <h2 class="text-2xl font-bold text-center text-gray-800 mb-6">ثبت نام کاربر جدید</h2>
      
      <div>
        <input v-model="form.name" type="text" placeholder="نام و نام خانوادگی" class="w-full p-2 border rounded" :class="{'border-red-500': errors.name}">
        <p v-if="errors.name" class="text-xs text-red-500 mt-1">{{ errors.name }}</p>
      </div>

      <div>
        <input v-model="form.email" type="email" placeholder="ایمیل" class="w-full p-2 border rounded" :class="{'border-red-500': errors.email}">
        <p v-if="errors.email" class="text-xs text-red-500 mt-1">{{ errors.email }}</p>
      </div>

      <div>
        <input v-model="form.phone" type="tel" placeholder="شماره تلفن (اختیاری)" class="w-full p-2 border rounded">
      </div>

      <div>
        <input v-model="form.password" type="password" placeholder="رمز عبور" class="w-full p-2 border rounded" :class="{'border-red-500': errors.password}">
        <p v-if="errors.password" class="text-xs text-red-500 mt-1">{{ errors.password }}</p>
      </div>

      <div>
        <select v-model="form.role" class="w-full p-2 border rounded bg-white" :class="{'border-red-500': errors.role}">
          <option value="" disabled>نقش کاربری خود را انتخاب کنید...</option>
          <option value="ADMIN">مدیریت</option>
          <option value="COACH">مربی</option>
          <option value="PLAYER">بازیکن</option>
        </select>
        <p v-if="errors.role" class="text-xs text-red-500 mt-1">{{ errors.role }}</p>
      </div>

       <button 
            type="submit" 
            :disabled="loading"
            class="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:opacity-50">
            {{ loading ? 'در حال ثبت نام...' : 'ثبت نام' }}
          </button>



      <p class="text-sm text-center text-gray-600 mt-4">
        قبلاً ثبت نام کرده‌اید؟ <router-link to="/login" class="text-blue-500">ورود</router-link>
      </p>
    </div>
    </form>

  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api';

const form = reactive({ name: '', email: '', phone: '', password: '', role: '' });
const errors = reactive({ name: '', email: '', password: '', role: '' });
const loading = ref(false);
const router = useRouter();

const handleRegister = async () => {
  // پاک کردن ارورهای قبلی
  Object.keys(errors).forEach(k => errors[k] = '');
  loading.value = true;

  try {
    const { data } = await api.post('/auth/register', form);
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    router.push(`/${data.role.toLowerCase()}`); // انتقال خودکار به پنل کاربری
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