const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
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

    const student = await Student.findOne({ tagId, schoolId: req.user.schoolId, isDeleted: false });
    if (!student) return res.status(404).json({ error: 'البطاقة غير مسجلة لأي طفل' });

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeText = now.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers' });
    const dateText = now.toLocaleDateString('ar-DZ', { timeZone: 'Africa/Algiers' });

    const effectiveStartTime = startTime || '08:00';
    const status = calculateStatus(now, effectiveStartTime);

    let attendance = await Attendance.findOne({ studentId: student._id, date: today });
    let action = 'checkIn';

    if (!attendance) {
      // أول مسح: دخول
      attendance = await Attendance.create({
        studentId: student._id,
        schoolId: req.user.schoolId,
        date: today,
        checkInTime: now,
        status,
        recordedBy: req.user.userId
      });
      action = 'checkIn';
    } else if (!attendance.checkOutTime) {
      // مسح ثاني: خروج
      attendance.checkOutTime = now;
      await attendance.save();
      action = 'checkOut';
    } else {
      return res.status(400).json({ error: `تم تسجيل الدخول والخروج بالفعل لـ ${student.name} اليوم` });
    }

    // إرسال إشعار لولي الأمر (دخول أو خروج) مع الوقت والتاريخ
    if (student.userId) {
      let title, message;
      if (action === 'checkIn') {
        const statusText = status === 'present' ? 'حاضر' : 'متأخر';
        title = 'تسجيل دخول';
        message = `تم تسجيل دخول ${student.name} كـ (${statusText}) في الساعة ${timeText} بتاريخ ${dateText}.`;
      } else {
        title = 'تسجيل خروج';
        message = `تم تسجيل خروج ${student.name} في الساعة ${timeText} بتاريخ ${dateText}.`;
      }
      await Notification.create({
        userId: student.userId,
        schoolId: req.user.schoolId,
        title,
        message,
        type: 'attendance'
      });
    }

    // رسالة الرد
    let responseMessage;
    if (action === 'checkIn') {
      responseMessage = `تم تسجيل دخول ${student.name} (${status === 'present' ? 'حاضر' : 'متأخر'}) في الساعة ${timeText}`;
    } else {
      responseMessage = `تم تسجيل خروج ${student.name} في الساعة ${timeText}`;
    }

    res.json({
      message: responseMessage,
      action,
      status: action === 'checkIn' ? status : undefined,
      student: { name: student.name },
      time: action === 'checkIn' ? attendance.checkInTime : attendance.checkOutTime
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;

