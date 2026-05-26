const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Employee = require('../models/Employee');
const { protect, allow } = require('../middleware/auth');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_')),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.use(protect);

router.get('/', async (req, res) => {
  const list = await Employee.find().populate('department').sort('-createdAt');
  res.json(list);
});

router.get('/:id', async (req, res) => {
  const e = await Employee.findById(req.params.id).populate('department');
  if (!e) return res.status(404).json({ message: 'Not found' });
  res.json(e);
});

router.post('/', allow('admin', 'hr'), upload.single('photo'), async (req, res) => {
  const body = { ...req.body };
  if (req.file) body.photo = req.file.filename;
  if (body.salary) body.salary = Number(body.salary);
  const e = await Employee.create(body);
  res.status(201).json(e);
});

router.put('/:id', allow('admin', 'hr'), upload.single('photo'), async (req, res) => {
  const body = { ...req.body };
  if (req.file) body.photo = req.file.filename;
  if (body.salary) body.salary = Number(body.salary);
  const e = await Employee.findByIdAndUpdate(req.params.id, body, { new: true });
  res.json(e);
});

router.delete('/:id', allow('admin', 'hr'), async (req, res) => {
  await Employee.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
