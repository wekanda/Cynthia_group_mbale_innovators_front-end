import axios from 'axios';

// Create an Axios instance with a base URL.
// Replace 'http://localhost:5000' with your actual backend server address if it's different.
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;

