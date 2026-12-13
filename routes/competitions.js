const express = require('express');
const router = express.Router();
const Competition = require('../models/Competition');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// إنشاء مسابقة جديدة
router.post('/', async (req, res) => {
  try {
    const { title, category, participationType, date, notes, participants } = req.body;
    
    // التحقق من الحقول الإلزامية
    if (!title || !category) {
      return res.status(400).json({ error: 'العنوان والنوع مطلوبان' });
    }

    const competition = await Competition.create({
      schoolId: req.user.schoolId,
      title,
      category,
      participationType: participationType || 'individual',
      date: date || Date.now(),
      notes,
      participants: participants || []
    });

    res.status(201).json({ message: 'تم إنشاء المسابقة بنجاح', competition });
  } catch (error) {
    console.error("❌ خطأ في إنشاء المسابقة:", error);
    res.status(500).json({ error: error.message });
  }
});

// جلب جميع المسابقات
router.get('/', async (req, res) => {
  try {
    const competitions = await Competition.find({ schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: competitions.length, competitions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// جلب مسابقة واحدة
router.get('/:id', async (req, res) => {
  try {
    const competition = await Competition.findOne({ _id: req.params.id, schoolId: req.user.schoolId });
    if (!competition) return res.status(404).json({ error: 'المسابقة غير موجودة' });
    res.json({ competition });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// تعديل مسابقة
router.put('/:id', async (req, res) => {
  try {
    const competition = await Competition.findOneAndUpdate(
      { _id: req.params.id, schoolId: req.user.schoolId },
      req.body,
      { new: true }
    );
    if (!competition) return res.status(404).json({ error: 'المسابقة غير موجودة' });
    res.json({ message: 'تم التعديل', competition });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// حذف مسابقة
router.delete('/:id', async (req, res) => {
  try {
    const competition = await Competition.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId }, { isDeleted: true }, { new: true });
    if (!competition) return res.status(404).json({ error: 'المسابقة غير موجودة' });
    res.json({ message: 'تم الحذف' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;

