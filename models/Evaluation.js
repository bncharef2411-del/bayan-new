const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  stars: { type: Number, required: true, min: 1, max: 5 },
  behaviorNote: { type: String, trim: true },
  date: { type: Date, default: Date.now },
  teacherName: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Evaluation', evaluationSchema);
