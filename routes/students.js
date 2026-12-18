const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
router.use(authMiddleware);

// إضافة طالب جديد
router.post('/', async (req, res) => {
  try {
    const { name, birthDate, gender, parentName, parentPhone, parentEmail, parentPassword } = req.body;
    if (!name) return res.status(400).json({ error: 'اسم الطفل مطلوب' });
    
    let parentUserId = null;
    // التحقق من وجود بريد إلكتروني أو هاتف قبل إنشاء حساب ولي الأمر
    if (parentEmail || parentPhone) {
      // البحث عن ولي الأمر باستخدام البريد أو الهاتف (تجنب القيم الفارغة)
      let query = {};
      if (parentEmail && parentEmail.trim() !== '') query.email = parentEmail;
      if (parentPhone && parentPhone.trim() !== '') query.phone = parentPhone;
      
      let parentUser = null;
      if (Object.keys(query).length > 0) {
          parentUser = await User.findOne({ $or: [query] });
      }

      if (!parentUser) {
        // إنشاء حساب جديد فقط إذا كان لدينا بريد أو هاتف
        let defaultPassword = parentPassword || (birthDate ? birthDate.replace(/[^0-9]/g, '') : '123456');
        let userData = {
            schoolId: req.user.schoolId,
            name: parentName || 'ولي أمر',
            password: defaultPassword,
            role: 'parent'
        };
        // إضافة البريد فقط إذا كان موجوداً وغير فارغ
        if (parentEmail && parentEmail.trim() !== '') userData.email = parentEmail;
        if (parentPhone && parentPhone.trim() !== '') userData.phone = parentPhone;
        
        parentUser = await User.create(userData);
      }
      parentUserId = parentUser._id;
    }
    
    const student = await Student.create({ 
        schoolId: req.user.schoolId, 
        name, 
        birthDate, 
        gender, 
        parentName, 
        parentPhone, 
        userId: parentUserId 
    });
    res.status(201).json({ message: 'تم الإضافة', student });
  } catch (error) { 
    console.error('خطأ في إضافة طالب:', error);
    res.status(500).json({ error: error.message }); 
  }
});

// جلب جميع الطلاب (مع تجاهل المحذوفين)
router.get('/', async (req, res) => {
  try {
    const students = await Student.find({ schoolId: req.user.schoolId, isDeleted: { $ne: true } });
    res.json({ count: students.length, students });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تعديل طالب
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
        { _id: req.params.id, schoolId: req.user.schoolId }, 
        req.body, 
        { new: true }
    );
    res.json({ message: 'تم التعديل', student });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// حذف طالب (حذف ناعم)
router.delete('/:id', async (req, res) => {
  try {
    await Student.findOneAndUpdate(
        { _id: req.params.id, schoolId: req.user.schoolId }, 
        { isDeleted: true }, 
        { new: true }
    );
    res.json({ message: 'تم الحذف' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;


