const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  recordId: { type: mongoose.Schema.Types.ObjectId, ref: 'Record', required: true },
  action: {
    type: String,
    enum: ['Created', 'Updated', 'Reconciled', 'Manual Correction'],
    required: true
  },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  oldValue: mongoose.Schema.Types.Mixed,
  newValue: mongoose.Schema.Types.Mixed,
  source: {
    type: String,
    enum: ['System', 'Manual', 'Upload'],
    default: 'System'
  },
  description: String
}, { timestamps: true });

auditLogSchema.index({ recordId: 1, createdAt: -1 });

auditLogSchema.pre('updateOne', function() {
  throw new Error('Audit logs cannot be updated');
});

auditLogSchema.pre('deleteOne', function() {
  throw new Error('Audit logs cannot be deleted');
});

module.exports = mongoose.model('AuditLog', auditLogSchema);