import React, { createContext, useState, useEffect } from 'react';
import { loginUser, registerUser, setAuthToken } from '../api/auth';
import {
  saveToken,
  getToken,
  removeToken,
} from '../storage/secureStorage'; // uses expo-secure-store

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initialize = async () => {
      const token = await getToken();
      if (token) {
        setAuthToken(token);
        // If your token contains user data (e.g. JWT), decode it here or fetch user
        setUser({}); // You can replace this with actual user info
      }
      setLoading(false);
    };

    initialize();
  }, []);

  const signIn = async (email, password) => {
    setLoading(true);
    const response = await loginUser(email, password);
    if (response) {
      setUser(response.user);
      await saveToken(response.token);
      setAuthToken(response.token);
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const signUp = async (name,surname, email, password) => {
    setLoading(true);
    const res = await registerUser(name, surname,email, password);
    if (res.success) {
   
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const signOut = async () => {
    setLoading(true);
    await removeToken();
    setAuthToken(null);
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signOut,
        signUp,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
