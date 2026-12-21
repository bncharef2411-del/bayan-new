const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Student = require('../models/Student');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// جلب جميع أولياء الأمور مع أطفالهم
router.get('/', async (req, res) => {
  try {
    const parents = await User.find({ schoolId: req.user.schoolId, role: 'parent', isDeleted: { $ne: true } }).select('-password');
    const parentsWithStudents = await Promise.all(parents.map(async (p) => {
      const students = await Student.find({ userId: p._id }).select('name');
      return { ...p.toObject(), students };
    }));
    res.json({ count: parentsWithStudents.length, parents: parentsWithStudents });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// إضافة ولي أمر جديد
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;
    if (!name || !phone || !password) return res.status(400).json({ error: 'الاسم، الهاتف، وكلمة المرور مطلوبة' });
    
    const existing = await User.findOne({ $or: [{ phone }, { email: email || 'none' }] });
    if (existing) return res.status(400).json({ error: 'الهاتف أو البريد مستخدم بالفعل' });

    const parent = await User.create({
      schoolId: req.user.schoolId, name, phone, email, password, role: 'parent'
    });
    res.status(201).json({ message: 'تم إضافة ولي الأمر', parent });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تعديل بيانات ولي أمر
router.put('/:id', async (req, res) => {
  try {
    const parent = await User.findOne({ _id: req.params.id, schoolId: req.user.schoolId, role: 'parent' });
    if (!parent) return res.status(404).json({ error: 'ولي الأمر غير موجود' });
    
    parent.name = req.body.name || parent.name;
    parent.phone = req.body.phone || parent.phone;
    parent.email = req.body.email || parent.email;
    await parent.save();
    res.json({ message: 'تم التعديل', parent });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// حذف ولي أمر
router.delete('/:id', async (req, res) => {
  try {
    const parent = await User.findOneAndUpdate(
      { _id: req.params.id, schoolId: req.user.schoolId, role: 'parent' },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!parent) return res.status(404).json({ error: 'ولي الأمر غير موجود' });
    // لا نقوم بإلغاء ربط الأطفال، سيظلون مرتبطين به ولكن يمكن استعادته
    res.json({ message: 'تم نقل ولي الأمر إلى المحذوفات' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// إعادة تعيين كلمة مرور ولي الأمر
router.put('/:id/reset-password', async (req, res) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword) return res.status(400).json({ error: 'كلمة المرور الجديدة مطلوبة' });

    const parent = await User.findOne({ _id: req.params.id, schoolId: req.user.schoolId, role: 'parent' });
    if (!parent) return res.status(404).json({ error: 'ولي الأمر غير موجود' });

    parent.password = newPassword;
    await parent.save();
    res.json({ message: 'تم تغيير كلمة المرور بنجاح' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});


// ربط طفل بولي أمر
router.put('/:id/link-student', async (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) return res.status(400).json({ error: 'يجب اختيار طفل' });

    const parent = await User.findOne({ _id: req.params.id, schoolId: req.user.schoolId, role: 'parent' });
    if (!parent) return res.status(404).json({ error: 'ولي الأمر غير موجود' });

    const student = await Student.findOne({ _id: studentId, schoolId: req.user.schoolId });
    if (!student) return res.status(404).json({ error: 'الطفل غير موجود' });

    student.userId = parent._id;
    await student.save();

    res.json({ message: 'تم ربط الطفل بولي الأمر بنجاح' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});
module.exports = router;



