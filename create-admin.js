const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const School = require('./models/School');

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ متصل بقاعدة البيانات');

    // البحث عن أول مدرسة
    const school = await School.findOne();
    if (!school) {
      console.log('⚠️ لا توجد مدرسة. يجب إنشاء مدرسة أولاً.');
      await mongoose.disconnect();
      return;
    }

    // التحقق من وجود مدير
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log(`✅ يوجد مدير بالفعل: ${existingAdmin.email}`);
      await mongoose.disconnect();
      return;
    }

    // إنشاء مدير جديد
    const admin = await User.create({
      schoolId: school._id,
      name: 'أحمد المدير',
      email: 'ahmed@forqan.com',
      password: 'Test1234!',
      role: 'admin'
    });
    console.log(`✅ تم إنشاء المدير: ${admin.email} / Test1234!`);

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ خطأ:', error.message);
    process.exit(1);
  }
}

createAdmin();
