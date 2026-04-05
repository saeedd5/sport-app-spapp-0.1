<!-- فایل: frontend/src/components/MonthlyEvaluationModal.vue -->
<template>
  <div v-if="isVisible" class="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-2 md:p-6">
    <div class="bg-gray-100 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
      
      <div class="bg-teal-700 text-white p-5 flex justify-between items-center shadow-md z-10">
        <h3 class="font-bold text-xl">📊 گزارش فنی و آنالیز ماهانه: {{ player?.name }}</h3>
        <button @click="close" class="text-white hover:text-red-300 text-3xl transition">&times;</button>
      </div>

      <div class="p-6 overflow-y-auto flex-1 space-y-8">
          <!-- ایجاد بخش‌ها با حلقه هوشمند v-for -->
          <div v-for="(section, idx) in formSections" :key="idx" 
               class="p-6 rounded-xl shadow-sm border" 
               :class="section.isMental ? 'bg-purple-50 border-purple-200' : 'bg-white border-gray-200'">
            
            <h4 class="font-bold text-lg mb-5 border-b pb-2 flex items-center gap-2" 
                :class="section.isMental ? 'text-purple-800 border-purple-200' : 'text-gray-800 border-gray-100'">
              <span>{{ section.icon }}</span> {{ section.title }}
            </h4>
            
            <div class="grid md:grid-cols-2 gap-x-8 gap-y-6">
              <div v-for="field in section.fields" :key="field.key" class="bg-white/50 p-2 rounded">
                <label class="flex justify-between text-sm font-bold mb-2" 
                       :class="section.isMental ? 'text-purple-700' : 'text-gray-700'">
                  <span>{{ field.label }}</span>
                  <span class="px-2 py-0.5 rounded text-white text-xs" 
                        :class="[
                          form[field.key] < 4 ? 'bg-red-500' : 
                          form[field.key] < 8 ? 'bg-yellow-500' : 'bg-green-500'
                        ]">
                    {{ form[field.key] }} / 10
                  </span>
                </label>
                <input v-model="form[field.key]" type="range" min="1" max="10" 
                       class="w-full h-2 rounded-lg appearance-none cursor-pointer"
                       :class="section.isMental ? 'bg-purple-200 accent-purple-600' : 'bg-gray-200 accent-teal-600'">
              </div>
            </div>
          </div>
          <!-- بخش ۶: جمع‌بندی ماهانه -->
          <div class="bg-white p-6 rounded-xl shadow-sm border border-blue-200">
            <h4 class="font-bold text-lg text-blue-800 mb-5 border-b border-blue-100 pb-2">📈 جمع‌بندی و آنالیز مربی</h4>
            
            <div class="space-y-8">
              <!-- روند پیشرفت -->
              <div>
                <label class="block font-bold text-gray-700 mb-3">روند پیشرفت نسبت به ماه قبل:</label>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <label v-for="opt in ['🔼 پیشرفت زیاد', '⬆️ پیشرفت متوسط', '➖ بدون تغییر', '🔽 افت عملکرد']" :key="opt"
                         class="flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition hover:bg-blue-50"
                         :class="form.sumProgress === opt ? 'bg-blue-100 border-blue-500 ring-2 ring-blue-200' : 'bg-white'">
                    <input type="radio" :value="opt" v-model="form.sumProgress" class="hidden">
                    <span class="text-sm font-medium text-gray-800">{{ opt }}</span>
                  </label>
                </div>
              </div>
              <!-- نقاط قوت -->
              <div>
                <label class="block font-bold text-gray-700 mb-2">نقاط قوت اصلی بازیکن (حداکثر ۲۰۰ حرف):</label>
                <div class="flex flex-wrap gap-2 mb-2">
                  <span v-for="chip in ['تکنیک خوب', 'سرعت بالا', 'هوش بازی', 'تلاش زیاد', 'روحیه تیمی']" :key="chip"
                        @click="addSmartText('sumStrengths', chip)"
                        class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs cursor-pointer hover:bg-green-200 transition border border-green-200">+ {{ chip }}</span>
                </div>
                <textarea v-model="form.sumStrengths" maxlength="200" rows="2" class="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 focus:outline-none" placeholder="انتخاب کنید یا تایپ کنید..."></textarea>
              </div>
              <!-- موارد قابل بهبود -->
              <div>
                <label class="block font-bold text-gray-700 mb-2">مواردی که نیاز به بهبود دارد:</label>
                <div class="flex flex-wrap gap-2 mb-2">
                  <span v-for="chip in ['افزایش تمرکز', 'افزایش استقامت', 'تصمیم‌گیری سریع‌تر', 'تقویت پای ضعیف', 'افزایش نظم']" :key="chip"
                        @click="addSmartText('sumImprovements', chip)"
                        class="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs cursor-pointer hover:bg-orange-200 transition border border-orange-200">+ {{ chip }}</span>
                </div>
                <textarea v-model="form.sumImprovements" maxlength="200" rows="2" class="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 focus:outline-none" placeholder="انتخاب کنید یا تایپ کنید..."></textarea>
              </div>
              <!-- توصیه تمرینی -->
              <div>
                <label class="block font-bold text-gray-700 mb-3">توصیه و تمرکز تمرینی برای ماه آینده (چند انتخابی):</label>
                <div class="flex flex-wrap gap-3">
                  <button v-for="focus in ['تکنیک', 'تاکتیک', 'بدنی', 'ذهنی']" :key="focus"
                          @click="toggleNextFocus(focus)"
                          class="px-4 py-2 rounded-lg border transition font-medium text-sm flex items-center gap-2"
                          :class="form.sumNextFocus.includes(focus) ? 'bg-teal-600 text-white border-teal-700 shadow-md' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'">
                    <span class="w-4 h-4 rounded border flex items-center justify-center" :class="form.sumNextFocus.includes(focus) ? 'bg-white text-teal-600' : 'border-gray-400'">
                      <svg v-if="form.sumNextFocus.includes(focus)" class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                    </span>
                    تمرکز روی {{ focus }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      <div class="bg-white p-5 border-t flex gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-10">
        <button @click="submit" :disabled="submitting" class="flex-1 bg-teal-600 text-white py-3 rounded-xl font-bold text-lg hover:bg-teal-700 transition disabled:bg-gray-400 shadow-lg">
          {{ submitting ? 'در حال پردازش...' : '💾 ثبت نهایی کارنامه ماهانه' }}
        </button>
        <button @click="close" class="px-8 bg-gray-200 text-gray-700 py-3 rounded-xl hover:bg-gray-300 font-bold transition">انصراف</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import api from '../api';

const props = defineProps({
  player: { type: Object, required: true },
  isVisible: { type: Boolean, default: false }
});

const emit = defineEmits(['close']);

const submitting = ref(false);

const getInitialMonthlyForm = () => ({
  techControl: 5, techDribble: 5, techPressure: 5, techShortPass: 5, techLongPass: 5, techVision: 5, techShooting: 5, techFinishing: 5, techWeakFoot: 5, techHeading: 5,
  tacPositioning: 5, tacOffBall: 5, tacSystem: 5, tacDecision: 5, tacDefense: 5, tacPressing: 5, tacTransition: 5,
  phySpeed: 5, phyAcceleration: 5, phyAgility: 5, phyStamina: 5, phyStrength: 5, phyBalance: 5,
  menConfidence: 5, menMotivation: 5, menFocus: 5, menReaction: 5, menCompetitive: 5, menCoachability: 5, menDiscipline: 5,
  perCoachRespect: 5, perTeamRespect: 5, perTeamwork: 5, perResponsibility: 5, perEmotionControl: 5, perLeadership: 5,
  sumProgress: '➖ بدون تغییر', sumStrengths: '', sumImprovements: '', sumNextFocus: []
});

const form = reactive(getInitialMonthlyForm());

const formSections = [ { title: 'مهارت‌های تکنیکی', icon: '🟦', isMental: false, fields: [ { key: 'techControl', label: 'کنترل توپ' }, { key: 'techDribble', label: 'دریبل و عبور' }, { key: 'techPressure', label: 'حفظ توپ زیر فشار' }, { key: 'techShortPass', label: 'پاس کوتاه' }, { key: 'techLongPass', label: 'پاس بلند' }, { key: 'techVision', label: 'دید بازی' }, { key: 'techShooting', label: 'شوت‌زنی' }, { key: 'techFinishing', label: 'تمام‌کنندگی' }, { key: 'techWeakFoot', label: 'بازی با پای ضعیف' }, { key: 'techHeading', label: 'ضربه سر' } ] }, { title: 'درک تاکتیکی', icon: '🧠', isMental: false, fields: [ { key: 'tacPositioning', label: 'جای‌گیری در زمین' }, { key: 'tacOffBall', label: 'حرکت بدون توپ' }, { key: 'tacSystem', label: 'درک سیستم بازی' }, { key: 'tacDecision', label: 'تصمیم‌گیری در لحظه' }, { key: 'tacDefense', label: 'درک فاز دفاعی' }, { key: 'tacPressing', label: 'درک پرس تیمی' }, { key: 'tacTransition', label: 'انتقال دفاع ↔ حمله' } ] }, { title: 'آمادگی جسمانی', icon: '🏃‍♂️', isMental: false, fields: [ { key: 'phySpeed', label: 'سرعت' }, { key: 'phyAcceleration', label: 'شتاب اولیه' }, { key: 'phyAgility', label: 'چابکی' }, { key: 'phyStamina', label: 'استقامت' }, { key: 'phyStrength', label: 'قدرت بدنی' }, { key: 'phyBalance', label: 'تعادل و هماهنگی' } ] }, { title: 'ویژگی‌های ذهنی (بسیار مهم)', icon: '🔥', isMental: true, fields: [ { key: 'menConfidence', label: 'اعتماد به نفس' }, { key: 'menMotivation', label: 'انگیزه تمرین' }, { key: 'menFocus', label: 'تمرکز در تمرین/بازی' }, { key: 'menReaction', label: 'واکنش به اشتباهات' }, { key: 'menCompetitive', label: 'روحیه رقابت‌پذیری' }, { key: 'menCoachability', label: 'پذیرش مربی' }, { key: 'menDiscipline', label: 'نظم فردی' } ] }, { title: 'شخصیت و رفتار تیمی', icon: '🤝', isMental: false, fields: [ { key: 'perCoachRespect', label: 'احترام به مربی' }, { key: 'perTeamRespect', label: 'احترام به هم‌تیمی' }, { key: 'perTeamwork', label: 'همکاری تیمی' }, { key: 'perResponsibility', label: 'مسئولیت‌پذیری' }, { key: 'perEmotionControl', label: 'کنترل هیجانات' }, { key: 'perLeadership', label: 'روحیه رهبری' } ] } ];

const close = () => { emit('close'); };

const addSmartText = (field, text) => { if (!form[field].includes(text)) form[field] += (form[field] ? '، ' : '') + text; };

const toggleNextFocus = (focus) => {
  const index = form.sumNextFocus.indexOf(focus);
  if (index > -1) form.sumNextFocus.splice(index, 1);
  else form.sumNextFocus.push(focus);
};

const submit = async () => {
  submitting.value = true;
  try {
    const payload = { playerId: props.player.id, ...form };
    await api.post('/coach/evaluate/monthly', payload);
    alert('✅ گزارش ماهانه با موفقیت در سیستم ثبت شد!');
    close();
  } catch (err) {
    alert('❌ خطا در ارتباط با سرور.');
  } finally {
    submitting.value = false;
  }
};
</script>