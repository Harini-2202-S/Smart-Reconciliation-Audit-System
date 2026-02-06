require('dotenv').config();
const mongoose = require('mongoose');
const Record = require('./models/Record');


const systemRecords = [
  { 
    transactionId: 'TXN001', 
    amount: 1500.00, 
    referenceNumber: 'REF12345', 
    date: new Date('2024-01-15'), 
    source: 'System' 
  },
  
  { 
    transactionId: 'TXN002', 
    amount: 2500.50, 
    referenceNumber: 'REF12346', 
    date: new Date('2024-01-16'), 
    source: 'System' 
  },
  
  { 
    transactionId: 'TXN005', 
    amount: 3200.00, 
    referenceNumber: 'REF12348', 
    date: new Date('2024-01-18'), 
    source: 'System' 
  },
  { 
    transactionId: 'SYS_TXN_004', 
    amount: 860.00, 
    referenceNumber: 'REF12347', 
    date: new Date('2024-01-17'), 
    source: 'System' 
  },  

  { 
    transactionId: 'SYS_TXN_006', 
    amount: 1500.00,
    referenceNumber: 'REF12345', 
    date: new Date('2024-01-20'), 
    source: 'System' 
  },

  { 
    transactionId: 'SYS_ORPHAN_001', 
    amount: 9999.99, 
    referenceNumber: 'REF_ORPHAN_001', 
    date: new Date('2024-01-25'), 
    source: 'System' 
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);    
    await Record.deleteMany({ source: 'System' });
    await Record.insertMany(systemRecords);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

seed();