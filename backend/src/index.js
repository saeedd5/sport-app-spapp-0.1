const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path'); // <-- این خط را اضافه کنید

const notificationRoutes = require('./routes/notificationRoutes');
const authRoutes = require('./routes/authRoutes');
const teamRoutes = require('./routes/teamRoutes');
const setupAdminJS = require('./adminPanel'); 

dotenv.config();

const app = express();

// ۱. تنظیم CORS
app.use(cors({ origin: ['http://187.77.219.229:4006', 'http://187.77.219.229:4005'] }));
app.use(express.static(path.join(__dirname, '../public')));
// ۲. لود کردن پنل ادمین (بسیار مهم: حتماً باید قبل از express.json باشد)
setupAdminJS(app);

// ۳. پارس کردن بادی درخواست‌ها
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// ۴. تنظیمات پوشه آپلود
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}
app.use('/uploads', express.static('uploads'));

// ۵. متصل کردن مسیرهای API
app.use('/api/auth', authRoutes);
app.use('/api', teamRoutes); 
app.use('/api/notifications', notificationRoutes);

const PORT = process.env.PORT || 4005;

// ۶. اجرای سرور (بدون نیاز به then و catch چون تابع سینک است)
app.listen(PORT, () => {
    console.log(`🚀 Backend on http://187.77.219.229:${PORT}`);
    console.log(`🔑 Super Admin at http://187.77.219.229:${PORT}/superadmin`);
});


