const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;
module.exports = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'دسترسی غیرمجاز. توکن وجود ندارد.' });

  try {
  const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified; // اطلاعات کاربر را به درخواست میچسبانیم
    next();
  } catch (err) {
    res.status(400).json({ message: 'توکن نامعتبر یا منقضی شده است.' });
  }
};