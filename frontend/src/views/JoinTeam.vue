<template>
  <div class="p-10 text-center">
    <h2 class="text-2xl mb-4">در حال افزودن شما به تیم...</h2>
    <p v-if="message" class="text-green-600 font-bold">{{ message }}</p>
    <p v-if="error" class="text-red-600 font-bold">{{ error }}</p>
    <button @click="goToPanel" class="mt-6 bg-blue-500 text-white px-4 py-2 rounded">ورود به پنل</button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../api';

const route = useRoute();
const router = useRouter();
const message = ref('');
const error = ref('');

onMounted(async () => {
  const token = route.params.token;
  try {
    const { data } = await api.post(`/teams/join/${token}`);
    message.value = data.message;
  } catch (err) {
    error.value = err.response?.data?.error || 'خطا در عضویت';
  }
});

const goToPanel = () => {
  const role = localStorage.getItem('role');
  router.push(`/${role.toLowerCase()}`);
};
</script>