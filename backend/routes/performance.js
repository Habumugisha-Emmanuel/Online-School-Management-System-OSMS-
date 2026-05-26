const router = require('express').Router();
const Performance = require('../models/Performance');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

router.get('/', allow('admin', 'hr'), async (req, res) => {
  res.json(await Performance.find().populate('employee reviewer').sort('-createdAt'));
});

router.get('/me', async (req, res) => {
  if (!req.user.employee) return res.json([]);
  res.json(await Performance.find({ employee: req.user.employee._id }).sort('-createdAt'));
});

router.post('/', allow('admin', 'hr'), async (req, res) => {
  const p = await Performance.create({ ...req.body, reviewer: req.user._id });
  res.status(201).json(p);
});

router.put('/:id', allow('admin', 'hr'), async (req, res) => {
  const p = await Performance.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(p);
});

router.delete('/:id', allow('admin', 'hr'), async (req, res) => {
  await Performance.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
