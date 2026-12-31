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

module.exports = router;
