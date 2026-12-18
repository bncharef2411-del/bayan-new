const mongoose = require('mongoose');
const ijazatSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  type: { type: String, required: true },
  matnName: { type: String, required: true },
  description: { type: String, required: true },
  sheikhName: { type: String, required: true },
  date: { type: Date, default: Date.now },
  notes: { type: String },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Ijazat', ijazatSchema);
