const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Notification = require('../models/Notification');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// دالة لحساب الحالة بناءً على وقت البداية (ربع ساعة سماح)
function calculateStatus(inputTime, startTimeStr) {
  if (!startTimeStr || !inputTime) return 'present';
  const [startHour, startMin] = startTimeStr.split(':').map(Number);
  const [inHour, inMin] = inputTime.split(':').map(Number);

  const startTotal = startHour * 60 + startMin;
  const inTotal = inHour * 60 + inMin;

  const diff = inTotal - startTotal;
  return diff > 15 ? 'late' : 'present';
}

// جلب الحضور
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    let query = { schoolId: req.user.schoolId };
    if (date) query.date = date;
    const records = await Attendance.find(query).populate('studentId', 'name').sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تسجيل حضور جماعي مع وقت البداية
router.post('/bulk', async (req, res) => {
  try {
    const { date, records, startTime } = req.body;
    if (!date || !Array.isArray(records)) return res.status(400).json({ error: 'date و records مطلوبان' });

    const results = [];
    for (const r of records) {
      let status = r.status;

      // إذا كان حاضراً، نحسب الحالة الفعلية حسب وقت الدخول ووقت البداية
      if (status === 'present' && r.checkInTime && startTime) {
        status = calculateStatus(r.checkInTime, startTime);
      }

      const attendance = await Attendance.findOneAndUpdate(
        { studentId: r.studentId, date },
        {
          schoolId: req.user.schoolId,
          studentId: r.studentId,
          date,
          status,
          notes: r.notes,
          checkInTime: r.checkInTime || undefined,
          recordedBy: req.user.userId
        },
        { upsert: true, new: true }
      );
      results.push(attendance);
    }
    res.status(201).json({ message: 'تم تسجيل الحضور', results });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تسجيل حالة طفل واحد
router.post('/', async (req, res) => {
  try {
    const { studentId, status, notes, date, startTime, checkInTime } = req.body;
    if (!studentId || !status) return res.status(400).json({ error: 'studentId و status مطلوبان' });

    let finalStatus = status;
    if (status === 'present' && checkInTime && startTime) {
      finalStatus = calculateStatus(checkInTime, startTime);
    }

    const attendance = await Attendance.findOneAndUpdate(
      { studentId, date },
      {
        schoolId: req.user.schoolId,
        studentId,
        date,
        status: finalStatus,
        notes,
        checkInTime: checkInTime || undefined,
        recordedBy: req.user.userId
      },
      { upsert: true, new: true }
    );

    // إرسال إشعار لولي الأمر مع الوقت
    const student = await Student.findById(studentId);
    if (student?.userId) {
      const timeText = checkInTime ? ` في الساعة ${checkInTime}` : '';
      const statusText = finalStatus === 'present' ? 'حاضر' : finalStatus === 'late' ? 'متأخر' : finalStatus === 'excused' ? 'مستأذن' : 'غائب';
      await Notification.create({
        userId: student.userId,
        schoolId: req.user.schoolId,
        title: 'تحديث الحضور',
        message: `تم تسجيل ${student.name} كـ (${statusText})${timeText}.`,
        type: 'attendance'
      });
    }

    res.status(201).json({ message: 'تم تسجيل الحضور', attendance });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// جلب حضور طفل
router.get('/student/:studentId', async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.studentId, schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;

