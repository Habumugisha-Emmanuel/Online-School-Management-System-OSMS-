const router = require('express').Router();
const PDFDocument = require('pdfkit');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');
const Leave = require('../models/Leave');
const { protect, allow } = require('../middleware/auth');

router.use(protect, allow('admin', 'hr'));

function pdfHeader(doc, title) {
  doc.fontSize(20).text(title, { align: 'center' });
  doc.fontSize(10).text(new Date().toLocaleString(), { align: 'center' });
  doc.moveDown();
}

function table(doc, headers, rows) {
  const colWidth = (doc.page.width - 100) / headers.length;
  doc.fontSize(11).font('Helvetica-Bold');
  headers.forEach((h, i) => doc.text(h, 50 + i * colWidth, doc.y, { width: colWidth, continued: i < headers.length - 1 }));
  doc.moveDown(0.5).font('Helvetica').fontSize(10);
  rows.forEach(row => {
    const y = doc.y;
    row.forEach((c, i) => doc.text(String(c ?? '-'), 50 + i * colWidth, y, { width: colWidth, continued: i < row.length - 1 }));
    doc.moveDown(0.5);
    if (doc.y > doc.page.height - 60) doc.addPage();
  });
}

router.get('/employees', async (req, res) => {
  const list = await Employee.find().populate('department');
  if (req.query.format === 'pdf') {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="employees.pdf"');
    doc.pipe(res);
    pdfHeader(doc, 'Employees Report');
    table(doc, ['Name', 'Email', 'Dept', 'Position', 'Salary'],
      list.map(e => [e.fullName, e.email, e.department?.name || '-', e.position || '-', e.salary]));
    doc.end();
    return;
  }
  res.json(list);
});

router.get('/attendance', async (req, res) => {
  const q = {};
  if (req.query.date) q.date = req.query.date;
  const list = await Attendance.find(q).populate('employee').sort('-date').limit(1000);
  if (req.query.format === 'pdf') {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance.pdf"');
    doc.pipe(res);
    pdfHeader(doc, 'Attendance Report');
    table(doc, ['Date', 'Employee', 'Check-in', 'Check-out', 'Status'],
      list.map(a => [a.date, a.employee?.fullName, a.checkIn ? new Date(a.checkIn).toLocaleTimeString() : '-',
        a.checkOut ? new Date(a.checkOut).toLocaleTimeString() : '-', a.status]));
    doc.end();
    return;
  }
  res.json(list);
});

router.get('/payroll', async (req, res) => {
  const q = {};
  if (req.query.month) q.month = req.query.month;
  const list = await Payroll.find(q).populate('employee');
  if (req.query.format === 'pdf') {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="payroll.pdf"');
    doc.pipe(res);
    pdfHeader(doc, 'Payroll Report');
    table(doc, ['Month', 'Employee', 'Basic', 'Net', 'Paid'],
      list.map(p => [p.month, p.employee?.fullName, p.basicSalary, p.netSalary, p.paid ? 'Yes' : 'No']));
    doc.end();
    return;
  }
  res.json(list);
});

router.get('/leaves', async (req, res) => {
  const list = await Leave.find().populate('employee').sort('-createdAt');
  if (req.query.format === 'pdf') {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="leaves.pdf"');
    doc.pipe(res);
    pdfHeader(doc, 'Leaves Report');
    table(doc, ['Employee', 'Type', 'From', 'To', 'Status'],
      list.map(l => [l.employee?.fullName, l.type,
        new Date(l.startDate).toLocaleDateString(),
        new Date(l.endDate).toLocaleDateString(), l.status]));
    doc.end();
    return;
  }
  res.json(list);
});

module.exports = router;
