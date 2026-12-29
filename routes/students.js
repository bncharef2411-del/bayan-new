const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', async (req, res) => {
    console.log('📥 استلام بيانات الطفل:', req.body);
  try {
    const { name, birthDate, gender, parentName, parentPhone, parentEmail, parentPassword, tagId, parentId } = req.body;
    if (!name) return res.status(400).json({ error: 'اسم الطفل مطلوب' });

    // إذا تم إدخال بريد وكلمة مرور لولي الأمر، ننشئ حساباً له
    let userId = parentId;
    if (!userId && (parentEmail || parentPhone)) {
      const User = require('../models/User');
      let parentUser = await User.findOne({ 
        $or: [{ email: parentEmail || 'none' }, { phone: parentPhone || 'none' }] 
      });
      if (!parentUser) {
        let defaultPassword = parentPassword || (birthDate ? birthDate.replace(/[^0-9]/g, '') : '123456');
        try {
          parentUser = await User.create({ 
            schoolId: req.user.schoolId, 
            name: parentName || 'ولي أمر', 
            email: parentEmail, 
            phone: parentPhone, 
            password: defaultPassword, 
            role: 'parent' 
          });
          console.log('✅ تم إنشاء ولي الأمر:', parentUser.name, parentUser.email);
        } catch (createErr) {
          console.error('❌ خطأ في إنشاء ولي الأمر:', createErr.message);
          // لا نوقف العملية، نكمل بدون ولي أمر
        }
      }
      userId = parentUser._id;
    }

    const student = await Student.create({ 
      schoolId: req.user.schoolId, 
      name, birthDate, gender, parentName, parentPhone, tagId,
      userId: userId
    });
    
    res.status(201).json({ message: 'تم إضافة الطفل', student });
  } catch (error) { console.error('❌ خطأ في إضافة الطفل:', error); res.status(500).json({ error: error.message }); }
});

router.get('/', async (req, res) => {
  try {
    const students = await Student.find({ schoolId: req.user.schoolId, isDeleted: { $ne: true } });
    res.json({ count: students.length, students });
  } catch (error) { console.error('❌ خطأ في إضافة الطفل:', error); res.status(500).json({ error: error.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { parentEmail, parentPassword } = req.body;
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, schoolId: req.user.schoolId }, 
      req.body, 
      { new: true }
    );
    res.json({ message: 'تم التعديل', student });
  } catch (error) { console.error('❌ خطأ في إضافة الطفل:', error); res.status(500).json({ error: error.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const studentId = req.params.id;
    const schoolId = req.user.schoolId;
    
    await Student.findOneAndUpdate({ _id: studentId, schoolId }, { isDeleted: true, deletedAt: new Date() });
    
    const Quran = require('../models/Quran');
    const Attendance = require('../models/Attendance');
    const Ijazat = require('../models/Ijazat');
    
    await Quran.deleteMany({ studentId, schoolId });
    await Attendance.deleteMany({ studentId, schoolId });
    await Ijazat.deleteMany({ studentId, schoolId });
    
    res.json({ message: 'تم النقل للمحذوفات وحذف السجلات المرتبطة' });
  } catch (error) { console.error('❌ خطأ في إضافة الطفل:', error); res.status(500).json({ error: error.message }); }
});

module.exports = router;





