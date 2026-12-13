const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const requireAuth = require('../middleware/auth');

// جلب جميع العناصر المحذوفة
router.get('/', requireAuth, async (req, res) => {
    try {
        const schoolId = req.user.schoolId;
        
        const deletedStudents = await Student.find({ schoolId, isDeleted: true });
        const deletedUsers = await User.find({ schoolId, isDeleted: true });

        res.json({
            students: deletedStudents,
            users: deletedUsers
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// استعادة عنصر (طالب أو مستخدم)
router.put('/restore/:type/:id', requireAuth, async (req, res) => {
    try {
        const { type, id } = req.params;
        const schoolId = req.user.schoolId;
        
        if (type === 'student') {
            await Student.findOneAndUpdate({ _id: id, schoolId }, { isDeleted: false });
        } else if (type === 'user') {
            await User.findOneAndUpdate({ _id: id, schoolId }, { isDeleted: false });
        }
        res.json({ message: 'تمت الاستعادة بنجاح' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// حذف نهائي
router.delete('/:type/:id', requireAuth, async (req, res) => {
    try {
        const { type, id } = req.params;
        const schoolId = req.user.schoolId;

        if (type === 'student') {
            await Student.findOneAndDelete({ _id: id, schoolId });
        } else if (type === 'user') {
            await User.findOneAndDelete({ _id: id, schoolId });
        }
        res.json({ message: 'تم الحذف النهائي' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
