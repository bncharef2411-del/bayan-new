const express = require('express');
const router = express.Router();
const Evaluation = require('../models/Evaluation');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// إضافة تقييم
router.post('/', async (req, res) => {
  try {
    const { studentId, stars, behaviorNote, teacherName } = req.body;
    if (!studentId || !stars || !teacherName) {
      return res.status(400).json({ error: 'الحقول الإلزامية: studentId, stars, teacherName' });
    }
    const evaluation = await Evaluation.create({
      studentId,
      schoolId: req.user.schoolId,
      stars,
      behaviorNote,
      teacherName
    });
    res.status(201).json({ message: 'تم حفظ التقييم', evaluation });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// جلب تقييمات طفل
router.get('/student/:studentId', async (req, res) => {
  try {
    const evaluations = await Evaluation.find({ 
      studentId: req.params.studentId, 
      schoolId: req.user.schoolId 
    }).sort({ date: -1 });
    res.json({ count: evaluations.length, evaluations });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
