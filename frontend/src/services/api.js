import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8000/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);
export const createOrder = (plan) => API.post('/subscription/create-order', { plan });
export const verifyPayment = (data) => API.post('/subscription/verify-payment', data);
export const getChatHistory = (roomId) => API.get(`/chat/history/${roomId}`);
