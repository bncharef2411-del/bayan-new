const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  logo: { type: String },
  cornerLogo: { type: String },
  logoBase64: { type: String },
  cornerLogoBase64: { type: String },
  sheikhName: { type: String, trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  attendanceStartTime: { type: String, default: '08:00' }, // وقت بداية الدراسة (HH:MM)
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('School', schoolSchema);
