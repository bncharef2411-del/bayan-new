const mongoose = require('mongoose');
const competitionSchema = new mongoose.Schema({
  schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  participationType: { type: String, enum: ['individual', 'team'], default: 'individual' },
  date: { type: Date, default: Date.now },
  notes: { type: String },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  participants: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    studentName: { type: String, required: true },
    teamName: { type: String },
    rank: { type: String },
    score: { type: String },
    notes: { type: String }
  }]
});
module.exports = mongoose.model('Competition', competitionSchema);
