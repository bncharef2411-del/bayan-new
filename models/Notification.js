const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['attendance', 'quran', 'ijazah', 'justification', 'broadcast'], 
    required: true 
  },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // اختياري (للمدير)
  isRead: { type: Boolean, default: false },
  reply: { type: String },
  replyDate: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
