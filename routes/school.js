const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const School = require('../models/School');
const authMiddleware = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../public/uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, 'logo-' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const school = await School.findById(req.user.schoolId);
    res.json({ school });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/', upload.single('logoFile'), async (req, res) => {
  try {
    const { name, sheikhName, phone, address } = req.body;
    let updateData = { name, sheikhName, phone, address };
    if (req.file) updateData.logo = `/uploads/${req.file.filename}`;
    const school = await School.findByIdAndUpdate(req.user.schoolId, updateData, { new: true });
    res.json({ message: 'تم التحديث بنجاح', school });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// جلب مدرسة محددة بواسطة ID
router.get('/:id', async (req, res) => {
    try {
        const school = await School.findById(req.params.id);
        if (!school) {
            return res.status(404).json({ message: 'المدرسة غير موجودة' });
        }
        res.json(school);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

