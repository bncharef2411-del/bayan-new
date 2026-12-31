const express = require('express');
const rfidRoutes = require('./routes/rfid');
const badgeRoutes = require('./routes/badges');
const pointRoutes = require('./routes/points');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// الاتصال بقاعدة البيانات
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ متصل بقاعدة بيانات MongoDB بنجاح'))
  .catch((err) => console.error('❌ خطأ في الاتصال:', err.message));

// المسارات (Routes)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/parents', require('./routes/parents'));
app.use('/api/students', require('./routes/students'));
app.use('/api/quran', require('./routes/quran'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/ijazat', require('./routes/ijazat'));
app.use('/api/school', require('./routes/school'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/evaluations', require('./routes/evaluations'));
app.use('/api/competitions', require('./routes/competitions'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'خادم بيان يعمل' }));

const PORT = process.env.PORT || 3000;
app.use('/uploads', express.static(require('path').join(__dirname, 'public/uploads')));

// مسار جلب بيانات المستخدم الحالي
app.get('/api/me', require('./middleware/auth'), async (req, res) => {
  try {
    const User = require('./models/User');
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const teacherRoutes = require('./routes/teachers');
app.use('/api/teachers', teacherRoutes);

const notificationRoutes = require('./routes/notifications');
app.use('/api/trash', require('./routes/trash'));
app.use('/api/notifications', notificationRoutes);

const path = require('path');

// تقديم ملفات React المبنية
app.use('/api/rfid', rfidRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/points', pointRoutes);
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// أي مسار غير معروف (مثل /login أو /dashboard) سيتم توجيهه إلى React
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});
app.listen(PORT, () => {
  console.log(`🚀 الخادم يعمل على http://localhost:${PORT}`);
});
















