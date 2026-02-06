import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { RotateCcw, FileText } from 'lucide-react';
import Navbar from './Navbar';
import API_URL from '../config'; 
import './Dashboard.css';

function Dashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    
    try {
      const timestamp = Date.now();
      const [statsRes, uploadsRes] = await Promise.all([
        axios.get(`${API_URL}/api/data/dashboard?_=${timestamp}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/api/data/uploads?_=${timestamp}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      
      setStats(statsRes.data);
      setUploads(uploadsRes.data);
      if (loading) setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      if (loading) setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Navbar user={user} onLogout={onLogout} />
        <div className="loading-container">Loading...</div>
      </div>
    );
  }

  const chartData = stats && stats.total > 0 ? [
    { name: 'Matched', value: stats.matched, color: '#2D2D2D' },
    { name: 'Partially Matched', value: stats.partiallyMatched, color: '#787878' },
    { name: 'Unmatched', value: stats.unmatched, color: '#1A1A1A' },
    { name: 'Duplicates', value: stats.duplicates, color: '#A8A8A8' }
  ].filter(item => item.value > 0) : [];

  return (
    <div className="dashboard-container">
      <Navbar user={user} onLogout={onLogout} />

      <main className="main-content">
        <header className="header">
          <h2 className="header-title">Dashboard</h2>
        </header>

        {stats && (
          <div className="stats-container">
            <div className="stat-card stat-dark">
              <p className="stat-label">Total Records</p>
              <h3 className="stat-value">{stats.total || 0}</h3>
            </div>

            <div className="stat-card">
              <p className="stat-label">Matched</p>
              <h3 className="stat-value">{stats.matched || 0}</h3>
            </div>

            <div className="stat-card">
              <p className="stat-label">Unmatched</p>
              <h3 className="stat-value">{stats.unmatched || 0}</h3>
            </div>

            <div className="stat-card">
              <p className="stat-label">Duplicates</p>
              <h3 className="stat-value">{stats.duplicates || 0}</h3>
            </div>

            <div className="stat-card stat-accuracy">
              <p className="stat-label">Accuracy</p>
              <h3 className="stat-value">{stats.accuracy || 0}%</h3>
            </div>
          </div>
        )}

        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Match Distribution</h3>
            <button onClick={fetchData} className="refresh-button">
              <RotateCcw size={16} />
            </button>
          </div>
          
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  isAnimationActive={false}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No data yet. Upload a file to get started!</div>
          )}
        </div>

        <div className="table-card">
          <div className="table-header">
            <h3 className="table-title">Recent Uploads</h3>
            <button onClick={fetchData} className="refresh-button">
              <RotateCcw size={18} />
            </button>
          </div>
          
          <div className="table-wrapper">
            {uploads.length > 0 ? (
              <table className="uploads-table">
                <thead>
                  <tr>
                    <th>File Name</th>
                    <th>Upload Date</th>
                    <th>Total Records</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {uploads.map(upload => (
                    <tr key={upload._id}>
                      <td>
                        <div className="file-cell">
                          <FileText size={18} />
                          <span className="file-name">{upload.fileName}</span>
                        </div>
                      </td>
                      <td>{new Date(upload.createdAt).toLocaleString()}</td>
                      <td>{upload.totalRecords || 0} records</td>
                      <td>
                        <span className={`status-badge status-${upload.status.toLowerCase()}`}>
                          {upload.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">No uploads yet</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;