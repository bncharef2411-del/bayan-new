const mongoose = require('mongoose');

const pointSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  totalPoints: { type: Number, default: 0 },
  history: [{
    points: { type: Number, required: true },
    reason: { type: String, required: true },
    teacherName: { type: String },
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Point', pointSchema);
