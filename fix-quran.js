require('dotenv').config();
const mongoose = require('mongoose');
const Quran = require('./models/Quran');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log('✅ متصل بقاعدة البيانات...');
    
    // تحديث جميع السجلات التي لا تحتوي على isDeleted لتصبح false
    const result = await Quran.updateMany(
        { isDeleted: { $exists: false } }, 
        { $set: { isDeleted: false } }
    );
    
    console.log('✅ تم تحديث السجلات القديمة:', result.modifiedCount);
    process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });
