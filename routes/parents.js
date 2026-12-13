const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Student = require('../models/Student');
const requireAuth = require('../middleware/auth');

// جلب جميع أولياء الأمور
router.get('/', requireAuth, async (req, res) => {
    try {
        const parents = await User.find({ role: 'parent' }).select('-password');
        res.json(parents);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// جلب ولي أمر واحد مع أطفاله
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const parent = await User.findOne({ _id: req.params.id, role: 'parent' }).select('-password');
        if (!parent) return res.status(404).json({ message: 'غير موجود' });
        const children = await Student.find({ parentId: parent._id });
        res.json({ parent, children });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// تعديل ولي أمر
router.put('/:id', requireAuth, async (req, res) => {
    try {
        const parent = await User.findOneAndUpdate(
            { _id: req.params.id, role: 'parent' },
            { name: req.body.name, email: req.body.email, phone: req.body.phone },
            { new: true }
        );
        res.json(parent);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// حذف ولي أمر (حذف ناعم أو كامل)
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        await User.findOneAndUpdate({ _id: req.params.id, role: 'parent' }, { isDeleted: true }, { new: true });
        res.json({ message: 'تم الحذف' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// إضافة طفل لولي أمر
router.post('/:id/children', requireAuth, async (req, res) => {
    try {
        const student = await Student.create({
            ...req.body,
            parentId: req.params.id
        });
        res.json(student);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ===== مسار جلب بيانات ولي الأمر الحالي (مع أطفاله والمدرسة) =====
router.get('/me', requireAuth, async (req, res) => {
    try {
        // جلب ولي الأمر من التوكن
        const parent = await User.findById(req.user._id).select('-password');
        if (!parent || parent.role !== 'parent') {
            return res.status(403).json({ message: 'غير مصرح لك بالوصول' });
        }

        // جلب أطفال ولي الأمر
        const children = await Student.find({ userId: parent._id, isDeleted: { $ne: true } }).select('name birthDate gender photo level');
        
        // جلب بيانات المدرسة (بما فيها الشعار)
        const School = require('../models/School');
        const school = await School.findById(parent.schoolId);

        res.json({
            parent,
            children,
            school
        });
    } catch (err) {
        console.error('🔥 خطأ في /me:', err); res.status(500).json({ message: err.message, stack: err.stack });
    }
});

// ===== مسار جلب إحصائيات طفل معين =====
router.get('/:id/stats', requireAuth, async (req, res) => {
    try {
        const studentId = req.params.id;
        
        // التحقق من أن الطفل يخص ولي الأمر الحالي
        const student = await Student.findOne({ _id: studentId, userId: req.user._id });
        if (!student) {
            return res.status(404).json({ message: 'الطالب غير موجود أو لا يخصك' });
        }

        // جلب الإحصائيات (افترض أن لديك نماذج QuranLog و Ijazah)
        // هنا نحتاج إلى استيراد النماذج المناسبة
        const QuranLog = require('../models/Quran'); // تأكد من اسم الملف
        const Ijazah = require('../models/Ijazat');     // تأكد من اسم الملف

        const quranPages = await QuranLog.countDocuments({ studentId, type: 'memorized' }); // مثال
        const ijazatCount = await Ijazah.countDocuments({ studentId }); // مثال

        res.json({
            studentName: student.name,
            quranPages: quranPages || 0,
            ijazatCount: ijazatCount || 0
        });
    } catch (err) {
        console.error('🔥 خطأ في /me:', err); res.status(500).json({ message: err.message, stack: err.stack });
    }
});

module.exports = router;







