const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const QRCode = require('qrcode');

const prisma = new PrismaClient();
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://187.77.219.229:4006';
const { toDate } = require('date-fns-tz');



// 1. دریافت تیم‌های مدیر
exports.getAdminTeams = async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'شما مدیر نیستید' });

  try {
    const teams = await prisma.team.findMany({ where: { adminId: req.user.id } });
    
    const teamsWithQr = await Promise.all(teams.map(async (team) => {
      const joinUrl = `${FRONTEND_URL}/join/${team.token}`;
      const qrCode = await QRCode.toDataURL(joinUrl);
      return { ...team, qrCode };
    }));

    res.json(teamsWithQr);
  } catch (err) {
    res.status(500).json({ message: 'خطا در دریافت لیست تیم‌ها' });
  }
};

// 2. ساخت تیم جدید توسط مدیر
exports.createTeam = async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'شما مدیر نیستید' });
  
  const { name, imageUrl } = req.body;
  if (!name) return res.status(400).json({ message: 'نام تیم الزامی است' });

  try {
    const teamToken = crypto.randomBytes(16).toString('hex');
    const team = await prisma.team.create({
      data: { name, imageUrl, token: teamToken, adminId: req.user.id }
    });

    const joinUrl = `${FRONTEND_URL}/join/${team.token}`;
    const qrCode = await QRCode.toDataURL(joinUrl);

    res.status(201).json({ team, qrCode, message: 'تیم با موفقیت ایجاد شد' });
  } catch (err) {
    res.status(500).json({ message: 'خطا در ایجاد تیم' });
  }
};

// ----- توابع جدید برای بازیکن و مربی -----

// 3. دریافت اطلاعات تیم برای مربی و بازیکن
exports.getMyTeam = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ 
      where: { id: req.user.id }, 
      include: { team: true } 
    });

    if (!user.teamId) {
      // به جای ارور 500، ارور 404 میدهیم تا فرانت‌اند بفهمد کاربر تیم ندارد
      return res.status(404).json({ message: 'شما هنوز در هیچ تیمی عضو نشده‌اید.' });
    }

    // گرفتن لیست تمام اعضای تیم
   const teamMembers = await prisma.user.findMany({
      where: { teamId: user.teamId },
      select: { 
        id: true, name: true, role: true, email: true, 
        profilePic: true, position: true 
      }
    });

    res.json({
      team: user.team,
      coaches: teamMembers.filter(m => m.role === 'COACH'),
      players: teamMembers.filter(m => m.role === 'PLAYER'),
      me: user
    });
  } catch (err) {
    res.status(500).json({ message: 'خطا در دریافت اطلاعات تیم' });
  }
};

// 4. پیوستن به تیم از طریق اسکن QR Code
exports.joinTeam = async (req, res) => {
  if (req.user.role === 'ADMIN') {
    return res.status(403).json({ message: 'مدیر سیستم نمی‌تواند عضو تیم شود.' });
  }

  try {
    const team = await prisma.team.findUnique({ where: { token: req.params.token } });
    if (!team) return res.status(404).json({ message: 'کد QR نامعتبر است یا تیم حذف شده.' });

    // آپدیت کردن کاربر و قرار دادن او در تیم
    await prisma.user.update({
      where: { id: req.user.id },
      data: { teamId: team.id }
    });

    res.json({ message: `شما با موفقیت به تیم ${team.name} پیوستید!`, team });
  } catch (err) {
    res.status(500).json({ message: 'خطا در عضویت در تیم' });
  }
};






