const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;

exports.register = async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  // اعتبارسنجی بک‌اند
  if (!name || name.length < 3) return res.status(400).json({ field: 'name', message: 'نام باید حداقل ۳ کاراکتر باشد' });
  if (!email || !email.includes('@')) return res.status(400).json({ field: 'email', message: 'فرمت ایمیل نامعتبر است' });
  if (!password || password.length < 6) return res.status(400).json({ field: 'password', message: 'رمز عبور باید حداقل ۶ کاراکتر باشد' });
  if (!role || !['ADMIN', 'COACH', 'PLAYER'].includes(role)) return res.status(400).json({ field: 'role', message: 'لطفاً نقش را انتخاب کنید' });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email: email.toLowerCase(), password: hashedPassword, phone, role }
    });

// در هر دو تابع register و login
const token = jwt.sign(
  { id: user.id, role: user.role, teamId: user.teamId }, 
  JWT_SECRET, 
  { expiresIn: '365d' } // 'd' برای روز (day). یعنی 365 روز اعتبار دارد!
);
    
    // ارسال پیام موفقیت به فرانت‌اند
    res.status(201).json({ token, role: user.role, message: 'ثبت نام موفقیت آمیز بود' });

  } catch (err) {
    if (err.code === 'P2002') return res.status(400).json({ field: 'email', message: 'این ایمیل قبلاً ثبت شده است' });
    res.status(500).json({ message: 'خطای سرور در ثبت نام' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return res.status(400).json({ message: 'ایمیل و رمز عبور الزامی است' });

  try {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) return res.status(400).json({ field: 'email', message: 'کاربری با این ایمیل یافت نشد' });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ field: 'password', message: 'رمز عبور اشتباه است' });

// در هر دو تابع register و login
const token = jwt.sign(
  { id: user.id, role: user.role, teamId: user.teamId }, 
  JWT_SECRET, 
  { expiresIn: '365d' } // 'd' برای روز (day). یعنی 365 روز اعتبار دارد!
);

    res.json({ token, role: user.role, message: 'ورود موفقیت آمیز بود' });

  } catch (err) {
    res.status(500).json({ message: 'خطای سرور در ورود' });
  }
};