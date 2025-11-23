import axios from 'axios';

// Use network IP for mobile access, fallback to localhost for development
const API_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:5000/api/users'
  : `http://${window.location.hostname}:5000/api/users`;

/**
 * @desc    Get all users
 * @returns {Promise<Array>} A list of all users
 */
export const getAllUsers = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

/**
 * @desc    Update user role
 * @param   {string} id - User ID
 * @param   {string} role - New role
 * @returns {Promise<object>} The updated user data
 */
export const updateUserRole = async (id, role) => {
  const response = await axios.put(`${API_URL}/${id}/role`, { role });
  return response.data;
};