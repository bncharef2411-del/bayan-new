const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// جلب جميع السجلات (مع تصفية اختيارية بالتاريخ)
router.get('/', async (req, res) => {
  try {
    const { date } = req.query;
    let query = { schoolId: req.user.schoolId };
    if (date) query.date = date; // date هي نص YYYY-MM-DD
    const records = await Attendance.find(query).populate('studentId', 'name').sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تسجيل حالة طفل واحد
router.post('/', async (req, res) => {
  try {
    const { studentId, status, notes, date } = req.body;
    if (!studentId || !status) return res.status(400).json({ error: 'studentId و status مطلوبان' });
    const attendanceDate = date || new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const attendance = await Attendance.findOneAndUpdate(
      { studentId, date: attendanceDate },
      { schoolId: req.user.schoolId, studentId, date: attendanceDate, status, notes, recordedBy: req.user.userId },
      { upsert: true, new: true }
    );
    res.status(201).json({ message: 'تم تسجيل الحضور', attendance });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// تسجيل حضور جماعي
router.post('/bulk', async (req, res) => {
  try {
    const { date, records } = req.body;
    if (!date || !Array.isArray(records)) return res.status(400).json({ error: 'date و records مطلوبان' });
    const attendanceDate = date; // YYYY-MM-DD
    const results = [];
    for (const r of records) {
      const attendance = await Attendance.findOneAndUpdate(
        { studentId: r.studentId, date: attendanceDate },
        { schoolId: req.user.schoolId, studentId: r.studentId, date: attendanceDate, status: r.status, notes: r.notes, recordedBy: req.user.userId },
        { upsert: true, new: true }
      );
      results.push(attendance);
    }
    res.status(201).json({ message: 'تم تسجيل الحضور', results });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// جلب حضور طفل معين
router.get('/student/:studentId', async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.studentId, schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
