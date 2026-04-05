<template>
  <div class="auth-container max-w-md mx-auto mt-10 p-6 bg-white shadow-lg rounded-lg">
    <div class="flex justify-center mb-6">
      <button @click="isLogin = true" :class="isLogin ? 'text-blue-600 border-b-2 border-blue-600' : ''" class="px-4 py-2">ورود</button>
      <button @click="isLogin = false" :class="!isLogin ? 'text-blue-600 border-b-2 border-blue-600' : ''" class="px-4 py-2">ثبت نام</button>
    </div>

    <form @submit.prevent="handleSubmit">
      <div v-if="!isLogin" class="space-y-4">
        <input v-model="form.name" type="text" placeholder="نام و نام خانوادگی" class="w-full border p-2 rounded" required>
        <input v-model="form.age" type="number" placeholder="سن" class="w-full border p-2 rounded" required>
        <select v-model="form.role" class="w-full border p-2 rounded">
          <option value="PLAYER">بازیکن هستم</option>
          <option value="COACH">مربی هستم</option>
        </select>
      </div>
      
      <div class="space-y-4 mt-4">
        <input v-model="form.phone" type="text" placeholder="شماره تلفن" class="w-full border p-2 rounded" required>
        <input v-if="!isLogin" v-model="form.email" type="email" placeholder="ایمیل (اختیاری)" class="w-full border p-2 rounded">
        <input v-model="form.password" type="password" placeholder="رمز عبور" class="w-full border p-2 rounded" required>
      </div>

      <button type="submit" class="w-full bg-blue-600 text-white py-2 mt-6 rounded hover:bg-blue-700">
        {{ isLogin ? 'ورود' : 'تایید ثبت نام' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const isLogin = ref(true)
const router = useRouter()
const form = reactive({ name: '', phone: '', email: '', age: null, role: 'PLAYER', password: '' })

const handleSubmit = async () => {
  const url = isLogin.value ? '/api/auth/login' : '/api/auth/register'
  try {
    const res = await axios.post(`http://YOUR_SERVER_IP:5000${url}`, form)
    if (isLogin.value) {
      localStorage.setItem('token', res.data.token)
      if (res.data.role === 'COACH') router.push('/coach-dashboard')
      else router.push('/player-dashboard')
    } else {
      alert("ثبت نام انجام شد. حالا وارد شوید")
      isLogin.value = true
    }
  } catch (err) {
    alert(err.response.data.error)
  }
}
</script>