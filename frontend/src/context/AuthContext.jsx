import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('wc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [workerProfile, setWorkerProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('wc_token') || '');
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('wc_token')));

  const saveSession = useCallback((nextToken, nextUser, nextWorkerProfile = null) => {
    localStorage.setItem('wc_token', nextToken);
    localStorage.setItem('wc_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
    setWorkerProfile(nextWorkerProfile);
    connectSocket(nextToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('wc_token');
    localStorage.removeItem('wc_user');
    setToken('');
    setUser(null);
    setWorkerProfile(null);
    disconnectSocket();
  }, []);

  const refreshMe = useCallback(async () => {
    const activeToken = localStorage.getItem('wc_token');
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
      setWorkerProfile(data.data.workerProfile || null);
      localStorage.setItem('wc_user', JSON.stringify(data.data.user));
      connectSocket(activeToken);
      return data.data;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshMe();
    const handleUnauthorized = () => logout();
    window.addEventListener('wc:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('wc:unauthorized', handleUnauthorized);
  }, [refreshMe, logout]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data.data.token, data.data.user, data.data.workerProfile);
    return data.data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data.data.token, data.data.user, data.data.workerProfile);
    return data.data;
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('wc_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        workerProfile,
        setWorkerProfile,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshMe,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
