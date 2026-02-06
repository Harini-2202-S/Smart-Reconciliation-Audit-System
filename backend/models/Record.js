const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema({
  transactionId: { type: String, required: true },
  amount: { type: Number, required: true },
  referenceNumber: { type: String, required: true },
  date: { type: Date, required: true },
  source: { 
    type: String, 
    enum: ['System', 'Upload'],
    default: 'System'
  },
  uploadJobId: { type: mongoose.Schema.Types.ObjectId, ref: 'UploadJob' }
}, { timestamps: true });

recordSchema.index({ transactionId: 1, amount: 1 });
recordSchema.index({ referenceNumber: 1 });
recordSchema.index({ uploadJobId: 1 });

module.exports = mongoose.model('Record', recordSchema);