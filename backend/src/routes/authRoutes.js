// فایل: backend/src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const multer = require('multer');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const prisma = new PrismaClient();

// ۱. بررسی و ساخت پوشه uploads اگر وجود نداشت (بسیار مهم برای جلوگیری از ارور 500)
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads', { recursive: true });
}

// ۲. تنظیمات دقیق Multer برای آپلود عکس
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // جایگزینی کاراکترهای غیرمجاز در نام فایل
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
    cb(null, Date.now() + '-' + safeName);
  }
});

// فیلتر کردن فقط برای عکس‌ها
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('فقط فرمت عکس مجاز است!'), false);
  }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

// مسیرهای لاگین و ثبت نام
router.post('/register', authController.register);
router.post('/login', authController.login);

// ۳. مسیر آپدیت پروفایل (ایمن شده)
router.put('/profile', auth, upload.single('profilePic'), async (req, res) => {
  try {
    // استخراج فیلدها از req.body (چون FormData است، همه چیز رشته (String) به دست ما می‌رسد)
    const { name, email, phone, password, age, height, weight, province, position } = req.body;
    
    // تبدیل هوشمند فیلدهای عددی
    const updateData = {
      name: name || undefined, // اگر نام خالی نبود آپدیت کن
      phone: phone || null,
      province: province || null,
      position: position || null,
      // اگر کاربر مقدار عددی وارد کرده بود، آن را تبدیل کن، در غیر این صورت null بگذار
      age: age && !isNaN(parseInt(age)) ? parseInt(age) : null,
      height: height && !isNaN(parseInt(height)) ? parseInt(height) : null,
      weight: weight && !isNaN(parseInt(weight)) ? parseInt(weight) : null,
    };

    // اگر پسورد ارسال شده بود (و خالی نبود)، آن را هش کن
    if (password && password.trim().length > 0) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    // اگر عکسی آپلود شده بود، آدرس آن را تولید کن
    if (req.file) {
      const baseUrl = process.env.BACKEND_URL || 'http://187.77.219.229:4005';
      updateData.profilePic = `${baseUrl}/uploads/${req.file.filename}`;
    }

    // اجرای آپدیت در دیتابیس
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      // فقط فیلدهای مورد نیاز را به فرانت‌اند برگردان (امنیت)
      select: {
        id: true,
        name: true,
        email: true,
        profilePic: true,
        role: true
      }
    });

    res.json({ message: 'پروفایل با موفقیت بروزرسانی شد', user: updatedUser });
    
  } catch (err) {
    // چاپ دقیق ارور در ترمینال سرور برای عیب‌یابی
    console.error("🔥 خطای آپدیت پروفایل:", err);
    res.status(500).json({ message: 'خطای داخلی سرور در بروزرسانی پروفایل' });
  }
});

module.exports = router;