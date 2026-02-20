import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = async () => {
      try {
        const tokens = authService.getTokens();
        if (tokens?.accessToken) {
          const userData = await authService.getMe();
          if (userData) {
            setUser(userData);
            setIsAuthenticated(true);
          }
        }
      } catch (err) {
        authService.clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (usernameOrEmail, password) => {
    try {
      setError(null);
      setIsLoading(true);

      const { user } = await authService.login(usernameOrEmail, password);

      if (user.role !== 'admin') {
        throw new Error('Access denied. Admin privileges required.');
      }

      setUser(user);
      setIsAuthenticated(true);

      return user;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (err) {
      // Ignore logout errors
    } finally {
      authService.clearTokens();
      setUser(null);
      setIsAuthenticated(false);
      setError(null);
    }
  }, []);

  const refreshAuthToken = useCallback(async () => {
    try {
      const tokens = authService.getTokens();
      if (!tokens?.refreshToken) {
        throw new Error('No refresh token available');
      }

      const { tokens: newTokens } = await authService.refreshToken(tokens.refreshToken);
      return newTokens;
    } catch (err) {
      logout();
      throw err;
    }
  }, [logout]);

  const updateProfile = useCallback(async (profileData) => {
    try {
      setIsLoading(true);
      const updatedUser = await authService.updateProfile(profileData);
      setUser(prev => ({ ...prev, ...updatedUser }));
      return updatedUser;
    } catch (err) {
      setError(err.message || 'Profile update failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      setIsLoading(true);
      await authService.changePassword(currentPassword, newPassword);
    } catch (err) {
      setError(err.message || 'Password change failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const uploadAvatar = useCallback(async (file) => {
    try {
      setIsLoading(true);
      const updatedUser = await authService.uploadAvatar(file);
      setUser(prev => ({ ...prev, ...updatedUser }));
      return updatedUser;
    } catch (err) {
      setError(err.message || 'Avatar upload failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteAvatar = useCallback(async () => {
    try {
      setIsLoading(true);
      const updatedUser = await authService.deleteAvatar();
      setUser(prev => ({ ...prev, ...updatedUser }));
      return updatedUser;
    } catch (err) {
      setError(err.message || 'Avatar deletion failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    return avatarPath.startsWith('http') ? avatarPath : `${API_URL}${avatarPath}`;
  };

  const getInitials = () => {
    const first = user?.firstName?.[0] || '';
    const last = user?.lastName?.[0] || '';
    return (first + last).toUpperCase() || user?.username?.[0]?.toUpperCase() || '?';
  };

  const value = {
    API_URL,
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    refreshAuthToken,
    updateProfile,
    changePassword,
    uploadAvatar,
    deleteAvatar,
    clearError,
    getAvatarUrl,
    getInitials,

  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
