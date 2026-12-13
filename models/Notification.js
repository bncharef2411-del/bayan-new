const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // المدير أو المعلم
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // إذا كان لولي أمر محدد (فارغ يعني للجميع)
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['general', 'specific'], default: 'general' },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
