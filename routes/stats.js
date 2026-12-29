const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Quran = require('../models/Quran');
const Ijazat = require('../models/Ijazat');
const Attendance = require('../models/Attendance');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const schoolId = req.user.schoolId;
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    const students = await Student.countDocuments({ schoolId, isDeleted: { $ne: true } });
    const quran = await Quran.countDocuments({ schoolId, isDeleted: { $ne: true } });
    const ijazat = await Ijazat.countDocuments({ schoolId, isDeleted: { $ne: true } });
    
    // حضور اليوم فقط (تاريخ اليوم الحالي)
    const attendanceToday = await Attendance.countDocuments({ 
      schoolId, 
      date: today,
      status: { $in: ['present', 'late', 'excused'] }
    });

    res.json({ students, quran, ijazat, attendanceToday });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
