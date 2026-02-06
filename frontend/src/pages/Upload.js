import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';
import API_URL from '../config'; 
import './Upload.css';
  
function Upload({ user, onLogout }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [columns, setColumns] = useState([]);
  const [jobId, setJobId] = useState(null);
  const [columnMapping, setColumnMapping] = useState({
    transactionId: '',
    amount: '',
    referenceNumber: '',
    date: ''
  });
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  if (user.role === 'Viewer') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage('');
  };

  const handleUploadPreview = async (e) => {
  e.preventDefault();

  if (!file) {
    setMessage('Please select a file');
    return;
  }

  console.log('Starting upload...'); 
  setUploading(true);
  setMessage('');

  const formData = new FormData();
  formData.append('file', file);
  
  console.log('FormData created:', file.name); 

  try {
    const token = localStorage.getItem('token');
    console.log('Token:', token ? 'exists' : 'missing'); 
    
    const response = await axios.post(`${API_URL}/api/upload/preview`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    console.log('Upload response:', response.data); 
    
    setPreview(response.data.preview);
    setColumns(response.data.columns);
    setJobId(response.data.jobId);
    setStep(2);
  } catch (error) {
    console.error('Upload error details:', error.response?.data, error.message); 
    setMessage(error.response?.data?.message || 'Upload failed');
  } finally {
    setUploading(false);
  }
};

  const handleMappingChange = (field, value) => {
    setColumnMapping({ ...columnMapping, [field]: value });
  };

  const handleSubmitMapping = async () => {
    if (!columnMapping.transactionId || !columnMapping.amount ||
      !columnMapping.referenceNumber || !columnMapping.date) {
      setMessage('Please map all required fields');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/upload/process`,
        { jobId, columnMapping },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage('Processing started! Redirecting to dashboard...');

      // Redirect to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Processing failed');
      setUploading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setFile(null);
    setPreview([]);
    setColumns([]);
    setJobId(null);
    setColumnMapping({ transactionId: '', amount: '', referenceNumber: '', date: '' });
    setMessage('');

    const fileInput = document.getElementById('file-input');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar user={user} onLogout={onLogout} />

      <div className="main-content">
        <header className="header">
          <h2 className="header-title">Upload File</h2>
        </header>

        {step === 1 && (
          <div className="upload-container">
            <div className="upload-icon-large"></div>
            <h2 className="upload-title">Upload Transaction File</h2>
            <p className="upload-description">
              Upload a CSV file with transaction data for reconciliation
            </p>

            <form onSubmit={handleUploadPreview} className="upload-form">
              <div className="file-drop-zone">
                <input
                  id="file-input"
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="file-input"
                />
                <label htmlFor="file-input" className="file-label">
                  {file ? (
                    <>
                      <span className="file-icon"></span>
                      <span className="file-name-display">{file.name}</span>
                    </>
                  ) : (
                    <>
                      <span className="upload-prompt">Click to select file</span>
                      <span className="file-hint">CSV files only</span>
                    </>
                  )}
                </label>
              </div>

              {message && (
                <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
                  {message}
                </div>
              )}

              <button type="submit" className="upload-btn" disabled={!file || uploading}>
                {uploading ? 'Uploading...' : 'Proceed to Mapping'}
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="mapping-container">
            <h2 className="mapping-title">Map Columns</h2>
            <p className="upload-description">Map your file columns to system fields</p>

            <div className="mapping-grid">
              <div className="mapping-field">
                <label>Transaction ID *</label>
                <select
                  value={columnMapping.transactionId}
                  onChange={(e) => handleMappingChange('transactionId', e.target.value)}
                >
                  <option value="">Select column...</option>
                  {columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              <div className="mapping-field">
                <label>Amount *</label>
                <select
                  value={columnMapping.amount}
                  onChange={(e) => handleMappingChange('amount', e.target.value)}
                >
                  <option value="">Select column...</option>
                  {columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              <div className="mapping-field">
                <label>Reference Number *</label>
                <select
                  value={columnMapping.referenceNumber}
                  onChange={(e) => handleMappingChange('referenceNumber', e.target.value)}
                >
                  <option value="">Select column...</option>
                  {columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              <div className="mapping-field">
                <label>Date *</label>
                <select
                  value={columnMapping.date}
                  onChange={(e) => handleMappingChange('date', e.target.value)}
                >
                  <option value="">Select column...</option>
                  {columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="preview-section">
              <h3>Preview (First 20 Rows)</h3>
              <div className="preview-table-container">
                <table className="preview-table">
                  <thead>
                    <tr>
                      {columns.map(col => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, idx) => (
                      <tr key={idx}>
                        {columns.map(col => (
                          <td key={col}>{row[col]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {message && (
              <div className={`message ${message.includes('success') || message.includes('Redirecting') ? 'success' : 'error'}`}>
                {message}
              </div>
            )} 

            <div className="button-group">
              <button onClick={resetForm} className="btn-secondary" disabled={uploading}>Cancel</button>
              <button onClick={handleSubmitMapping} className="upload-btn" disabled={uploading}>
                {uploading ? 'Processing...' : 'Submit & Process'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Upload;