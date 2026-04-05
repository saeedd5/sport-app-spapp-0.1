<!-- فایل: frontend/src/components/player/PlayerProfileTab.vue -->
<template>
  <div class="bg-[#111827]/80 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-white/5 animate-fade-in">
    <h1 class="text-sm font-bold text-gray-100 mb-5 border-b border-white/5 pb-3">تنظیمات پروفایل من</h1>
    
    <form @submit.prevent="updateProfile" class="space-y-5">
      
      <!-- ================= بخش عکس، نام و ایمیل ================= -->
      <div class="flex items-center gap-4 mb-2 bg-[#0b0f19] p-3 rounded-xl border border-white/5">
        
        <!-- عکس پروفایل (با قابلیت آپلود) -->
        <div class="relative group cursor-pointer shrink-0" @click="triggerFileInput">
          <div class="w-16 h-16 rounded-full overflow-hidden border border-green-500/50 bg-[#1a2333] flex items-center justify-center shadow-[0_0_15px_rgba(34,197,94,0.1)]">
            <img v-if="profilePreview" :src="profilePreview" class="w-full h-full object-cover" />
            <span v-else class="text-xl text-gray-500">👤</span>
          </div>
          <div class="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span class="text-white text-[9px] font-bold">تغییر</span>
          </div>
          <input type="file" ref="fileInput" @change="handleFileChange" accept="image/*" class="hidden" />
        </div>
        
        <!-- نام و ایمیل -->
        <div class="flex-1 space-y-2">
          <input v-model="profileForm.name" type="text" class="w-full bg-transparent border-b border-white/10 text-white text-sm font-bold focus:border-green-500 p-1 outline-none transition-colors" placeholder="نام و نام خانوادگی">
          <!-- ایمیل قفل است تا تغییر نکند -->
          <input v-model="profileForm.email" type="email" class="w-full bg-transparent border-b border-white/5 text-gray-500 text-xs p-1 outline-none cursor-not-allowed" disabled title="ایمیل قابل تغییر نیست">
        </div>
      </div>

      <!-- ================= بخش شماره تماس و رمز عبور ================= -->
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-[10px] text-gray-500 mb-1 pl-1">شماره تماس</label>
          <input v-model="profileForm.phone" type="tel" dir="ltr" class="w-full bg-[#0b0f19] border border-white/5 text-gray-200 text-xs rounded-lg p-2.5 outline-none focus:border-green-500/50 transition-colors" placeholder="09...">
        </div>
        <div>
          <label class="block text-[10px] text-gray-500 mb-1 pl-1">تغییر رمز عبور (اختیاری)</label>
          <input v-model="profileForm.password" type="password" dir="ltr" class="w-full bg-[#0b0f19] border border-white/5 text-gray-200 text-xs rounded-lg p-2.5 outline-none focus:border-green-500/50 transition-colors" placeholder="رمز جدید...">
        </div>
      </div>

      <!-- ================= بخش مشخصات فیزیکی ================= -->
      <div class="bg-[#0b0f19]/50 p-3 rounded-xl border border-white/5 space-y-3">
        <h3 class="text-[10px] font-bold text-green-500/70 tracking-widest uppercase">مشخصات فیزیکی</h3>
        <div class="grid grid-cols-3 gap-2">
          <div><label class="block text-[10px] text-gray-500 mb-1 pl-1 text-center">سن</label><input v-model="profileForm.age" type="number" class="w-full bg-[#111827] border border-white/5 text-gray-200 text-xs rounded-lg p-2 outline-none text-center focus:border-green-500/50 transition-colors"></div>
          <div><label class="block text-[10px] text-gray-500 mb-1 pl-1 text-center">قد (cm)</label><input v-model="profileForm.height" type="number" class="w-full bg-[#111827] border border-white/5 text-gray-200 text-xs rounded-lg p-2 outline-none text-center focus:border-green-500/50 transition-colors"></div>
          <div><label class="block text-[10px] text-gray-500 mb-1 pl-1 text-center">وزن (kg)</label><input v-model="profileForm.weight" type="number" class="w-full bg-[#111827] border border-white/5 text-gray-200 text-xs rounded-lg p-2 outline-none text-center focus:border-green-500/50 transition-colors"></div>
        </div>
      </div>
      
      <!-- ================= بخش موقعیت و استان ================= -->
      <div class="grid grid-cols-2 gap-3 mt-4">
        <div>
          <label class="block text-[10px] text-gray-500 mb-1 pl-1">استان سکونت</label>
          <select v-model="profileForm.province" class="w-full bg-[#0b0f19] border border-white/5 text-gray-200 text-xs rounded-lg p-2.5 outline-none appearance-none focus:border-green-500/50 transition-colors">
            <option value="" disabled>انتخاب</option>
            <option v-for="prov in provinces" :key="prov" :value="prov">{{ prov }}</option>
          </select>
        </div>
        <div>
          <label class="block text-[10px] text-gray-500 mb-1 pl-1">پست اصلی (موقعیت)</label>
          <select v-model="profileForm.position" class="w-full bg-[#0b0f19] border border-white/5 text-gray-200 text-xs rounded-lg p-2.5 outline-none appearance-none focus:border-green-500/50 transition-colors">
            <option value="" disabled>انتخاب پست</option>
            <option v-for="pos in positionsList" :key="pos" :value="pos">{{ pos }}</option>
          </select>
        </div>
      </div>

      <!-- دکمه ذخیره -->
      <button type="submit" :disabled="savingProfile" class="w-full mt-6 bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-400 hover:to-teal-500 text-white font-bold py-3 text-sm rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.2)] transition-all disabled:opacity-50 flex justify-center items-center gap-2">
        <span v-if="savingProfile">
          <svg class="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        </span>
        {{ savingProfile ? 'در حال همگام‌سازی...' : '💾 ذخیره تغییرات پروفایل' }}
      </button>

    </form>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import api from '../../api'; // مطمئن شوید مسیر API درست است

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['profileUpdated']);

