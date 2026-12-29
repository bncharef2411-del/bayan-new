const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

async function resetUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ متصل بقاعدة البيانات');

    // حذف جميع المستخدمين (ما عدا المدير)
    const result = await User.deleteMany({ role: { $ne: 'admin' } });
    console.log(`✅ تم حذف ${result.deletedCount} مستخدم (أولياء أمور ومعلمين)`);

    // عرض المديرين المتبقين
    const admins = await User.find({ role: 'admin' }).select('name email');
    console.log('المديرون المتبقون:');
    admins.forEach(a => console.log(`  - ${a.name} (${a.email})`));

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ خطأ:', error.message);
    process.exit(1);
  }
}

resetUsers();
