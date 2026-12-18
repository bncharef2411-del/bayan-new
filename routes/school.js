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
    const prefix = file.fieldname === 'logoFile' ? 'main-logo-' : 'corner-logo-';
    cb(null, prefix + Date.now() + path.extname(file.originalname));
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

router.put('/', upload.fields([{ name: 'logoFile', maxCount: 1 }, { name: 'cornerLogoFile', maxCount: 1 }]), async (req, res) => {
  try {
    const { name, sheikhName, phone, address } = req.body;
    let updateData = { name, sheikhName, phone, address };

    if (req.files && req.files['logoFile']) {
      updateData.logo = `/uploads/${req.files['logoFile'][0].filename}`;
    }
    if (req.files && req.files['cornerLogoFile']) {
      updateData.cornerLogo = `/uploads/${req.files['cornerLogoFile'][0].filename}`;
    }

    const school = await School.findByIdAndUpdate(req.user.schoolId, updateData, { new: true });
    res.json({ message: 'تم التحديث بنجاح', school });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
