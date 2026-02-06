import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Upload,
  LogOut
} from 'lucide-react';
import "./Navbar.css";

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="sidebar">
      {/* Sidebar Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-box"></div>
        </div>
        <h1 className="sidebar-title">ReconcileHub</h1>
      </div>

      {/* Main Navigation */}
      <nav className="sidebar-nav">
        <Link 
          to="/dashboard" 
          className={`sidebar-link ${isActive('/dashboard') ? 'active' : ''}`}
        >
          <div className="sidebar-link-content">
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </div>
        </Link>

        <Link 
          to="/upload" 
          className={`sidebar-link ${isActive('/upload') ? 'active' : ''}`}
        >
          <div className="sidebar-link-content">
            <Upload size={20} />
            <span>Upload</span>
          </div>
        </Link>
      </nav>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-bottom">
          <button onClick={onLogout} className="sidebar-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}>
            <div className="sidebar-link-content">
              <LogOut size={20} />
              <span>Log out</span>
            </div>
          </button>
        </div>

        {/* User Info */}
        {user && (
          <div className="sidebar-user-info">
            <div className="user-avatar-small">{user.name[0]}</div>
            <div className="user-details">
              <div className="user-name">{user.name}</div>
              <div className="user-role">{user.role}</div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Navbar;