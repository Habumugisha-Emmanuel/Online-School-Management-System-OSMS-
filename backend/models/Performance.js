const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  period: String, // e.g. "2025-Q1"
  rating: { type: Number, min: 1, max: 5, default: 3 },
  comments: String,
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Performance', performanceSchema);
