# ReconcileHub

Smart Reconciliation & Audit System

A full-stack MERN application for automated transaction reconciliation with comprehensive audit trails and role-based access control.

Live Demo: 
Frontend: https://smart-reconciliation-audit-system-1-og63.onrender.com
Backend API: https://smart-reconciliation-audit-system-1enx.onrender.com

Tech Stack

- Frontend: React with React Router
- Backend: Node.js with Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT-based authentication
- File Processing: Multer for uploads, CSV-Parser for parsing

Project Summary

ReconcileHub is a smart reconciliation platform designed to automate the comparison of uploaded transaction data against system records, detect mismatches and duplicates, and maintain an immutable audit trail for all data changes. The system focuses on role-based access control, asynchronous processing, and traceability to support real-world financial reconciliation workflows.

Key Highlights

- Implemented JWT-based authentication with three user roles: Admin, Analyst and Viewer
- Enforced role-based access control on both frontend routes and backend APIs
- Built a reconciliation dashboard displaying total, matched, unmatched and duplicate records with reconciliation accuracy
- Added a pie chart to visualize reconciliation status distribution
- Implemented auto-refresh of dashboard data every 5 seconds
- Enabled CSV file upload with preview of the first 20 rows before processing
- Implemented column mapping for mandatory fields: Transaction ID, Amount, Reference Number and Date
- Built non-blocking and asynchronous file processing with upload status tracking
- Implemented exact, partial, duplicate and unmatched reconciliation logic with confidence scoring
- Tracked mismatched fields for partial matches
- Implemented immutable audit logs capturing action type, user, old value, new value, source and timestamp
- Added manual record correction with automatic audit logging
- Designed separate collections for users, records, reconciliation results, upload jobs and audit logs
- Implemented database indexes for frequently queried fields
- Enforced viewers as read-only users

How to Run Locally

1. Clone the repository
   git clone https://github.com/Harini-2202-S/Smart-Reconciliation-Audit-System.git
   cd smart-recon-audit-sys

2. Install backend dependencies
   cd backend
   npm install

3. Configure environment variables
   Create a .env file inside the backend directory and add

        MONGODB_URI=mongodb://localhost:27017/reconcilehub
        JWT_SECRET=your_secret_key_here
        PORT=5000

4. Seed system records
   node seed.js

5. Start the backend server
   node server.js

6. Install frontend dependencies and start the client
   cd ../frontend
   npm install
   npm start

The application will run at [http://localhost:3000](http://localhost:3000)

Implemented Features

- JWT-based user authentication
- Three user roles: Admin, Analyst and Viewer
- Role-based route and API protection
- CSV file upload with preview
- Column mapping for required transaction fields
- Asynchronous and non-blocking file processing
- Upload status tracking
- Reconciliation logic for exact, partial, duplicate and unmatched records
- Confidence scoring for reconciliation results
- Dashboard with summary statistics and chart
- Auto-refreshing dashboard data
- Manual record correction
- Immutable audit trail for all data operations
- Database indexing for performance

Known Limitations

- Only CSV file uploads are supported
- No reuse of reconciliation results for unchanged data
- No visual reconciliation comparison view
- No visual audit timeline component
