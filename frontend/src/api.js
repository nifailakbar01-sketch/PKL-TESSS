import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Create axios instance with base config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => 
    apiClient.post('/auth/login', { email, password })
};

// Users API
export const usersAPI = {
  getAll: () => apiClient.get('/users'),
  create: (userData) => apiClient.post('/users', userData),
  update: (id, userData) => apiClient.put(`/users/${id}`, userData),
  delete: (id) => apiClient.delete(`/users/${id}`)
};

// Tasks API
export const tasksAPI = {
  getAll: () => apiClient.get('/tasks'),
  create: (taskData) => apiClient.post('/tasks', taskData),
  update: (id, taskData) => apiClient.put(`/tasks/${id}`, taskData),
  updateStatus: (id, status) => apiClient.patch(`/tasks/${id}/status`, { status }),
  delete: (id) => apiClient.delete(`/tasks/${id}`)
};

export default apiClient;
