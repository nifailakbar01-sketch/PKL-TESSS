import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import UserList from './components/UserList';
import './styles/App.css';

function App() {
  const isAuthenticated = () => {
    return !!localStorage.getItem('token');
  };

  const PrivateRoute = ({ component }) => {
    return isAuthenticated() ? component : <Navigate to="/" />;
  };

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<PrivateRoute component={<Dashboard />} />} />
          <Route path="/tasks" element={<PrivateRoute component={<TaskList />} />} />
          <Route path="/users" element={<PrivateRoute component={<UserList />} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
