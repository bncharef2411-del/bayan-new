const express = require('express');
const router = express.Router();
const Ijazat = require('../models/Ijazat');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// إضافة إجازة جديدة
router.post('/', async (req, res) => {
  try {
    const { studentId, type, matnName, description, sheikhName, notes } = req.body;
    
    if (!studentId || !type || !matnName || !description || !sheikhName) {
      return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
    }

    const ijazah = await Ijazat.create({
      studentId,
      schoolId: req.user.schoolId,
      type,
      matnName,
      description,
      sheikhName,
      notes
    });
    
    res.status(201).json({ message: 'تم إضافة الإجازة بنجاح', ijazah });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// جلب كل الإجازات الخاصة بالمدرسة
router.get('/', async (req, res) => {
  try {
    // populate تجلب بيانات الطفل (الاسم) المرتبط بكل إجازة
    const ijazat = await Ijazat.find({ schoolId: req.user.schoolId })
      .populate('studentId', 'name')
      .sort({ date: -1 });
      
    res.json({ count: ijazat.length, ijazat });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// جلب إجازات طفل معين
router.get('/student/:studentId', async (req, res) => {
  try {
    const ijazat = await Ijazat.find({ 
      studentId: req.params.studentId, 
      schoolId: req.user.schoolId 
    }).sort({ date: -1 });
    
    res.json({ count: ijazat.length, ijazat });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// تعديل إجازة
router.put('/:id', async (req, res) => {
  try {
    const ijazah = await Ijazat.findOneAndUpdate(
      { _id: req.params.id, schoolId: req.user.schoolId },
      req.body,
      { new: true }
    );
    if (!ijazah) return res.status(404).json({ error: 'الإجازة غير موجودة' });
    res.json({ message: 'تم التعديل بنجاح', ijazah });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// حذف إجازة (حذف نهائي لأننا لم نضف isDeleted للإجازات)
router.delete('/:id', async (req, res) => {
  try {
    const ijazah = await Ijazat.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId }, { isDeleted: true }, { new: true });
    if (!ijazah) return res.status(404).json({ error: 'الإجازة غير موجودة' });
    res.json({ message: 'تم حذف الإجازة بنجاح' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;


