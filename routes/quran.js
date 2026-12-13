const express = require('express');
const router = express.Router();
const Quran = require('../models/Quran');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', async (req, res) => {
  try {
    const { studentId, type, category, customTitle, fromSurah, toSurah, fromAyah, toAyah, juzNumber, hizbNumber, teacherName, notes } = req.body;
    
    // التحقق من الحقول الأساسية فقط
    if (!studentId || !type || !teacherName) {
      return res.status(400).json({ error: 'يجب تحديد الطفل ونوع السجل واسم الشيخ' });
    }

    const progress = await Quran.create({
      studentId, schoolId: req.user.schoolId, type, category: category || 'quran', 
      customTitle, fromSurah, toSurah, fromAyah, toAyah, juzNumber, hizbNumber, teacherName, notes
    });
    res.status(201).json({ message: 'تم الحفظ بنجاح', progress });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/', async (req, res) => {
  try {
    const progress = await Quran.find({ schoolId: req.user.schoolId })
      .populate('studentId', 'name')
      .sort({ date: -1 });
    res.json({ count: progress.length, progress });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const progress = await Quran.find({ studentId: req.params.studentId, schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: progress.length, progress });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const progress = await Quran.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId }, req.body, { new: true });
    if (!progress) return res.status(404).json({ error: 'السجل غير موجود' });
    res.json({ message: 'تم التعديل', progress });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await Quran.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId }, { isDeleted: true }, { new: true });
    res.json({ message: 'تم الحذف' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;

