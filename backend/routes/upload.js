const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const UploadJob = require('../models/UploadJob');
const Record = require('../models/Record');
const ReconciliationResult = require('../models/ReconciliationResult');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware');

const upload = multer({ dest: 'uploads/' });

router.post('/preview', protect, upload.single('file'), async (req, res) => {
  try {
    const results = [];
    
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (data) => {
        if (results.length < 20) results.push(data);
      })
      .on('end', async () => {
        const columns = results.length > 0 ? Object.keys(results[0]) : [];
        
        const job = await UploadJob.create({
          fileName: req.file.originalname,
          filePath: req.file.path,
          uploadedBy: req.userId,
          status: 'Pending'
        });
        
        res.json({ jobId: job._id, preview: results, columns, fileName: req.file.originalname });
      });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/process', protect, async (req, res) => {
  try {
    const { jobId, columnMapping } = req.body;
    const job = await UploadJob.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    
    job.columnMapping = columnMapping;
    job.status = 'Processing';
    await job.save();
    
    processFile(jobId, job.filePath, columnMapping, req.userId);
    res.json({ message: 'Processing started', jobId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

async function processFile(jobId, filePath, mapping, userId) {
  try {
    const results = [];
    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });
    
    const job = await UploadJob.findById(jobId);
    job.totalRecords = results.length;
    await job.save();
    
    // find duplicates
    const txnCounts = {};
    results.forEach(row => {
      const txn = row[mapping.transactionId];
      txnCounts[txn] = (txnCounts[txn] || 0) + 1;
    });
    const dupes = Object.keys(txnCounts).filter(t => txnCounts[t] > 1);
    
    const uploadedRecords = [];
    for (let i = 0; i < results.length; i++) {
      const row = results[i];
      
      const record = await Record.create({
        transactionId: row[mapping.transactionId],
        amount: parseFloat(row[mapping.amount]) || 0,
        referenceNumber: row[mapping.referenceNumber],
        date: new Date(row[mapping.date]),
        source: 'Upload',
        uploadJobId: jobId
      });
      
      uploadedRecords.push(record);
      
      await AuditLog.create({
        recordId: record._id,
        action: 'Created',
        performedBy: userId,
        newValue: record.toObject(),
        source: 'Upload',
        description: 'Record uploaded'
      });
      
      job.processedRecords = i + 1;
      await job.save();
    }
    
    for (const rec of uploadedRecords) {
      await reconcile(rec, jobId, userId, dupes.includes(rec.transactionId));
    }
    
    job.status = 'Completed';
    await job.save();
    fs.unlinkSync(filePath);
  } catch (error) {
    await UploadJob.findByIdAndUpdate(jobId, { status: 'Failed', errorMessage: error.message });
  }
}

async function reconcile(uploadRec, jobId, userId, isDupe) {
  try {
    // check for duplicate
    if (isDupe) {
      await ReconciliationResult.create({
        uploadJobId: jobId,
        uploadedRecordId: uploadRec._id,
        matchStatus: 'Duplicate',
        confidenceScore: 0
      });
      
      await AuditLog.create({
        recordId: uploadRec._id,
        action: 'Reconciled',
        performedBy: userId,
        newValue: { matchStatus: 'Duplicate' },
        source: 'System',
        description: 'Duplicate found'
      });
      return;
    }
    
    // exact match
    const exact = await Record.findOne({
      transactionId: uploadRec.transactionId,
      amount: uploadRec.amount,
      source: 'System'
    });
    
    if (exact) {
      await ReconciliationResult.create({
        uploadJobId: jobId,
        uploadedRecordId: uploadRec._id,
        systemRecordId: exact._id,
        matchStatus: 'Matched',
        confidenceScore: 100
      });
      
      await AuditLog.create({
        recordId: uploadRec._id,
        action: 'Reconciled',
        performedBy: userId,
        newValue: { matchStatus: 'Matched', systemRecordId: exact._id },
        source: 'System',
        description: 'Exact match'
      });
      return;
    }
    
    // partial match (ref + 2% amount)
    const sysRecs = await Record.find({ referenceNumber: uploadRec.referenceNumber, source: 'System' });
    
    for (const sys of sysRecs) {
      const diff = Math.abs(sys.amount - uploadRec.amount);
      const threshold = sys.amount * 0.02;
      
      if (diff <= threshold) {
        const mismatched = [];
        if (sys.transactionId !== uploadRec.transactionId) mismatched.push('transactionId');
        if (Math.abs(sys.amount - uploadRec.amount) > 0.01) mismatched.push('amount');
        if (sys.date.toDateString() !== uploadRec.date.toDateString()) mismatched.push('date');
        
        await ReconciliationResult.create({
          uploadJobId: jobId,
          uploadedRecordId: uploadRec._id,
          systemRecordId: sys._id,
          matchStatus: 'Partially Matched',
          mismatchedFields: mismatched,
          confidenceScore: 75
        });
        
        await AuditLog.create({
          recordId: uploadRec._id,
          action: 'Reconciled',
          performedBy: userId,
          newValue: { matchStatus: 'Partially Matched', mismatchedFields: mismatched },
          source: 'System',
          description: 'Partial match'
        });
        return;
      }
    }
    
    // no match
    await ReconciliationResult.create({
      uploadJobId: jobId,
      uploadedRecordId: uploadRec._id,
      matchStatus: 'Not Matched',
      confidenceScore: 0
    });
    
    await AuditLog.create({
      recordId: uploadRec._id,
      action: 'Reconciled',
      performedBy: userId,
      newValue: { matchStatus: 'Not Matched' },
      source: 'System',
      description: 'No match found'
    });
  } catch (error) {
    console.error('Reconcile error:', error);
  }
}

router.get('/job/:id', protect, async (req, res) => {
  try {
    const job = await UploadJob.findById(req.params.id).populate('uploadedBy', 'name email');
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;