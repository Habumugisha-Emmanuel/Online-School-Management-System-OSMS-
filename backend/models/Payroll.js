const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  month: { type: String, required: true }, // YYYY-MM
  basicSalary: { type: Number, default: 0 },
  overtime: { type: Number, default: 0 },
  allowances: { type: Number, default: 0 },
  bonuses: { type: Number, default: 0 },
  taxDeductions: { type: Number, default: 0 },
  otherDeductions: { type: Number, default: 0 },
  netSalary: { type: Number, default: 0 },
  paid: { type: Boolean, default: false },
  paidAt: Date,
}, { timestamps: true });

payrollSchema.index({ employee: 1, month: 1 }, { unique: true });

payrollSchema.pre('save', function (next) {
  this.netSalary =
    (this.basicSalary || 0) +
    (this.overtime || 0) +
    (this.allowances || 0) +
    (this.bonuses || 0) -
    (this.taxDeductions || 0) -
    (this.otherDeductions || 0);
  next();
});

module.exports = mongoose.model('Payroll', payrollSchema);
