import axios from 'axios';

const setAuthToken = (token) => {
  if (token) {
    // Apply the authorization token to every request if logged in
    axios.defaults.headers.common['x-auth-token'] = token;
  } else {
    // Delete the auth header if logging out or token is invalid
    delete axios.defaults.headers.common['x-auth-token'];
  }
};

export default setAuthToken;
