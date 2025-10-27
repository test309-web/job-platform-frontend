import axios from 'axios';
import API_BASE_URL from '../config/api';

// إنشاء instance مخصصة لـ axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false, // تغيير لـ false لأننا نستخدم token في header
});

// interceptor للطلبات
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('Making request to:', config.url, config.data);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// interceptor للردود
api.interceptors.response.use(
  (response) => {
    console.log('Response received:', response);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => {
    console.log('Registering user:', userData);
    return api.post('/register', userData);
  },
  login: (credentials) => {
    console.log('Logging in with:', credentials);
    return api.post('/login', credentials);
  },
  logout: () => api.post('/logout'),
  getUser: () => api.get('/user'),
};

export const jobsAPI = {
  getAll: (params) => api.get('/jobs', { params }),
  getOne: (id) => api.get(`/jobs/${id}`),
  create: (jobData) => api.post('/jobs', jobData),
  update: (id, jobData) => api.put(`/jobs/${id}`, jobData),
  delete: (id) => api.delete(`/jobs/${id}`),
  getEmployerJobs: () => api.get('/employer/jobs'),
};

export const applicationsAPI = {
  apply: (applicationData) => api.post('/applications', applicationData),
  getMyApplications: () => api.get('/my-applications'),
  getJobApplications: (jobId) => api.get(`/jobs/${jobId}/applications`),
  updateStatus: (id, status) => api.put(`/applications/${id}/status`, { status }),
};

export const adminAPI = {
  dashboard: () => api.get('/admin/dashboard'),
  getUsers: () => api.get('/admin/users'),
  createUser: (userData) => api.post('/admin/users', userData),
  getJobs: () => api.get('/admin/jobs'),
  getApplications: () => api.get('/admin/applications'),
};

export default api;