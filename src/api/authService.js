import apiClient from './apiClient';

const register = (name, email, password, role) => {
  return apiClient.post('/auth/register', { name, email, password, role });
};

const login = (email, password) => {
  return apiClient.post('/auth/login', { email, password });
};

const getMe = () => {
  return apiClient.get('/auth/me');
};

export default {
  register,
  login,
  getMe,
};