import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const TOKEN_KEY = 'admin_tokens';

// Token helpers (defined before axios interceptors)
const getTokens = () => {
  try {
    const tokens = localStorage.getItem(TOKEN_KEY);
    return tokens ? JSON.parse(tokens) : null;
  } catch {
    return null;
  }
};

const setTokens = (tokens) => {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
};

const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY);
};

// Create axios instance
const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const tokens = getTokens();
    if (tokens?.accessToken) {
      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

const login = async (usernameOrEmail, password) => {
  const response = await apiClient.post('/auth/login', {
    usernameOrEmail,
    password,
  });

  const { tokens, data } = response.data;

  if (tokens) {
    setTokens(tokens);
  }

  return { tokens, user: data.user };
};

const logout = async () => {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    clearTokens();
  }
};

const getMe = async () => {
  const response = await apiClient.get('/auth/me');
  // Server returns: { status, data: { user } }
  return response.data.data.user;
};

const refreshToken = async (refreshTokenValue) => {
  const response = await apiClient.post('/auth/refresh-token', {
    refreshToken: refreshTokenValue,
  });

  // Server returns: { status, tokens }
  const { tokens } = response.data;

  if (tokens) {
    setTokens(tokens);
  }

  return { tokens };
};

const updateProfile = async (profileData) => {
  const response = await apiClient.patch('/auth/update-profile', profileData);
  // Server returns: { status, data: { user } }
  return response.data.data.user;
};

const changePassword = async (currentPassword, newPassword) => {
  const response = await apiClient.post('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  // Server returns: { status, tokens, data: { user } }
  return response.data;
};

const uploadAvatar = async (file) => {
  const formData = new FormData();
  formData.append('avatar', file);

  const response = await apiClient.post('/auth/upload-avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  // Server returns: { status, data: { user } }
  return response.data.data.user;
};

const deleteAvatar = async () => {
  const response = await apiClient.delete('/auth/avatar');
  // Server returns: { status, data: { user } }
  return response.data.data.user;
};

const authService = {
  getTokens,
  setTokens,
  clearTokens,
  login,
  logout,
  getMe,
  refreshToken,
  updateProfile,
  changePassword,
  uploadAvatar,
  deleteAvatar,
  apiClient,
};

export default authService;
