const express = require('express');
const router = express.Router();
const UploadJob = require('../models/UploadJob');
const ReconciliationResult = require('../models/ReconciliationResult');
const Record = require('../models/Record');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware');

router.get('/dashboard', protect, async (req, res) => {
  try {
    const { startDate, endDate, status, uploadedBy } = req.query;
    
    let query = {};
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (status) {
      query.matchStatus = status;
    }
    
    let results = await ReconciliationResult.find(query).populate('uploadJobId');
    
    if (uploadedBy) {
      results = results.filter(r => r.uploadJobId?.uploadedBy?.toString() === uploadedBy);
    }
    
    const total = results.length;
    const matched = results.filter(r => r.matchStatus === 'Matched').length;
    const partial = results.filter(r => r.matchStatus === 'Partially Matched').length;
    const unmatched = results.filter(r => r.matchStatus === 'Not Matched').length;
    const duplicates = results.filter(r => r.matchStatus === 'Duplicate').length;
    
    const successfulReconciliations = matched + partial;
    const accuracy = total > 0 ? ((successfulReconciliations / total) * 100).toFixed(2) : 0;
    
    res.json({
      total,
      matched,
      partiallyMatched: partial,
      unmatched,
      duplicates,
      accuracy: parseFloat(accuracy)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/reconciliation', protect, async (req, res) => {
  try {
    const { page = 1, limit = 50, matchStatus } = req.query;
    
    let query = {};
    if (matchStatus) query.matchStatus = matchStatus;
    
    const results = await ReconciliationResult.find(query)
      .populate('uploadedRecordId')
      .populate('systemRecordId')
      .populate('uploadJobId')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const count = await ReconciliationResult.countDocuments(query);
    
    res.json({
      results,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/audit/:recordId', protect, async (req, res) => {
  try {
    const logs = await AuditLog.find({ recordId: req.params.recordId })
      .populate('performedBy', 'name email')
      .sort({ createdAt: 1 });
    
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/record/:id', protect, async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    
    const oldValue = record.toObject();
    
    Object.assign(record, req.body);
    await record.save();
    
    await AuditLog.create({
      recordId: record._id,
      action: 'Manual Correction',
      performedBy: req.userId,
      oldValue,
      newValue: req.body,
      source: 'Manual',
      description: 'Manual correction applied'
    });
    
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/uploads', protect, async (req, res) => {
  try {
    const uploads = await UploadJob.find({})
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(uploads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;