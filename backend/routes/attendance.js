const router = require('express').Router();
const Attendance = require('../models/Attendance');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

const today = () => new Date().toISOString().slice(0, 10);

// Employee: check in
router.post('/check-in', async (req, res) => {
  if (!req.user.employee) return res.status(400).json({ message: 'No employee linked' });
  const date = today();
  const now = new Date();
  const late = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 0);
  const att = await Attendance.findOneAndUpdate(
    { employee: req.user.employee._id, date },
    { $setOnInsert: { checkIn: now, late, status: late ? 'Late' : 'Present' } },
    { upsert: true, new: true }
  );
  res.json(att);
});

// Employee: check out
router.post('/check-out', async (req, res) => {
  if (!req.user.employee) return res.status(400).json({ message: 'No employee linked' });
  const att = await Attendance.findOneAndUpdate(
    { employee: req.user.employee._id, date: today() },
    { checkOut: new Date() },
    { new: true }
  );
  res.json(att);
});

// my attendance
router.get('/me', async (req, res) => {
  if (!req.user.employee) return res.json([]);
  res.json(await Attendance.find({ employee: req.user.employee._id }).sort('-date').limit(60));
});

// HR: all attendance
router.get('/', allow('admin', 'hr'), async (req, res) => {
  const q = {};
  if (req.query.date) q.date = req.query.date;
  if (req.query.late === 'true') q.late = true;
  res.json(await Attendance.find(q).populate('employee').sort('-date').limit(500));
});

module.exports = router;
