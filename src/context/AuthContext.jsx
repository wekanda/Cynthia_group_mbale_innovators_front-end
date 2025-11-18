// In your frontend's src/context/AuthContext.jsx

import React, { createContext, useReducer, useEffect, useContext } from 'react';
import authReducer from './authReducer';
// We need the register function from our service
import { login, register, getMe } from '../services/authService';
import setAuthToken from '../utils/setAuthToken';

// Initial state
const initialState = {
  token: localStorage.getItem('token'),
  isAuthenticated: null,
  loading: true,
  user: null,
};

// Create context
export const AuthContext = createContext(initialState);

// Custom hook for easy consumption
export const useAuth = () => {
  return useContext(AuthContext);
};

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      loadUser();
    } else {
      dispatch({ type: 'AUTH_ERROR' });
    }
  }, []);

  const loadUser = async () => {
    try {
      const userData = await getMe();
      dispatch({ type: 'USER_LOADED', payload: userData });
    } catch (err) {
      console.error('Failed to load user, token might be invalid.', err);
      dispatch({ type: 'AUTH_ERROR' });
    }
  };

  // Login User
  const loginUser = async (formData) => {
    try {
      const { token } = await login(formData);
      dispatch({ type: 'LOGIN_SUCCESS', payload: { token } });
      setAuthToken(token);
      await loadUser();
    } catch (err) {
      console.error('Login failed.', err);
      dispatch({ type: 'LOGIN_FAIL' });
      // Propagate error to be caught in the component
      throw err;
    }
  };

  // Register User - THIS FUNCTION WAS MISSING
  const registerUser = async (formData) => {
    try {
      const { token } = await register(formData);
      dispatch({ type: 'REGISTER_SUCCESS', payload: { token } });
      setAuthToken(token);
      await loadUser();
    } catch (err) {
      console.error('Registration failed.', err);
      dispatch({ type: 'REGISTER_FAIL' });
      // Propagate error to be caught in the component
      throw err;
    }
  };

  // Logout user
  const logout = () => {
    setAuthToken(null);
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        // Expose functions with the names the components expect
        login: loginUser,
        register: registerUser,
        logout,
        loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
