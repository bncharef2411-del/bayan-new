const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  date: { type: Date, required: true }, // تاريخ اليوم (بدون وقت)
  checkInTime: { type: Date },          // وقت الدخول
  checkOutTime: { type: Date },         // وقت الخروج
  status: { type: String, enum: ['present', 'absent', 'late', 'excused'], default: 'present' },
  notes: { type: String },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// فهرس فريد: طفل واحد + تاريخ واحد = سجل واحد فقط
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
