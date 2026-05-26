const router = require('express').Router();
const PDFDocument = require('pdfkit');
const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

// HR: list / filter
router.get('/', allow('admin', 'hr'), async (req, res) => {
  const q = {};
  if (req.query.month) q.month = req.query.month;
  res.json(await Payroll.find(q).populate('employee').sort('-month'));
});

// Employee: own payroll
router.get('/me', async (req, res) => {
  if (!req.user.employee) return res.json([]);
  res.json(await Payroll.find({ employee: req.user.employee._id }).sort('-month'));
});

// HR: create / update payroll record
router.post('/', allow('admin', 'hr'), async (req, res) => {
  const { employee, month } = req.body;
  let p = await Payroll.findOne({ employee, month });
  if (p) {
    Object.assign(p, req.body);
    await p.save();
  } else {
    p = await Payroll.create(req.body);
  }
  res.status(201).json(p);
});

// HR: auto-calculate for a month (basic salary from Employee, default values for rest)
router.post('/generate/:month', allow('admin', 'hr'), async (req, res) => {
  const employees = await Employee.find();
  const month = req.params.month; // YYYY-MM
  const results = [];
  for (const emp of employees) {
    let p = await Payroll.findOne({ employee: emp._id, month });
    if (!p) {
      p = new Payroll({
        employee: emp._id,
        month,
        basicSalary: emp.salary || 0,
        taxDeductions: Math.round((emp.salary || 0) * 0.1),
      });
      await p.save();
    }
    results.push(p);
  }
  res.json(results);
});

router.put('/:id/pay', allow('admin', 'hr'), async (req, res) => {
  const p = await Payroll.findByIdAndUpdate(
    req.params.id,
    { paid: true, paidAt: new Date() },
    { new: true }
  );
  res.json(p);
});

// Payslip PDF
router.get('/:id/payslip', async (req, res) => {
  const p = await Payroll.findById(req.params.id).populate({
    path: 'employee', populate: { path: 'department' }
  });
  if (!p) return res.status(404).end();
  // employee can only view own
  if (req.user.role === 'employee' &&
      String(p.employee._id) !== String(req.user.employee?._id)) {
    return res.status(403).end();
  }
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="payslip-${p.month}.pdf"`);
  doc.pipe(res);
  doc.fontSize(20).text('PAYSLIP', { align: 'center' }).moveDown();
  doc.fontSize(12);
  doc.text(`Employee: ${p.employee.fullName}`);
  doc.text(`Department: ${p.employee.department?.name || '-'}`);
  doc.text(`Position: ${p.employee.position || '-'}`);
  doc.text(`Month: ${p.month}`).moveDown();
  const rows = [
    ['Basic Salary', p.basicSalary],
    ['Overtime', p.overtime],
    ['Allowances', p.allowances],
    ['Bonuses', p.bonuses],
    ['Tax Deductions', -p.taxDeductions],
    ['Other Deductions', -p.otherDeductions],
  ];
  rows.forEach(([k, v]) => doc.text(`${k.padEnd(20)} ${v}`));
  doc.moveDown().fontSize(14).text(`NET SALARY: ${p.netSalary}`, { underline: true });
  doc.end();
});

module.exports = router;