// 5. ذخیره فرم ارزیابی روزانه توسط مربی
// 5. ذخیره فرم ارزیابی روزانه توسط مربی
exports.saveDailyEvaluation = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'فقط مربیان دسترسی دارند' });

  const { playerId, focus, workRate, techQuality, decision, intensity, fatigue, injury } = req.body;

  try {
    const evaluation = await prisma.dailyEvaluation.create({
      data: {
        playerId: parseInt(playerId),
        coachId: req.user.id,
        // تبدیل استرینگ های HTML به اعداد صحیح (Int) برای Prisma
        focus: parseInt(focus), 
        workRate: parseInt(workRate), 
        techQuality: parseInt(techQuality), 
        decision: parseInt(decision), 
        intensity: parseInt(intensity), 
        fatigue, // اینها چون String هستند نیازی به تغییر ندارند
        injury
      }
    });
    res.status(201).json({ message: 'اطلاعات بازیکن با موفقیت ثبت شد!', evaluation });
  } catch (err) {
    console.error("ارور ذخیره ارزیابی:", err);
    res.status(500).json({ message: 'خطا در ثبت اطلاعات' });
  }
};




// 6. ذخیره فرم ارزیابی ماهانه (حرفه‌ای)
// جایگزین تابع saveMonthlyEvaluation در teamController.js

exports.saveMonthlyEvaluation = async (req, res) => {
  if (req.user.role !== 'COACH') {
    // استفاده از return برای توقف فوری تابع
    return res.status(403).json({ message: 'عدم دسترسی' });
  }

  try {
    const payload = req.body;
    const { playerId, sumProgress, sumStrengths, sumImprovements, sumNextFocus, ...sliders } = payload;

    const parsedSliders = {};
    for (const key in sliders) {
      parsedSliders[key] = parseInt(sliders[key]);
    }

    // ۱. ثبت ارزیابی در دیتابیس
    const evaluation = await prisma.monthlyEvaluation.create({
      data: {
        playerId: parseInt(playerId),
        coachId: req.user.id,
        ...parsedSliders,
        sumProgress,
        sumStrengths,
        sumImprovements,
        sumNextFocus
      }
    });

    // ۲. ساخت نوتیفیکیشن برای بازیکن
    const coach = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (coach) {
      await prisma.notification.create({
        data: {
          userId: parseInt(playerId),
          message: `مربی ${coach.name} در تاریخ ${new Date().toLocaleDateString('fa-IR')} برای شما آنالیز ماهانه ثبت کرد.`
        }
      });
    }

    // ۳. ارسال یک پاسخ نهایی و موفقیت‌آمیز
    // این تنها res.json در کل بدنه try است
    return res.status(201).json({ message: 'گزارش فنی ماهانه با موفقیت ثبت شد!', evaluation });

  } catch (err) {
    console.error("ارور ماهانه:", err);
    // در صورت بروز خطا هم فقط یک پاسخ ارسال می‌شود
    return res.status(500).json({ message: 'خطا در ثبت گزارش ماهانه' });
  }
};




// 7. دریافت آرشیو تمام ارزیابی‌های ثبت شده توسط مربی
exports.getEvaluationArchive = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });

  try {
    const coachId = req.user.id;
    
    // اجرای همزمان دو کوئری برای سرعت بیشتر
    const [daily, monthly] = await Promise.all([
      // دریافت ارزیابی‌های روزانه
      prisma.dailyEvaluation.findMany({
        where: { coachId },
        include: { player: { select: { name: true } } }, // نام بازیکن را هم بگیر
        orderBy: { createdAt: 'desc' } // جدیدترین‌ها اول
      }),
      // دریافت ارزیابی‌های ماهانه
      prisma.monthlyEvaluation.findMany({
        where: { coachId },
        include: { player: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    res.json({ daily, monthly });
  } catch (err) {
    console.error("Archive Error:", err);
    res.status(500).json({ message: 'خطا در دریافت آرشیو' });
  }
};







// 8. ثبت تمرین جدید توسط مربی
exports.createPractice = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });

  try {
    const coach = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!coach || !coach.teamId) {
      return res.status(400).json({ message: 'مربی به تیمی متصل نیست' });
    }

    const { date, startTime, duration, location, focus, notes } = req.body;

    
        // ۱. ترکیب تاریخ و ساعت به صورت یک رشته (String) استاندارد
    
    // ۲. تبدیل رشته به یک آبجکت Date واقعی با منطقه زمانی تهران

const finalPracticeDate = new Date(`${date}T${startTime}:00+03:30`);


    const practice = await prisma.practice.create({
      data: {
        teamId: coach.teamId,
        coachId: coach.id,
       date: finalPracticeDate,
        startTime,
        duration: parseInt(duration),
        location,
        focus,
        notes
      }
    });

    res.status(201).json({ message: 'تمرین با موفقیت برای تیم ثبت شد!', practice });
  } catch (err) {
    console.error("Practice Create Error:", err);
    res.status(500).json({ message: 'خطا در ثبت تمرین' });
  }
};

