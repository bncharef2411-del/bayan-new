const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

function calculateStatus(now, startTimeStr) {
  if (!startTimeStr) return 'present';
  const [startHour, startMin] = startTimeStr.split(':').map(Number);
  const start = new Date(now);
  start.setHours(startHour, startMin, 0, 0);
  const diff = (now - start) / (1000 * 60);
  return diff > 15 ? 'late' : 'present';
}

router.post('/scan', async (req, res) => {
  try {
    const { tagId, startTime } = req.body;
    if (!tagId) return res.status(400).json({ error: 'معرّف البطاقة مطلوب' });

    const schoolId = req.user.schoolId;
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeText = now.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers' });
    const dateText = now.toLocaleDateString('ar-DZ', { timeZone: 'Africa/Algiers' });

    // 1. البحث في الأطفال
    let person = await Student.findOne({ tagId, schoolId, isDeleted: false });
    let personType = 'student';

    // 2. إذا لم نجد، البحث في المعلمين
    if (!person) {
      person = await User.findOne({ tagId, schoolId, role: 'teacher', isDeleted: false });
      personType = 'teacher';
    }

    if (!person) return res.status(404).json({ error: 'البطاقة غير مسجلة لأي طفل أو معلم' });

    const effectiveStartTime = startTime || '08:00';
    const status = calculateStatus(now, effectiveStartTime);

    // البحث عن سجل حضور اليوم
    let query = { date: today, schoolId };
    if (personType === 'student') query.studentId = person._id;
    else query.teacherId = person._id;

    let attendance = await Attendance.findOne(query);
    let action = 'checkIn';

    if (!attendance) {
      attendance = await Attendance.create({
        ...query,
        checkInTime: now,
        status,
        recordedBy: req.user.userId
      });
      action = 'checkIn';
    } else if (!attendance.checkOutTime) {
      attendance.checkOutTime = now;
      await attendance.save();
      action = 'checkOut';
    } else {
      return res.status(400).json({ error: `تم تسجيل الدخول والخروج بالفعل لـ ${person.name} اليوم` });
    }

    // إرسال إشعار
    if (personType === 'student' && person.userId) {
      let title, message;
      if (action === 'checkIn') {
        const statusText = status === 'present' ? 'حاضر' : 'متأخر';
        title = 'تسجيل دخول';
        message = `تم الدخول ${person.name} كـ (${statusText}) في الساعة ${timeText} بتاريخ ${dateText}.`;
      } else {
        title = 'تسجيل خروج';
        message = `تم الخروج ${person.name} في الساعة ${timeText} بتاريخ ${dateText}.`;
      }
      await Notification.create({ userId: person.userId, schoolId, title, message, type: 'attendance' });
    }

    let responseMessage;
    if (action === 'checkIn') {
      responseMessage = `تم الدخول ${person.name} (${status === 'present' ? 'حاضر' : 'متأخر'}) في الساعة ${timeText}`;
    } else {
      responseMessage = `تم الخروج ${person.name} في الساعة ${timeText}`;
    }

    res.json({
      message: responseMessage,
      action,
      status: action === 'checkIn' ? status : undefined,
      person: { name: person.name, type: personType },
      time: action === 'checkIn' ? attendance.checkInTime : attendance.checkOutTime
    });
  } catch (error) { console.error('❌ خطأ في مسح البطاقة:', error); res.status(500).json({ error: error.message }); }
});

module.exports = router;


