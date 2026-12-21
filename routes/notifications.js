const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json({ count: notifications.length, notifications });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/:id/read', async (req, res) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.userId }, { isRead: true });
    res.json({ message: 'تم التعليم كمقروء' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.post('/:id/reply', async (req, res) => {
  try {
    const { replyText } = req.body;
    if (!replyText) return res.status(400).json({ error: 'نص الرد مطلوب' });
    const notification = await Notification.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!notification) return res.status(404).json({ error: 'الإشعار غير موجود' });
    notification.reply = replyText;
    notification.replyDate = new Date();
    notification.isRead = true;
    await notification.save();
    const admin = await User.findOne({ schoolId: req.user.schoolId, role: 'admin' });
    if (admin) {
      await Notification.create({ userId: admin._id, schoolId: req.user.schoolId, title: 'رد من ولي الأمر', message: `تم الرد على الإشعار: "${notification.title}" - الرد: "${replyText}"`, type: 'justification' });
    }
    res.json({ message: 'تم إرسال الرد', notification });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.post('/broadcast', async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: 'للمدير فقط' });
    const { title, message, parentId } = req.body;
    if (!title || !message || !parentId) return res.status(400).json({ error: 'الحقول الإلزامية ناقصة' });
    const notification = await Notification.create({ userId: parentId, schoolId: req.user.schoolId, title, message, type: 'broadcast' });
    res.status(201).json({ message: 'تم الإرسال', notification });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
