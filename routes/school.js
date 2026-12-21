const express = require('express');
const router = express.Router();
const School = require('../models/School');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const school = await School.findById(req.user.schoolId);
    res.json({ school });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/', async (req, res) => {
  try {
    const { name, sheikhName, phone, address, logoBase64, cornerLogoBase64 } = req.body;
    let updateData = { name, sheikhName, phone, address };

    if (logoBase64) { updateData.logoBase64 = logoBase64; updateData.logo = null; }
    if (cornerLogoBase64) { updateData.cornerLogoBase64 = cornerLogoBase64; updateData.cornerLogo = null; }

    const school = await School.findByIdAndUpdate(req.user.schoolId, updateData, { new: true });
    res.json({ message: 'تم التحديث بنجاح', school });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// حذف شعار معين (logo أو cornerLogo)
router.delete('/logo/:type', async (req, res) => {
  try {
    const { type } = req.params;
    let updateData = {};
    if (type === 'main') { updateData.logoBase64 = null; updateData.logo = null; }
    else if (type === 'corner') { updateData.cornerLogoBase64 = null; updateData.cornerLogo = null; }
    else return res.status(400).json({ error: 'نوع الشعار غير صحيح' });

    const school = await School.findByIdAndUpdate(req.user.schoolId, updateData, { new: true });
    res.json({ message: 'تم حذف الشعار', school });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;



