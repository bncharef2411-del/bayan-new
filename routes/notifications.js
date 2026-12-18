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


// إرسال إشعار جماعي (للمدير فقط)
router.post('/broadcast', async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'للمدير فقط' });
    const { title, message, parentId } = req.body;
    if (!title || !message || !parentId) return res.status(400).json({ error: 'الحقول الإلزامية ناقصة' });

    const notification = await Notification.create({
      userId: parentId,
      schoolId: req.user.schoolId,
      title,
      message,
      type: 'broadcast'
    });
    res.status(201).json({ message: 'تم الإرسال', notification });
  } catch (error) { res.status(500).json({ error: error.message }); }
});
module.exports = router;

