const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const authMiddleware = require('../middleware/auth');
router.use(authMiddleware);

router.post('/bulk', async (req, res) => {
  try {
    const { date, records } = req.body;
    const attendanceDate = new Date(date); attendanceDate.setHours(0,0,0,0);
    for (const r of records) {
      await Attendance.findOneAndUpdate({ studentId: r.studentId, date: attendanceDate }, { schoolId: req.user.schoolId, status: r.status }, { upsert: true });
    }
    res.status(201).json({ message: 'تم حفظ الحضور' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.studentId, schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// جلب جميع سجلات الحضور للمدرسة
router.get('/', async (req, res) => {
  try {
    const records = await Attendance.find({ schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) { res.status(500).json({ error: error.message }); }
});
module.exports = router;

