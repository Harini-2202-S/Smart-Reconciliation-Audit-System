import React, { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, User, Shield } from 'lucide-react';
import './Login.css';

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Viewer'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const response = await axios.post(`http://localhost:5000/api${endpoint}`, formData);
      
      onLogin(response.data.user);
      localStorage.setItem('token', response.data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError('');
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'Viewer'
    });
  };

  return (
    <div className="auth-container">
      {/* Left Side */}
      <div className="auth-left">
        <div className="auth-branding">
          <div className="brand-logo">
            <h1 className="brand-name">ReconcileHub</h1>
          </div>
          
          <div className="brand-content">
            <h2 className="brand-title">
              Streamline Your Financial Reconciliation
            </h2>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-header">
            <h2 className="auth-title">
              {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
          </div>

          {error && (
            <div className="error-alert">
              <div className="error-icon">!</div>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-wrapper">
                  <User className="input-icon" size={18} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className="form-input"
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-wrapper">
                <Mail className="input-icon" size={18} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={18} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="form-input"
                  minLength={6}
                />
              </div>
            </div>

            {isRegister && (
              <div className="form-group">
                <label className="form-label">Role</label>
                <div className="input-wrapper">
                  <Shield className="input-icon" size={18} />
                  <select 
                    name="role" 
                    value={formData.role} 
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="Viewer">Viewer - View only access</option>
                    <option value="Analyst">Analyst - View and analyze</option>
                    <option value="Admin">Admin - Full access</option>
                  </select>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span className="loading-text">
                  {isRegister ? 'Creating Account...' : 'Signing In...'}
                </span>
              ) : (
                isRegister ? 'Create Account' : 'Sign In'
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <div className="auth-switch">
            <span className="switch-text">
              {isRegister ? 'Already have an account?' : "Don't have an account?"}
            </span>
            <button onClick={toggleMode} className="switch-btn">
              {isRegister ? 'Sign In' : 'Create Account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;