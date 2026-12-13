import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // مسار نسبي فقط، الـ proxy سيتكفل بالباقي
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
