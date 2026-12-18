const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// مسح بطاقة RFID
router.post('/scan', async (req, res) => {
  try {
    const { tagId } = req.body;
    if (!tagId) return res.status(400).json({ error: 'معرّف البطاقة مطلوب' });

    // البحث عن الطفل بالبطاقة
    const student = await Student.findOne({ tagId, schoolId: req.user.schoolId, isDeleted: false });
    if (!student) return res.status(404).json({ error: 'البطاقة غير مسجلة لأي طفل' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // البحث عن سجل حضور اليوم
    let attendance = await Attendance.findOne({ studentId: student._id, date: today });

    if (!attendance) {
      // أول مسح اليوم: تسجيل دخول
      attendance = await Attendance.create({
        studentId: student._id,
        schoolId: req.user.schoolId,
        date: today,
        checkInTime: new Date(),
        status: 'present',
        recordedBy: req.user.userId
      });
      return res.json({ message: `تم تسجيل دخول ${student.name}`, action: 'checkIn', student: { name: student.name }, time: attendance.checkInTime });
    } else if (!attendance.checkOutTime) {
      // مسح ثاني: تسجيل خروج
      attendance.checkOutTime = new Date();
      await attendance.save();
      return res.json({ message: `تم تسجيل خروج ${student.name}`, action: 'checkOut', student: { name: student.name }, time: attendance.checkOutTime });
    } else {
      // مسح ثالث: تسجيل دخول جديد (أو خطأ)
      return res.status(400).json({ error: `تم تسجيل الدخول والخروج بالفعل لـ ${student.name} اليوم` });
    }
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// جلب سجل حضور طفل (مع أوقات الدخول والخروج)
router.get('/student/:studentId', async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.studentId, schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
