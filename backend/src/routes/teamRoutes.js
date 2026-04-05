const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');
const auth = require('../middleware/auth');

// مسیرهای مدیر
router.get('/admin/teams', auth, teamController.getAdminTeams);
router.post('/admin/teams', auth, teamController.createTeam);

// مسیرهای جدید بازیکن و مربی
router.get('/my-team', auth, teamController.getMyTeam); // گرفتن اطلاعات تیم من
router.post('/teams/join/:token', auth, teamController.joinTeam); // پیوستن با QR

router.post('/coach/evaluate/daily', auth, teamController.saveDailyEvaluation);

router.post('/coach/evaluate/monthly', auth, teamController.saveMonthlyEvaluation);

router.get('/coach/evaluations/archive', auth, teamController.getEvaluationArchive);

router.post('/coach/practice', auth, teamController.createPractice);
router.get('/team/practices', auth, teamController.getTeamPractices);

router.get('/admin/practices', auth, teamController.getAdminPractices);
// اضافه کردن این خط در بخش مسیرهای مدیر
router.get('/admin/practices/archive', auth, teamController.getAdminPracticesArchive);


router.post('/coach/lineup', auth, teamController.saveLineup);
router.get('/team/lineup', auth, teamController.getLatestLineup);


router.get('/coach/lineups/archive', auth, teamController.getLineupsArchive);

router.get('/team/top-players', auth, teamController.getTopPlayersOfMonth);

router.get('/admin/dashboard-analytics', auth, teamController.getAdminDashboardAnalytics);
router.post('/coach/practice/:id/attendance', auth, teamController.saveAttendance);

router.delete('/coach/practice/:id', auth, teamController.deletePractice);
router.get('/coach/practice/:id', auth, teamController.getPracticeById);
router.put('/coach/practice/:id', auth, teamController.updatePractice);
router.get('/coach/attendance/archive', auth, teamController.getAttendanceArchive);

router.get('/team/player/:id/profile', auth, teamController.getPlayerProfile);
module.exports = router;