// 9. دریافت تمرین‌های آینده تیم
// 9. دریافت تمرین‌های آینده تیم
exports.getTeamPractices = async (req, res) => {
  try {
    // ۱. گرفتن اطلاعات تازه کاربر مستقیم از دیتابیس (برای حل مشکل توکن قدیمی)
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    
    // اگر کاربر تیمی نداشت، لیست خالی برگردان
    if (!user || !user.teamId) {
      return res.json([]); 
    }

    // ۲. تنظیم زمان به ابتدای امروز (۰۰:۰۰) تا تمرینات امروز هم نمایش داده شوند
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // ۳. دریافت تمرینات از دیتابیس
      const practices = await prisma.practice.findMany({
        where: {
          teamId: user.teamId,
          date: { gte: startOfToday },
          isAttendanceTaken: false // <-- فقط آنهایی که حضور غیاب نشده‌اند
        },
        orderBy: { date: 'asc' }
      });
      res.json(practices);

  } catch (err) {
    console.error("خطا در دریافت تمرینات:", err);
    res.status(500).json({ message: 'خطا در دریافت تمرین‌ها' });
  }
};






// 10. دریافت آرشیو تمرینات تیم‌ها برای مدیر
exports.getAdminPractices = async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'عدم دسترسی' });

  try {
    const practices = await prisma.practice.findMany({
      where: {
        team: { adminId: req.user.id } // فقط تمرینات تیم‌هایی که مال این مدیر هستند
      },
      include: {
        team: { select: { name: true } } // نام تیم را هم به همراه تمرین بفرست
      },
      orderBy: { date: 'desc' } // از جدیدترین به قدیمی‌ترین
    });

    res.json(practices);
  } catch (err) {
    console.error("خطا در دریافت آرشیو مدیر:", err);
    res.status(500).json({ message: 'خطا در دریافت آرشیو تمرینات' });
  }
};



// 11. دریافت آرشیو تمام تمرینات ثبت شده برای تیم‌های یک مدیر
exports.getAdminPracticesArchive = async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'شما مدیر نیستید' });

  try {
    // ۱. ابتدا پیدا میکنیم این مدیر چه تیم هایی دارد
    const myTeams = await prisma.team.findMany({
      where: { adminId: req.user.id },
      select: { id: true }
    });
    
    // استخراج آیدی تیم ها به صورت یک آرایه مثلا [1, 2, 3]
    const teamIds = myTeams.map(team => team.id);

    // اگر مدیر تیمی نداشت، لیست خالی برمیگردانیم
    if (teamIds.length === 0) return res.json([]);

    // ۲. حالا تمام تمریناتی که متعلق به این تیم ها هستند را میگیریم
    const practices = await prisma.practice.findMany({
      where: {
        teamId: { in: teamIds } // تمریناتی که آیدی تیم آنها در لیست تیم های مدیر باشد
      },
      include: {
        team: { select: { name: true } } // نام تیم را هم به همراه تمرین میگیریم تا مدیر بداند تمرین برای کدام تیم است
      },
      orderBy: { date: 'desc' } // جدیدترین تمرینات اول باشند
    });

    res.json(practices);
  } catch (err) {
    console.error("Admin Archive Error:", err);
    res.status(500).json({ message: 'خطا در دریافت آرشیو تمرینات' });
  }
};










