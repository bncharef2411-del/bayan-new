require('dotenv').config();
const mongoose = require('mongoose');
const Quran = require('./models/Quran');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log('✅ متصل بقاعدة البيانات...');
    
    // حذف جميع سجلات الحفظ نهائياً
    const result = await Quran.deleteMany({});
    
    console.log('🗑️ تم حذف جميع سجلات الحفظ نهائياً. العدد:', result.deletedCount);
    process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });
