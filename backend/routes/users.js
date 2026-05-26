const router = require('express').Router();
const User = require('../models/User');
const { protect, allow } = require('../middleware/auth');

router.use(protect, allow('admin'));

router.get('/', async (_, res) => res.json(await User.find().populate('employee').select('-password')));

router.post('/', async (req, res) => {
  const u = await User.create(req.body);
  res.status(201).json({ id: u._id });
});

router.put('/:id', async (req, res) => {
  const body = { ...req.body };
  if (!body.password) delete body.password;
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).end();
  Object.assign(u, body);
  await u.save();
  res.json({ ok: true });
});

router.delete('/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