// 11. ثبت ترکیب جدید توسط مربی
exports.saveLineup = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });

  const { formation, players } = req.body; // players یک آرایه از { positionIndex, playerId } است
  
  try {
    const coach = await prisma.user.findUnique({ where: { id: req.user.id } });

    // ساخت یک ترکیب جدید
    const lineup = await prisma.matchLineup.create({
      data: {
        teamId: coach.teamId,
        coachId: coach.id,
        formation,
        players: {
          create: players.map(p => ({
            positionIndex: p.positionIndex,
            playerId: p.playerId
          }))
        }
      }
    });

    res.status(201).json({ message: 'ترکیب تیم با موفقیت روی تخته تاکتیک ثبت شد!', lineup });
  } catch (err) {
    console.error("Lineup Error:", err);
    res.status(500).json({ message: 'خطا در ثبت ترکیب' });
  }
};




// 12. دریافت آخرین ترکیب تیم (برای داشبورد بازیکنان و مربی)
// 12. دریافت آخرین ترکیب تیم (نسخه اصلاح شده و ضد-باگ)
exports.getLatestLineup = async (req, res) => {
  try {
    // ۱. گرفتن اطلاعات تازه کاربر مستقیم از دیتابیس (برای حل مشکل توکن قدیمی)
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    
    // اگر کاربر تیمی نداشت، پاسخ null برگردان (که در فرانت‌اند یعنی "ترکیب نیست")
    if (!user || !user.teamId) {
      return res.json(null); 
    }

    // ۲. حالا با teamId مطمئن، آخرین ترکیب را از دیتابیس پیدا کن
    const lineup = await prisma.matchLineup.findFirst({
      where: { teamId: user.teamId }, // استفاده از teamId تازه از دیتابیس
      orderBy: { createdAt: 'desc' },
      include: {
        players: {
          include: { player: { select: { id: true, name: true } } }
        }
      }
    });
    
    res.json(lineup);
  } catch (err) {
    console.error("Get Lineup Error:", err);
    res.status(500).json({ message: 'خطا در دریافت ترکیب' });
  }
};


// 13. دریافت آرشیو ترکیب‌های تیم (برای مربی)
exports.getLineupsArchive = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });

  try {
    const lineups = await prisma.matchLineup.findMany({
      where: { coachId: req.user.id },
      orderBy: { createdAt: 'desc' }, // جدیدترین‌ها اول
      include: {
        players: {
          include: { player: { select: { id: true, name: true } } }
        }
      }
    });
    res.json(lineups);
  } catch (err) {
    console.error("Lineup Archive Error:", err);
    res.status(500).json({ message: 'خطا در دریافت آرشیو ترکیب‌ها' });
  }
};






