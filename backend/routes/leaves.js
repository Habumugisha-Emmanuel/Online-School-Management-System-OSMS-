const router = require('express').Router();
const Leave = require('../models/Leave');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

// Employee: apply
router.post('/', async (req, res) => {
  if (!req.user.employee) return res.status(400).json({ message: 'No employee linked' });
  const leave = await Leave.create({ ...req.body, employee: req.user.employee._id });
  res.status(201).json(leave);
});

// Employee: own leaves
router.get('/me', async (req, res) => {
  if (!req.user.employee) return res.json([]);
  res.json(await Leave.find({ employee: req.user.employee._id }).sort('-createdAt'));
});

// HR: all
router.get('/', allow('admin', 'hr'), async (req, res) => {
  res.json(await Leave.find().populate('employee').sort('-createdAt'));
});

// HR: approve / reject
router.put('/:id/status', allow('admin', 'hr'), async (req, res) => {
  const { status, reviewNote } = req.body;
  const leave = await Leave.findByIdAndUpdate(
    req.params.id,
    { status, reviewNote, reviewedBy: req.user._id },
    { new: true }
  ).populate('employee');
  res.json(leave);
});

module.exports = router;
