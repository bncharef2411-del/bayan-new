const express = require('express');
const router = express.Router();
const Evaluation = require('../models/Evaluation');
const authMiddleware = require('../middleware/auth');
router.use(authMiddleware);

router.post('/', async (req, res) => {
  try {
    const { studentId, stars, behaviorNote, teacherName } = req.body;
    const evaluation = await Evaluation.create({ studentId, schoolId: req.user.schoolId, stars, behaviorNote, teacherName });
    res.status(201).json({ message: 'تم التقييم', evaluation });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/student/:studentId', async (req, res) => {
  try {
    const evaluations = await Evaluation.find({ studentId: req.params.studentId, schoolId: req.user.schoolId }).sort({ date: -1 });
    res.json({ count: evaluations.length, evaluations });
  } catch (error) { res.status(500).json({ error: error.message }); }
});
module.exports = router;