// 14. محاسبه و دریافت برترین بازیکنان ماه تیم
exports.getTopPlayersOfMonth = async (req, res) => {
  try {
    // ۱. پیدا کردن تیم کاربر (مهم نیست کاربر مربی است یا بازیکن، مال تیم خودش را میبیند)
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user || !user.teamId) return res.json(null);

    // ۲. پیدا کردن تاریخ شروع ماه جاری (برای اینکه فقط ارزیابی‌های این ماه محاسبه شود)
    const startOfMonth = new Date();
    startOfMonth.setDate(1); // روز اول همین ماه
    startOfMonth.setHours(0, 0, 0, 0);

    // ۳. دریافت تمام ارزیابی‌های ماهانه ثبت شده برای این تیم در ماه جاری
    // چون تیم آیدی در جدول ارزیابی نیست، از طریق join به player میفهمیم ارزیابی مال کدام تیم است
    const currentMonthEvaluations = await prisma.monthlyEvaluation.findMany({
      where: {
        createdAt: { gte: startOfMonth },
        player: { teamId: user.teamId }
      },
      include: {
        player: { select: { id: true, name: true } } // نام بازیکن را نیاز داریم
      }
    });

    if (currentMonthEvaluations.length === 0) {
      return res.json({ message: "هنوز ارزیابی در این ماه ثبت نشده است." });
    }

    // ۴. پردازش و امتیازدهی به بازیکنان
    const playersScores = currentMonthEvaluations.map(evaluation => { // <-- نام به evaluation تغییر کرد
      // الف: محاسبه امتیاز کل
      let totalScore = 0;
      for (const key in evaluation) { // <-- اینجا هم تغییر کرد
        if (typeof evaluation[key] === 'number' && !['id', 'playerId', 'coachId'].includes(key)) {
          totalScore += evaluation[key]; // <-- اینجا هم تغییر کرد
        }
      }

      // ب: محاسبه امتیاز تلاش
      const hardWorkScore = evaluation.phyStamina + evaluation.menMotivation + evaluation.menCompetitive; // <-- و اینجا...

      // ج: محاسبه امتیاز دیسیپلین
      const disciplineScore = evaluation.menDiscipline + evaluation.perCoachRespect + evaluation.perTeamRespect + evaluation.perResponsibility; // <-- و اینجا

      return {
        player: evaluation.player, // <-- و اینجا
        totalScore,
        hardWorkScore,
        disciplineScore
      };
    });
    // ۵. مرتب‌سازی (Sort) و انتخاب نفرات اول
    // (آرایه را کپی میکنیم تا sort روی داده اصلی تاثیر نگذارد)
    const bestPlayer = [...playersScores].sort((a, b) => b.totalScore - a.totalScore)[0];
    const hardestWorker = [...playersScores].sort((a, b) => b.hardWorkScore - a.hardWorkScore)[0];
    const mostDisciplined = [...playersScores].sort((a, b) => b.disciplineScore - a.disciplineScore)[0];

    // ۶. ارسال نتایج به فرانت‌اند
    res.json({
      bestPlayer: { name: bestPlayer.player.name, score: bestPlayer.totalScore },
      hardestWorker: { name: hardestWorker.player.name, score: hardestWorker.hardWorkScore },
      mostDisciplined: { name: mostDisciplined.player.name, score: mostDisciplined.disciplineScore }
    });

  } catch (err) {
    console.error("Top Players Error:", err);
    res.status(500).json({ message: 'خطا در محاسبه برترین‌های ماه' });
  }
};













// 15. دریافت تحلیل‌های هوشمند برای داشبورد مدیر (نسخه بهینه شده برای دیتای کم)
exports.getAdminDashboardAnalytics = async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'عدم دسترسی' });

  try {
    const adminId = req.user.id;
    
    // ۱. پیدا کردن تمام تیم‌های این مدیر
    const teams = await prisma.team.findMany({ where: { adminId } });
    if (teams.length === 0) return res.json(null);
    const teamIds = teams.map(t => t.id);

    // ۲. دریافت تمام ارزیابی‌های روزانه مربوط به این تیم‌ها (بدون محدودیت زمانی)
    const evaluations = await prisma.dailyEvaluation.findMany({
      where: { player: { teamId: { in: teamIds } } },
      include: { player: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'asc' } // از قدیمی به جدید
    });

    if (evaluations.length === 0) return res.json(null);

    // ۳. پردازش داده‌ها
    const playerStats = {};
    let maxEvalsInTeam = 0; // برای پیدا کردن بیشترین حضور

    evaluations.forEach(e => {
      const pId = e.playerId;
      if (!playerStats[pId]) {
        playerStats[pId] = { name: e.player.name, scores: [], injuries: 0, evalCount: 0 };
      }
      
      // محاسبه نمره کل این جلسه (از 25 نمره)
      const totalScore = e.focus + e.workRate + e.techQuality + e.decision + e.intensity;
      playerStats[pId].scores.push(totalScore);
      playerStats[pId].evalCount++;

      // پیدا کردن بیشترین تعداد حضور در کل تیم
      if (playerStats[pId].evalCount > maxEvalsInTeam) {
        maxEvalsInTeam = playerStats[pId].evalCount;
      }
      
      // شمارش مصدومیت‌ها
      if (e.injury !== 'ندارد') {
        playerStats[pId].injuries++;
      }
    });

    // ۴. الگوریتم‌های آنالیز منعطف

    // الف) مصدومیت: بازیکنی که حداقل یک رکورد مصدومیت دارد
    const longTermInjury = Object.values(playerStats)
      .filter(p => p.injuries > 0)
      .sort((a, b) => b.injuries - a.injuries)
      .slice(0, 2);

    // ب) افت عملکرد: مقایسه نمره آخرین تمرین با میانگین تمرینات قبلی
    const performanceDrop = Object.values(playerStats)
      .map(p => {
        if (p.scores.length < 2) return { ...p, drop: 0 }; // اگر فقط 1 فرم دارد قابل مقایسه نیست

        const latestScore = p.scores[p.scores.length - 1]; // آخرین نمره
        
        // محاسبه میانگین نمرات قبلی
        const previousScores = p.scores.slice(0, p.scores.length - 1);
        const prevAvg = previousScores.reduce((sum, score) => sum + score, 0) / previousScores.length;
        
        // تفاوت نمره آخر با میانگین (اگر منفی باشد یعنی افت کرده)
        const drop = latestScore - prevAvg;
        return { ...p, drop };
      })
      .filter(p => p.drop < 0) // هرکسی که حتی کمی افت داشته
      .sort((a, b) => a.drop - b.drop) // منفی ترین (بیشترین افت) اول باشد
      .slice(0, 2);

    // ج) حضور کم: مقایسه تعداد فرم‌های بازیکن با بازیکنی که بیشترین فرم را دارد
    const lowAttendance = Object.values(playerStats)
      .map(p => {
        const missed = maxEvalsInTeam - p.evalCount; // تعداد جلساتی که غایب بوده
        return { ...p, missed };
      })
      .filter(p => p.missed > 0) // هرکسی که حداقل یک غیبت داشته
      .sort((a, b) => b.missed - a.missed)
      .slice(0, 2);

    res.json({ longTermInjury, performanceDrop, lowAttendance });

  } catch (err) {
    console.error("Admin Analytics Error:", err);
    res.status(500).json({ message: 'خطا در پردازش داده‌ها' });
  }
};