const savingProfile = ref(false);
const fileInput = ref(null);
const profilePreview = ref(null);
const selectedFile = ref(null);

const profileForm = reactive({
  name: '', email: '', phone: '', password: '', age: '', height: '', weight: '', province: '', position: ''
});

const provinces = ['تهران', 'خراسان رضوی', 'اصفهان', 'فارس', 'خوزستان', 'آذربایجان شرقی', 'مازندران', 'گیلان', 'سایر'];
const positionsList = ['دروازه‌بان (GK)', 'مدافع وسط (CB)', 'مدافع راست (RB)', 'مدافع چپ (LB)', 'هافبک دفاعی (CDM)', 'هافبک مرکزی (CM)', 'هافبک هجومی (CAM)', 'وینگر راست (RW)', 'وینگر چپ (LW)', 'مهاجم هدف (ST)'];

// ===== بخش اصلاح شده: پر کردن فرم با دیتای دریافتی =====
watch(() => props.initialData, (newData) => {
  if (newData) { // <-- اشتباه تایپی newVal اینجا اصلاح شد
    profileForm.name = newData.name || '';
    profileForm.email = newData.email || '';
    profileForm.phone = newData.phone || '';
    profileForm.age = newData.age || '';
    profileForm.height = newData.height || '';
    profileForm.weight = newData.weight || '';
    profileForm.province = newData.province || '';
    profileForm.position = newData.position || '';
    profilePreview.value = newData.profilePic || null;
  }
}, { immediate: true, deep: true });
// =======================================================

const triggerFileInput = () => fileInput.value.click();

const handleFileChange = (event) => {
  const file = event.target.files[0];
  if (file) {
    selectedFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      profilePreview.value = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const updateProfile = async () => {
  savingProfile.value = true;
  try {
    const formData = new FormData();
    
    Object.keys(profileForm).forEach(key => {
      if (key === 'password' && !profileForm[key]) return; 
      formData.append(key, profileForm[key] || '');
    });

    if (selectedFile.value) {
      formData.append('profilePic', selectedFile.value);
    }

    const { data } = await api.put('/auth/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    alert('✅ پروفایل با موفقیت بروزرسانی شد');
    profileForm.password = '';
    
    // ارسال کل دیتای جدید به پدر تا در صورت جابجایی تب ها اطلاعات پاک نشود
    emit('profileUpdated', data.user);
    
  } catch (err) {
    console.error(err);
    alert('❌ خطا در ذخیره پروفایل. لطفاً دوباره تلاش کنید.');
  } finally {
    savingProfile.value = false;
  }
};
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
/* حذف فلش‌های بالا و پایین در فیلدهای نامبر */
input[type=number]::-webkit-inner-spin-button, 
input[type=number]::-webkit-outer-spin-button { 
  -webkit-appearance: none; 
  margin: 0; 
}
input[type=number] {
  -moz-appearance: textfield;
}
</style>