const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const School = require('../models/School');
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
    const { tagId } = req.body;
    if (!tagId) return res.status(400).json({ error: 'معرّف البطاقة مطلوب' });

    const student = await Student.findOne({ tagId, schoolId: req.user.schoolId, isDeleted: false });
    if (!student) return res.status(404).json({ error: 'البطاقة غير مسجلة لأي طفل' });

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();

    const school = await School.findById(req.user.schoolId);
    const startTimeStr = school?.attendanceStartTime || '08:00';
    const status = calculateStatus(now, startTimeStr);

    let attendance = await Attendance.findOne({ studentId: student._id, date: today });

    if (!attendance) {
      attendance = await Attendance.create({
        studentId: student._id,
        schoolId: req.user.schoolId,
        date: today,
        checkInTime: now,
        status,
        recordedBy: req.user.userId
      });
    } else if (!attendance.checkOutTime) {
      attendance.checkOutTime = now;
      await attendance.save();
    } else {
      return res.status(400).json({ error: `تم تسجيل الدخول والخروج بالفعل لـ ${student.name} اليوم` });
    }

    // إرسال إشعار لولي الأمر مع الوقت
    if (student.userId) {
      const statusText = status === 'present' ? 'حاضر' : 'متأخر';
      const timeText = now.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' });
      await Notification.create({
        userId: student.userId,
        schoolId: req.user.schoolId,
        title: 'تحديث الحضور',
        message: `تم تسجيل ${student.name} كـ (${statusText}) في الساعة ${timeText}.`,
        type: 'attendance'
      });
    }

    res.json({
      message: `تم تسجيل ${student.name} (${status === 'present' ? 'حاضر' : 'متأخر'})`,
      action: attendance.checkOutTime ? 'checkOut' : 'checkIn',
      status,
      student: { name: student.name },
      time: attendance.checkInTime || attendance.checkOutTime
    });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
