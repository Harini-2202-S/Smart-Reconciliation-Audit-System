const mongoose = require('mongoose');

const uploadJobSchema = new mongoose.Schema({
  fileName: String,
  filePath: String,
  fileHash: String, 
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { 
    type: String, 
    enum: ['Pending', 'Processing', 'Completed', 'Failed'],
    default: 'Pending' 
  },
  totalRecords: { type: Number, default: 0 },
  processedRecords: { type: Number, default: 0 },
  columnMapping: {
    transactionId: String,
    amount: String,
    referenceNumber: String,
    date: String
  },
  errorMessage: String
}, { timestamps: true });

uploadJobSchema.index({ uploadedBy: 1, createdAt: -1 });
uploadJobSchema.index({ fileHash: 1, status: 1 });

module.exports = mongoose.model('UploadJob', uploadJobSchema);