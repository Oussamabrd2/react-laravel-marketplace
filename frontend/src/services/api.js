import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => {
    // If a profile image is provided, send multipart/form-data
    if (data && data.image) {
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('email', data.email);
      formData.append('password', data.password);
      if (data.role) formData.append('role', data.role);
      formData.append('image', data.image);
      return api.post('/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/register', data);
  },
  login: (data) => api.post('/login', data),
  logout: () => api.post('/logout'),
};

// Products API
export const productsAPI = {
  getAll: () => api.get('/products'),
  getOne: (id) => api.get(`/products/${id}`),
  create: (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('price', data.price);
    if (data.category) {
      formData.append('category', data.category);
    }
    if (data.image) {
      formData.append('image', data.image);
    }
    return api.post('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  update: (id, data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('price', data.price);
    if (data.category) {
      formData.append('category', data.category);
    }
    if (data.image) {
      formData.append('image', data.image);
    }
    return api.put(`/products/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  delete: (id) => api.delete(`/products/${id}`),
  getMyProducts: () => api.get('/seller/products'),
};

// Profile API
export const profileAPI = {
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/profile/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  uploadCIN: (file) => {
    const formData = new FormData();
    formData.append('cin', file);
    return api.post('/seller/cin', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Conversations / Chat API
export const chatAPI = {
  // Get all conversations for logged-in user
  getConversations: () => api.get('/conversations'),

  // Create (or get existing) conversation between buyer & seller for a product
  createOrGetConversation: (sellerId) =>
    api.post('/conversations', { seller_id: sellerId }),

  // Get messages for a conversation
  getMessages: (conversationId) =>
    api.get(`/conversations/${conversationId}/messages`),

  // Send a message in a conversation
  sendMessage: ({ conversation_id, content }) =>
    api.post('/messages', { conversation_id, content }),
};

export default api;
