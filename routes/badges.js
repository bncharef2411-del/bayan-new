const express = require('express');
const router = express.Router();
const Badge = require('../models/Badge');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', async (req, res) => {
  try {
    const { studentId, title, description, icon } = req.body;
    const badge = await Badge.create({
      studentId,
      schoolId: req.user.schoolId,
      title,
      description,
      icon
    });
    res.status(201).json({ message: 'تم منح الشارة', badge });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const badges = await Badge.find({ 
      studentId: req.params.studentId, 
      schoolId: req.user.schoolId 
    }).sort({ earnedAt: -1 });
    res.json({ count: badges.length, badges });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