// 16. ثبت حضور و غیاب تمرین (نسخه اصلاح شده و ایمن)
exports.saveAttendance = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });

  const practiceId = parseInt(req.params.id);
  const { attendances } = req.body;

  try {
    // برای جلوگیری از دیتای تکراری، از upsert استفاده می‌کنیم.
    // اگر رکوردی برای این بازیکن و تمرین وجود داشت، آپدیتش کن؛ اگر نه، بسازش.
    await prisma.$transaction(
      attendances.map(a => 
        prisma.attendance.upsert({
          where: { practiceId_playerId: { practiceId, playerId: a.playerId } },
          update: { status: a.status },
          create: { practiceId, playerId: a.playerId, status: a.status }
        })
      )
    );

    // علامت‌گذاری تمرین به عنوان انجام شده
    await prisma.practice.update({
      where: { id: practiceId },
      data: { isAttendanceTaken: true }
    });

    res.status(201).json({ message: 'لیست حضور و غیاب با موفقیت ثبت شد' });
  } catch (err) {
    console.error("Attendance Error:", err);
    res.status(500).json({ message: 'خطا در ثبت حضور و غیاب' });
  }
};


// 17. حذف یک تمرین
exports.deletePractice = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });
  const practiceId = parseInt(req.params.id);

  try {
    // ابتدا چک میکنیم که این تمرین متعلق به مربی باشد
    const practice = await prisma.practice.findFirst({ where: { id: practiceId, coachId: req.user.id } });
    if (!practice) return res.status(404).json({ message: 'تمرین یافت نشد یا شما مالک آن نیستید' });

    await prisma.practice.delete({ where: { id: practiceId } });
    res.json({ message: 'تمرین با موفقیت حذف شد' });
  } catch (err) {
    res.status(500).json({ message: 'خطا در حذف تمرین' });
  }
};

// 18. دریافت اطلاعات یک تمرین برای ویرایش
exports.getPracticeById = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });
  const practiceId = parseInt(req.params.id);

  try {
    const practice = await prisma.practice.findFirst({ where: { id: practiceId, coachId: req.user.id } });
    if (!practice) return res.status(404).json({ message: 'تمرین یافت نشد' });
    res.json(practice);
  } catch (err) {
    res.status(500).json({ message: 'خطا در دریافت اطلاعات تمرین' });
  }
};





