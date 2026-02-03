import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersAPI } from '../api';
import '../styles/UserList.css';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'MURID'
  });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      if (parsedUser.role !== 'GURU') {
        navigate('/dashboard');
      }
    } else {
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
    if (user && user.role === 'GURU') {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getAll();
      setUsers(response.data.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        name: formData.name,
        email: formData.email,
        role: formData.role
      };

      if (editingId) {
        if (formData.password) {
          data.password = formData.password;
        }
        await usersAPI.update(editingId, data);
      } else {
        if (!formData.password) {
          setError('Password is required for new users');
          return;
        }
        data.password = formData.password;
        await usersAPI.create(data);
      }

      fetchUsers();
      resetForm();
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save user');
    }
  };

  const handleEdit = (userItem) => {
    setFormData({
      name: userItem.name,
      email: userItem.email,
      password: '',
      role: userItem.role
    });
    setEditingId(userItem.id);
    setShowCreateForm(true);
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await usersAPI.delete(userId);
        fetchUsers();
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete user');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'MURID'
    });
    setEditingId(null);
    setShowCreateForm(false);
  };

  if (!user || user.role !== 'GURU') {
    return <div>You do not have permission to access this page</div>;
  }

  return (
    <div className="user-list-container">
      <header className="user-header">
        <h1>Manage Users</h1>
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
      </header>

      {error && <div className="error-message">{error}</div>}

      <button
        onClick={() => setShowCreateForm(!showCreateForm)}
        className="create-user-btn"
      >
        {showCreateForm ? '✕ Cancel' : '+ Create User'}
      </button>

      {showCreateForm && (
        <form onSubmit={handleSubmit} className="user-form">
          <h2>{editingId ? 'Edit User' : 'Create New User'}</h2>

          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password {editingId ? '(Leave empty to keep current)' : '*'}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleInputChange}
              required={!editingId}
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Role *</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
            >
              <option value="GURU">Teacher (GURU)</option>
              <option value="MURID">Student (MURID)</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editingId ? 'Update User' : 'Create User'}
            </button>
            <button type="button" onClick={resetForm} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="loading">Loading users...</div>
      ) : users.length === 0 ? (
        <div className="no-users">No users found</div>
      ) : (
        <div className="users-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(userItem => (
                <tr key={userItem.id}>
                  <td>{userItem.name}</td>
                  <td>{userItem.email}</td>
                  <td>
                    <span className={`role-badge role-${userItem.role.toLowerCase()}`}>
                      {userItem.role === 'GURU' ? 'Teacher' : 'Student'}
                    </span>
                  </td>
                  <td>{new Date(userItem.created_at).toLocaleDateString()}</td>
                  <td className="actions">
                    <button
                      onClick={() => handleEdit(userItem)}
                      className="btn-edit"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(userItem.id)}
                      className="btn-delete"
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
