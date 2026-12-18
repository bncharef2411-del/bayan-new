const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  logo: { type: String }, // الشعار الرئيسي (للشهادات)
  cornerLogo: { type: String }, // شعار الزاوية (للترويسة)
  sheikhName: { type: String, trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('School', schoolSchema);
