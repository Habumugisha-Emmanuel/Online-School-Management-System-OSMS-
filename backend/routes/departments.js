const router = require('express').Router();
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => res.json(await Department.find().sort('name')));

router.post('/', allow('admin', 'hr'), async (req, res) => {
  const d = await Department.create(req.body);
  res.status(201).json(d);
});

router.put('/:id', allow('admin', 'hr'), async (req, res) => {
  const d = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(d);
});

router.delete('/:id', allow('admin', 'hr'), async (req, res) => {
  await Employee.updateMany({ department: req.params.id }, { $unset: { department: 1 } });
  await Department.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

router.post('/:id/assign/:employeeId', allow('admin', 'hr'), async (req, res) => {
  await Employee.findByIdAndUpdate(req.params.employeeId, { department: req.params.id });
  res.json({ ok: true });
});

module.exports = router;
