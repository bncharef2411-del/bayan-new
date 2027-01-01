const express = require('express');
const router = express.Router();
const Point = require('../models/Point');
const Student = require('../models/Student');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// حضور ولي الأمر (يضيف نقطة للطفل)
router.post('/parent-visit', async (req, res) => {
  try {
    if (req.user.role !== 'parent') {
      return res.status(403).json({ error: 'هذا المسار لولي الأمر فقط' });
    }

    const student = await Student.findOne({ userId: req.user.userId });
    if (!student) {
      return res.status(404).json({ error: 'لا يوجد طفل مرتبط بحسابك' });
    }

    let point = await Point.findOne({ studentId: student._id, schoolId: req.user.schoolId });
    if (!point) {
      point = await Point.create({
        studentId: student._id,
        schoolId: req.user.schoolId,
        totalPoints: 0,
        history: []
      });
    }

    point.totalPoints += 1;
    point.history.push({
      points: 1,
      reason: 'حضور ولي الأمر',
      date: new Date()
    });
    await point.save();

    res.json({
      message: `شكراً لمتابعتكم! حصل ${student.name} على نقطة. رصيده: ${point.totalPoints}`,
      totalPoints: point.totalPoints
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// جلب رصيد نقاط طفل
router.get('/:studentId', async (req, res) => {
  try {
    const point = await Point.findOne({ 
      studentId: req.params.studentId, 
      schoolId: req.user.schoolId 
    });
    res.json({ 
      pointId: point?._id || null,
      totalPoints: point?.totalPoints || 0, 
      history: point?.history || [] 
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// لوحة المتصدرين
router.get('/leaderboard/all', async (req, res) => {
  try {
    const points = await Point.find({ schoolId: req.user.schoolId })
      .populate('studentId', 'name')
      .sort({ totalPoints: -1 })
      .limit(10);
    res.json({ leaderboard: points });
  } catch (error) { res.status(500).json({ error: error.message }); }
});


// منح نقاط من المعلم/المدير
router.post('/teacher-award', async (req, res) => {
  try {
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'هذا المسار للمعلم أو المدير فقط' });
    }

    const { studentId, points, reason } = req.body;
    if (!studentId || !points || !reason) {
      return res.status(400).json({ error: 'الحقول المطلوبة: studentId, points, reason' });
    }
    if (points < 1 || points > 100) {
      return res.status(400).json({ error: 'عدد النقاط يجب أن يكون بين 1 و 100' });
    }

    const student = await Student.findOne({ _id: studentId, schoolId: req.user.schoolId });
    if (!student) {
      return res.status(404).json({ error: 'الطفل غير موجود في مدرستك' });
    }

    let point = await Point.findOne({ studentId, schoolId: req.user.schoolId });
    if (!point) {
      point = await Point.create({
        studentId,
        schoolId: req.user.schoolId,
        totalPoints: 0,
        history: []
      });
    }

    point.totalPoints += points;
    point.history.push({
      points,
      reason,
      teacherName: req.user.name || 'معلم',
      date: new Date()
    });
    await point.save();

    res.json({
      message: `تم منح ${points} نقطة لـ ${student.name}. رصيده: ${point.totalPoints}`,
      totalPoints: point.totalPoints
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تعديل سجل نقطة (للمعلم/المدير فقط)
router.put('/:pointId/history/:historyId', async (req, res) => {
  try {
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'هذا المسار للمعلم أو المدير فقط' });
    }

    const { points, reason } = req.body;
    if (points !== undefined && (points < 1 || points > 100)) {
      return res.status(400).json({ error: 'عدد النقاط يجب أن يكون بين 1 و 100' });
    }

    const point = await Point.findOne({ _id: req.params.pointId, schoolId: req.user.schoolId });
    if (!point) return res.status(404).json({ error: 'سجل النقاط غير موجود' });

    const entry = point.history.id(req.params.historyId);
    if (!entry) return res.status(404).json({ error: 'سجل النقطة غير موجود' });

    const oldPoints = entry.points;
    if (points !== undefined) {
      entry.points = points;
      point.totalPoints += (points - oldPoints);
    }
    if (reason !== undefined) entry.reason = reason;
    entry.editedAt = new Date();
    entry.editedBy = req.user.name || 'معلم';

    await point.save();
    res.json({ message: 'تم تعديل السجل', totalPoints: point.totalPoints });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// حذف سجل نقطة (للمعلم/المدير فقط)
router.delete('/:pointId/history/:historyId', async (req, res) => {
  try {
    if (req.user.role !== 'teacher' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'هذا المسار للمعلم أو المدير فقط' });
    }

    const point = await Point.findOne({ _id: req.params.pointId, schoolId: req.user.schoolId });
    if (!point) return res.status(404).json({ error: 'سجل النقاط غير موجود' });

    const entry = point.history.id(req.params.historyId);
    if (!entry) return res.status(404).json({ error: 'سجل النقطة غير موجود' });

    const removedPoints = entry.points;
    point.history.pull({ _id: req.params.historyId });
    point.totalPoints = Math.max(0, point.totalPoints - removedPoints);
    await point.save();

    res.json({ message: 'تم حذف السجل', totalPoints: point.totalPoints });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// التقييم التلقائي الشهري (بناءً على متوسط المدرسة)
router.get('/auto-evaluation/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const schoolId = req.user.schoolId;

    // بداية الشهر الحالي
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // جلب كل سجلات النقاط في المدرسة
    const allPoints = await Point.find({ schoolId }).lean();

    // حساب نقاط كل طفل هذا الشهر
    const monthlyByStudent = {};
    allPoints.forEach(p => {
      const monthlySum = (p.history || [])
        .filter(h => new Date(h.date) >= monthStart)
        .reduce((sum, h) => sum + (h.points || 0), 0);
      monthlyByStudent[String(p.studentId)] = monthlySum;
    });

    const totalStudents = Object.keys(monthlyByStudent).length;
    const totalPoints = Object.values(monthlyByStudent).reduce((a, b) => a + b, 0);
    const schoolAverage = totalStudents > 0 ? (totalPoints / totalStudents) : 0;

    const studentPoints = monthlyByStudent[String(studentId)] || 0;

    // حساب النسبة المئوية
    let percentage = 100;
    if (schoolAverage > 0) {
      percentage = Math.round((studentPoints / schoolAverage) * 100);
    }

    // تحويل النسبة إلى نجوم
    let stars, label;
    if (percentage >= 150) { stars = 5; label = 'ممتاز'; }
    else if (percentage >= 100) { stars = 4; label = 'جيد جدًا'; }
    else if (percentage >= 75) { stars = 3; label = 'جيد'; }
    else if (percentage >= 50) { stars = 2; label = 'مقبول'; }
    else { stars = 1; label = 'يحتاج تحسين'; }

    res.json({
      studentPoints,
      schoolAverage: Math.round(schoolAverage * 10) / 10,
      percentage,
      stars,
      label
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
});
module.exports = router;




