const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const requireAuth = require('../middleware/auth');

// جلب جميع الإشعارات المرسلة (للمدير)
router.get('/', requireAuth, async (req, res) => {
    try {
        const notifications = await Notification.find({ schoolId: req.user.schoolId })
            .populate('recipientId', 'name role')
            .sort({ createdAt: -1 });
        res.json(notifications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// إرسال إشعار جديد
router.post('/', requireAuth, async (req, res) => {
    try {
        const { title, message, recipientId } = req.body;
        const notification = await Notification.create({
            schoolId: req.user.schoolId,
            senderId: req.user._id,
            recipientId: recipientId || null,
            title,
            message,
            type: recipientId ? 'specific' : 'general'
        });
        res.status(201).json(notification);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// حذف إشعار
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        await Notification.findOneAndDelete({ _id: req.params.id, schoolId: req.user.schoolId });
        res.json({ message: 'تم الحذف' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
