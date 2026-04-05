const AdminJSModule = require('adminjs');
const AdminJS = AdminJSModule.default || AdminJSModule;

const AdminJSExpressModule = require('@adminjs/express');
const AdminJSExpress = AdminJSExpressModule.default || AdminJSExpressModule;

const { Database, Resource } = require('@adminjs/prisma');
// نکته کلیدی اینجاست: علاوه بر PrismaClient خود Prisma را هم برای خواندن ساختار دیتابیس وارد می‌کنیم
const { PrismaClient, Prisma } = require('@prisma/client'); 

AdminJS.registerAdapter({ Database, Resource });

const prisma = new PrismaClient();

// این تابع ساختار دقیق جداول شما را از هسته پریزما استخراج می‌کند
// این همان چیزی است که AdminJS بدون ارور آن را می‌فهمد
const dmmfModels = Prisma.dmmf.datamodel.models;
const getModel = (modelName) => dmmfModels.find((m) => m.name === modelName);

const setupAdminJS = (app) => {
  const adminOptions = {
    // معرفی جداول با استفاده از تابع getModel
    resources: [
      { resource: { model: getModel('User'), client: prisma }, options: { navigation: { name: 'کاربران و تیم‌ها' } } },
      { resource: { model: getModel('Team'), client: prisma }, options: { navigation: { name: 'کاربران و تیم‌ها' } } },
      { resource: { model: getModel('Practice'), client: prisma }, options: { navigation: { name: 'فعالیت‌ها' } } },
      { resource: { model: getModel('DailyEvaluation'), client: prisma }, options: { navigation: { name: 'ارزیابی‌ها' } } },
      { resource: { model: getModel('MonthlyEvaluation'), client: prisma }, options: { navigation: { name: 'ارزیابی‌ها' } } },
      { resource: { model: getModel('Notification'), client: prisma }, options: { navigation: { name: 'سیستم' } } },
    ],
    rootPath: '/superadmin',
     loginPath: '/superadmin/login',
    branding: {
      companyName: 'مدیریت کل سیستم',
      softwareBrothers: false, 
      logo: false,
      // ---- این دو خط را اضافه کنید ----
      theme: 'dark', // تم را روی دارک تنظیم می‌کند
      withMadeWithLove: false, // حذف عبارت "Made with..." از فوتر
      // -------------------------------
    },

      assets: {
      styles: ['/dark-theme.css'],
    },
  };

  const admin = new AdminJS(adminOptions);

  const adminRouter = AdminJSExpress.buildAuthenticatedRouter(
    admin,
    {
      authenticate: async (email, password) => {
        if (
          email === process.env.SUPER_ADMIN_EMAIL &&
          password === process.env.SUPER_ADMIN_PASSWORD
        ) {
          return { email, role: 'superadmin' };
        }
        return null; 
      },
      cookieName: 'superadmin-session',
      cookiePassword: process.env.COOKIE_PASSWORD || 'very-secret-password-min-32-chars-long',
    },
    null,
    {
      resave: false,
      saveUninitialized: true,
           cookie: {
        maxAge: 6 * 60 * 60 * 1000, // ۶ ساعت به میلی‌ثانیه
      },
    }
  );

  app.use(admin.options.rootPath, adminRouter);
  
  console.log(`✅ AdminJS Router is attached to /superadmin`);
};

module.exports = setupAdminJS;