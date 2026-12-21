const mongoose = require('mongoose');
require('dotenv').config();

const Student = require('./models/Student');
const User = require('./models/User');
const Ijazat = require('./models/Ijazat');
const Quran = require('./models/Quran');
const Attendance = require('./models/Attendance');
const Competition = require('./models/Competition');
const Notification = require('./models/Notification');

async function resetData() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ متصل بقاعدة البيانات');

    // حذف جميع الأطفال
    const students = await Student.deleteMany({});
    console.log(`✅ تم حذف ${students.deletedCount} طفل`);

    // حذف جميع المستخدمين ما عدا المدير (role !== 'admin')
    const users = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`✅ تم حذف ${users.deletedCount} مستخدم (أولياء أمور ومعلمين)`);

    // حذف جميع الإجازات
    const ijazat = await Ijazat.deleteMany({});
    console.log(`✅ تم حذف ${ijazat.deletedCount} إجازة`);

    // حذف جميع سجلات الحفظ
    const quran = await Quran.deleteMany({});
    console.log(`✅ تم حذف ${quran.deletedCount} سجل حفظ`);

    // حذف جميع سجلات الحضور
    const attendance = await Attendance.deleteMany({});
    console.log(`✅ تم حذف ${attendance.deletedCount} سجل حضور`);

    // حذف جميع المسابقات
    const competitions = await Competition.deleteMany({});
    console.log(`✅ تم حذف ${competitions.deletedCount} مسابقة`);

    // حذف جميع الإشعارات
    const notifications = await Notification.deleteMany({});
    console.log(`✅ تم حذف ${notifications.deletedCount} إشعار`);

    console.log('✅ تم مسح جميع البيانات بنجاح (بقي حساب المدير والمدرسة)');
    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ خطأ:', error.message);
    process.exit(1);
  }
}

resetData();
