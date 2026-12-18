const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Ijazat = require('../models/Ijazat');
const Competition = require('../models/Competition');
const Quran = require('../models/Quran');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const schoolId = req.user.schoolId;
    const students = await Student.find({ schoolId, isDeleted: true }).sort({ deletedAt: -1 });
    const ijazat = await Ijazat.find({ schoolId, isDeleted: true }).sort({ deletedAt: -1 });
    const competitions = await Competition.find({ schoolId, isDeleted: true }).sort({ deletedAt: -1 });
    const quran = await Quran.find({ schoolId, isDeleted: true }).sort({ deletedAt: -1 });
    const parents = await User.find({ schoolId, role: 'parent', isDeleted: true }).sort({ deletedAt: -1 });
    const teachers = await User.find({ schoolId, role: 'teacher', isDeleted: true }).sort({ deletedAt: -1 });
    res.json({ students, ijazat, competitions, quran, parents, teachers });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/:type/:id/restore', async (req, res) => {
  try {
    const { type, id } = req.params;
    const schoolId = req.user.schoolId;
    let Model;
    switch (type) {
      case 'student': Model = Student; break;
      case 'ijazat': Model = Ijazat; break;
      case 'competition': Model = Competition; break;
      case 'quran': Model = Quran; break;
      case 'parent': Model = User; break;
      case 'teacher': Model = User; break;
      default: return res.status(400).json({ error: 'نوع غير صحيح' });
    }
    const query = type === 'parent' ? { _id: id, schoolId, role: 'parent', isDeleted: true } :
                  type === 'teacher' ? { _id: id, schoolId, role: 'teacher', isDeleted: true } :
                  { _id: id, schoolId, isDeleted: true };
    await Model.findOneAndUpdate(query, { isDeleted: false, deletedAt: null });
    res.json({ message: 'تمت الاستعادة' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.delete('/:type/:id/permanent', async (req, res) => {
  try {
    const { type, id } = req.params;
    const schoolId = req.user.schoolId;
    let Model;
    switch (type) {
      case 'student': Model = Student; break;
      case 'ijazat': Model = Ijazat; break;
      case 'competition': Model = Competition; break;
      case 'quran': Model = Quran; break;
      case 'parent': Model = User; break;
      case 'teacher': Model = User; break;
      default: return res.status(400).json({ error: 'نوع غير صحيح' });
    }
    const query = type === 'parent' ? { _id: id, schoolId, role: 'parent', isDeleted: true } :
                  type === 'teacher' ? { _id: id, schoolId, role: 'teacher', isDeleted: true } :
                  { _id: id, schoolId, isDeleted: true };
    await Model.findOneAndDelete(query);
    res.json({ message: 'تم الحذف النهائي' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
