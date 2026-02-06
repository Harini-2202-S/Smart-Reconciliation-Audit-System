const mongoose = require('mongoose');

const reconciliationResultSchema = new mongoose.Schema({
  uploadJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadJob' },
  uploadedRecordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Record' },
  systemRecordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Record' },
  matchStatus: {
    type: String,
    enum: ['Matched', 'Partially Matched', 'Not Matched', 'Duplicate'],
    required: true
  },
  mismatchedFields: [String],
  confidenceScore: Number
}, { timestamps: true });

reconciliationResultSchema.index({ uploadJobId: 1 });
reconciliationResultSchema.index({ matchStatus: 1 });

module.exports = mongoose.model('ReconciliationResult', reconciliationResultSchema);