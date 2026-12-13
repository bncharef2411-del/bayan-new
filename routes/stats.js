const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Quran = require('../models/Quran');
const Ijazat = require('../models/Ijazat');
const authMiddleware = require('../middleware/auth');
router.use(authMiddleware);
router.get('/', async (req, res) => {
  try {
    const students = await Student.countDocuments({ schoolId: req.user.schoolId, isDeleted: false });
    const quran = await Quran.countDocuments({ schoolId: req.user.schoolId, isDeleted: { $ne: true } });
    const ijazat = await Ijazat.countDocuments({ schoolId: req.user.schoolId, isDeleted: { $ne: true } });
    res.json({ students, quran, ijazat, attendanceToday: 0 });
  } catch (error) { res.status(500).json({ error: error.message }); }
});
module.exports = router;

