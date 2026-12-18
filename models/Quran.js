const mongoose = require('mongoose');
const quranSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  type: { type: String, enum: ['memorized', 'review', 'recitation'], required: true },
  category: { type: String, enum: ['quran', 'matn', 'nasab', 'other'], default: 'quran' },
  customTitle: { type: String },
  fromSurah: { type: String },
  toSurah: { type: String },
  fromAyah: { type: Number },
  toAyah: { type: Number },
  juzNumber: { type: Number },
  hizbNumber: { type: Number },
  teacherName: { type: String, required: true },
  date: { type: Date, default: Date.now },
  notes: { type: String },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Quran', quranSchema);
