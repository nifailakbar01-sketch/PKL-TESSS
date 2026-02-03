import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Task Management Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user.name} ({user.role})</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button onClick={() => handleNavigation('/tasks')} className="nav-btn">
          📋 Tasks
        </button>
        {user.role === 'GURU' && (
          <button onClick={() => handleNavigation('/users')} className="nav-btn">
            👥 Manage Users
          </button>
        )}
      </nav>

      <main className="dashboard-main">
        <div className="welcome-section">
          <h2>Welcome to Task Management System</h2>
          <p>Role: <strong>{user.role === 'GURU' ? 'Teacher' : 'Student'}</strong></p>
          
          {user.role === 'GURU' ? (
            <div className="role-info">
              <h3>You have full access to:</h3>
              <ul>
                <li>View all tasks</li>
                <li>Create new tasks</li>
                <li>Edit and delete tasks</li>
                <li>Update task status</li>
                <li>Manage users</li>
              </ul>
            </div>
          ) : (
            <div className="role-info">
              <h3>You can:</h3>
              <ul>
                <li>View all tasks</li>
                <li>Update task status</li>
              </ul>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
