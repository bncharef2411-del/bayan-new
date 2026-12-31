const mongoose = require('mongoose');
require('dotenv').config();

const Student = require('./models/Student');
const User = require('./models/User');
const Ijazat = require('./models/Ijazat');
const Quran = require('./models/Quran');
const Attendance = require('./models/Attendance');
const Competition = require('./models/Competition');
const Notification = require('./models/Notification');
const Evaluation = require('./models/Evaluation');
const Badge = require('./models/Badge');
const Point = require('./models/Point');

async function resetAll() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ متصل بقاعدة البيانات');

    const students = await Student.deleteMany({});
    console.log(`✅ تم حذف ${students.deletedCount} طفل`);

    const users = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`✅ تم حذف ${users.deletedCount} مستخدم (أولياء أمور ومعلمين)`);

    const ijazat = await Ijazat.deleteMany({});
    console.log(`✅ تم حذف ${ijazat.deletedCount} إجازة`);

    const quran = await Quran.deleteMany({});
    console.log(`✅ تم حذف ${quran.deletedCount} سجل حفظ`);

    const attendance = await Attendance.deleteMany({});
    console.log(`✅ تم حذف ${attendance.deletedCount} سجل حضور`);

    const competitions = await Competition.deleteMany({});
    console.log(`✅ تم حذف ${competitions.deletedCount} مسابقة`);

    const notifications = await Notification.deleteMany({});
    console.log(`✅ تم حذف ${notifications.deletedCount} إشعار`);

    const evaluations = await Evaluation.deleteMany({});
    console.log(`✅ تم حذف ${evaluations.deletedCount} تقييم`);

    const badges = await Badge.deleteMany({});
    console.log(`✅ تم حذف ${badges.deletedCount} شارة`);

    const points = await Point.deleteMany({});
    console.log(`✅ تم حذف ${points.deletedCount} سجل نقاط`);

    console.log('✅ تم تصفير جميع البيانات بنجاح (بقي حساب المدير والمدرسة)');
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ خطأ:', error.message);
    process.exit(1);
  }
}

resetAll();
