const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  name: { type: String, required: true, trim: true },
  birthDate: { type: Date },
  gender: { type: String, enum: ['male', 'female'] },
  photo: { type: String },
  parentName: { type: String, trim: true },
  parentPhone: { type: String, trim: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // لربط ولي الأمر
  status: { type: String, enum: ['active', 'inactive', 'graduated'], default: 'active' },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', studentSchema);
