const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).populate('employee');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  res.json({
    token: sign(user._id),
    user: {
      id: user._id, name: user.name, email: user.email, role: user.role,
      permissions: user.permissions, employee: user.employee,
    },
  });
});

router.get('/me', protect, async (req, res) => {
  res.json({
    id: req.user._id, name: req.user.name, email: req.user.email,
    role: req.user.role, permissions: req.user.permissions, employee: req.user.employee,
  });
});

module.exports = router;
