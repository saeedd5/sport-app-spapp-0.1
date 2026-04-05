const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// دریافت تمام نوتیفیکیشن‌های کاربر لاگین شده
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'خطا در دریافت نوتیفیکیشن‌ها' });
  }
};