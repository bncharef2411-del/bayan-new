const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const School = require('../models/School');
const User = require('../models/User');
const Student = require('../models/Student');

const generateToken = (userId, schoolId, role) => {
  return jwt.sign({ userId, schoolId, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// تسجيل مدرسة جديدة + مدير
router.post('/register-school', async (req, res) => {
  try {
    const { schoolName, schoolEmail, schoolPhone, schoolAddress, adminName, adminEmail, adminPassword } = req.body;
    if (!schoolName || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({ error: 'الحقول الإلزامية ناقصة' });
    }
    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) return res.status(400).json({ error: 'البريد الإلكتروني مستخدم بالفعل' });

    const school = await School.create({ name: schoolName, email: schoolEmail, phone: schoolPhone, address: schoolAddress });
    const user = await User.create({ schoolId: school._id, name: adminName, email: adminEmail, password: adminPassword, role: 'admin' });
    const token = generateToken(user._id, school._id, user.role);

    res.status(201).json({ message: 'تم إنشاء المدرسة والمدير بنجاح', token, user: { id: user._id, name: user.name, role: user.role, schoolId: school._id } });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تسجيل الدخول (للمدير، المعلم، ولي الأمر)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ $or: [{ email: email }, { phone: email }] });
    if (!user) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'بيانات الدخول غير صحيحة' });

    let studentData = null;
    if (user.role === 'parent') {
      studentData = await Student.findOne({ userId: user._id });
    }

    const token = generateToken(user._id, user.schoolId, user.role);
    res.json({ message: 'تم تسجيل الدخول', token, user: { id: user._id, name: user.name, role: user.role, schoolId: user.schoolId, studentId: studentData ? studentData._id : null } });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