// 19. ویرایش (آپدیت) یک تمرین (نسخه اصلاح شده)
exports.updatePractice = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });
  const practiceId = parseInt(req.params.id);
  const { date, startTime, duration, location, focus, notes } = req.body;





  try {
    // ترکیب تاریخ و ساعت با منطقه زمانی ایران
    // ۱. ترکیب تاریخ و ساعت
    
    // ۲. تبدیل به آبجکت Date با منطقه زمانی تهران
const finalPracticeDate = new Date(`${date}T${startTime}:00+03:30`);


    await prisma.practice.update({
      where: { id: practiceId },
      data: {
        date: finalPracticeDate,
        startTime,
        duration: parseInt(duration),
        location,
        focus,
        notes
      }
    });
    res.json({ message: 'تمرین با موفقیت بروزرسانی شد' });
  } catch (err) {
    res.status(500).json({ message: 'خطا در ویرایش تمرین' });
  }
};







// 20. دریافت آرشیو تمرینات به همراه دیتای حضور و غیاب
exports.getAttendanceArchive = async (req, res) => {
  if (req.user.role !== 'COACH') return res.status(403).json({ message: 'عدم دسترسی' });

  try {
    const coach = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!coach || !coach.teamId) return res.json([]);

    // دریافت تمام تمرینات گذشته که حضور غیاب شده‌اند
    const practices = await prisma.practice.findMany({
      where: {
        teamId: coach.teamId,
        isAttendanceTaken: true
      },
      include: {
        attendances: { // برای هر تمرین، لیست حضور و غیابش را هم بگیر
          include: {
            player: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { date: 'desc' } // جدیدترین‌ها اول
    });

    res.json(practices);
  } catch (err) {
    console.error("Attendance Archive Error:", err);
    res.status(500).json({ message: 'خطا در دریافت آرشیو' });
  }
};




// 21. دریافت پروفایل کامل یک بازیکن (با توجه به سطح دسترسی)
exports.getPlayerProfile = async (req, res) => {
  const targetPlayerId = parseInt(req.params.id);

  try {
    // گرفتن اطلاعات اولیه بازیکن
    const targetPlayer = await prisma.user.findUnique({
      where: { id: targetPlayerId },
      select: {
        id: true, name: true, profilePic: true, age: true, 
        height: true, weight: true, province: true, position: true,
        teamId: true, team: { select: { name: true } }
      }
    });

    if (!targetPlayer) return res.status(404).json({ message: 'بازیکن یافت نشد' });

    // چک کردن اینکه آیا کاربر درخواست‌دهنده هم‌تیمی یا مدیرِ این بازیکن است
    const requester = await prisma.user.findUnique({ where: { id: req.user.id } });
    const isSameTeam = requester.teamId === targetPlayer.teamId;
    const isManager = requester.role === 'ADMIN'; // در آینده می‌توانید چک کنید آیا ادمینِ همین تیم است یا خیر

    if (!isSameTeam && !isManager) {
      return res.status(403).json({ message: 'شما اجازه مشاهده این پروفایل را ندارید' });
    }

    let profileData = { ...targetPlayer };

    // اگر درخواست‌دهنده مربی یا مدیر است، آمار حضور و غیاب را هم اضافه کن
    if (requester.role === 'COACH' || requester.role === 'ADMIN') {
      const attendances = await prisma.attendance.findMany({
        where: { playerId: targetPlayerId },
        include: { practice: { select: { date: true, focus: true } } },
        orderBy: { practice: { date: 'desc' } },
        take: 10 // فقط 10 جلسه آخر را برای خلاصه بفرست
      });
      
      const totalPractices = await prisma.attendance.count({ where: { playerId: targetPlayerId } });
      const presentCount = await prisma.attendance.count({ where: { playerId: targetPlayerId, status: 'حاضر' } });
      
      profileData.attendanceStats = {
        total: totalPractices,
        present: presentCount,
        absent: totalPractices - presentCount,
        history: attendances
      };
    }

    res.json(profileData);

  } catch (err) {
    console.error("Get Player Profile Error:", err);
    res.status(500).json({ message: 'خطا در دریافت پروفایل بازیکن' });
  }
};