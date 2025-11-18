import axios from 'axios';

// Use network IP for mobile access, fallback to localhost for development
const API_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:5000/api/auth'
  : `http://${window.location.hostname}:5000/api/auth`;

/**
 * @desc    Register a new user
 * @param   {object} userData - { name, email, password, role }
 */
export const register = async (userData) => {
  const response = await axios.post(`${API_URL}/register`, userData);
  return response.data;
};

/**
 * @desc    Login a user
 * @param   {object} userData - { email, password }
 */
export const login = async (userData) => {
  const response = await axios.post(`${API_URL}/login`, userData);
  return response.data;
};

/**
 * @desc    Get current logged-in user's data
 */
export const getMe = async () => {
  // The token is expected to be set in the default headers by setAuthToken.js
  const response = await axios.get(`${API_URL}/me`);
  return response.data;
};

