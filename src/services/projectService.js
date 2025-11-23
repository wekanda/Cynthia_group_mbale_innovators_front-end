import axios from 'axios';

// Use network IP for mobile access, fallback to localhost for development
const API_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:5000/api/projects'
  : `http://${window.location.hostname}:5000/api/projects`;

/**
 * @desc    Create a new project
 * @param   {FormData|object} projectData - FormData with project data and file, or plain object
 * @returns {Promise<object>} The created project data
 */
export const createProject = async (projectData) => {
  const config = projectData instanceof FormData
    ? { headers: { 'Content-Type': 'multipart/form-data' } }
    : {};

  const response = await axios.post(API_URL, projectData, config);
  return response.data;
};

/**
 * @desc    Get all projects (for supervisors)
 * @returns {Promise<Array>} A list of all projects
 */
export const getAllProjects = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

/**
 * @desc    Get public approved projects
 * @returns {Promise<Array>} A list of approved projects
 */
export const getPublicProjects = async () => {
  const response = await axios.get(`${API_URL}/public`);
  return response.data;
};

/**
 * @desc    Get user's projects
 * @returns {Promise<Array>} A list of user's projects
 */
export const getMyProjects = async () => {
  const response = await axios.get(`${API_URL}/myprojects`);
  return response.data;
};

/**
 * @desc    Get a single project by ID
 * @param   {string} id - Project ID
 * @returns {Promise<object>} The project data
 */
export const getProjectById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

/**
 * @desc    Update a project
 * @param   {string} id - Project ID
 * @param   {object} projectData - Updated project data
 * @returns {Promise<object>} The updated project data
 */
export const updateProject = async (id, projectData) => {
  const response = await axios.put(`${API_URL}/${id}`, projectData);
  return response.data;
};

/**
 * @desc    Approve a project
 * @param   {string} id - Project ID
 * @returns {Promise<object>} The approved project data
 */
export const approveProject = async (id) => {
  const response = await axios.put(`${API_URL}/${id}/approve`);
  return response.data;
};

/**
 * @desc    Reject a project
 * @param   {string} id - Project ID
 * @returns {Promise<object>} The rejected project data
 */
export const rejectProject = async (id) => {
  const response = await axios.put(`${API_URL}/${id}/reject`);
  return response.data;
};

/**
 * @desc    Add a comment to a project
 * @param   {string} id - Project ID
 * @param   {string} text - Comment text
 * @returns {Promise<object>} The new comment data
 */
export const addComment = async (id, text) => {
  const response = await axios.post(`${API_URL}/${id}/comments`, { text });
  return response.data;
};

/**
 * @desc    Get analytics data
 * @returns {Promise<object>} Analytics data
 */
export const getAnalytics = async () => {
  const response = await axios.get(`${API_URL}/analytics`);
  return response.data;
};