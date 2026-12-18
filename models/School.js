const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  logo: { type: String }, // الرابط القديم (اختياري)
  cornerLogo: { type: String }, // الرابط القديم (اختياري)
  logoBase64: { type: String }, // الشعار الرئيسي كـ Base64
  cornerLogoBase64: { type: String }, // شعار الزاوية كـ Base64
  sheikhName: { type: String, trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('School', schoolSchema);
