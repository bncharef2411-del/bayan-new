const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// جلب جميع المعلمين
router.get('/', async (req, res) => {
  try {
    const teachers = await User.find({ schoolId: req.user.schoolId, role: 'teacher' }).select('-password');
    res.json({ count: teachers.length, teachers });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// إضافة معلم جديد
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'الاسم، البريد، وكلمة المرور مطلوبة' });
    
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'البريد الإلكتروني مستخدم بالفعل' });

    const teacher = await User.create({
      schoolId: req.user.schoolId, name, email, phone, password, role: 'teacher'
    });
    res.status(201).json({ message: 'تم إضافة المعلم', teacher });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تعديل معلم
router.put('/:id', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const teacher = await User.findOne({ _id: req.params.id, schoolId: req.user.schoolId, role: 'teacher' });
    if (!teacher) return res.status(404).json({ error: 'المعلم غير موجود' });

    teacher.name = name || teacher.name;
    teacher.email = email || teacher.email;
    teacher.phone = phone || teacher.phone;
    if (password) teacher.password = password; // سيتم تشفيرها تلقائياً

    await teacher.save();
    res.json({ message: 'تم التعديل', teacher });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// حذف معلم
router.delete('/:id', async (req, res) => {
  try {
    const teacher = await User.findOneAndUpdate({ _id: req.params.id, schoolId: req.user.schoolId, role: 'teacher' }, { isDeleted: true }, { new: true });
    if (!teacher) return res.status(404).json({ error: 'المعلم غير موجود' });
    res.json({ message: 'تم الحذف' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;


