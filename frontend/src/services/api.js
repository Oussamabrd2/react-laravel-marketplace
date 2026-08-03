import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => {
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
    formData.append('_method', 'PUT');
    return api.post(`/products/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  delete: (id) => api.delete(`/products/${id}`),
  getMyProducts: () => api.get('/seller/products'),
};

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
};

export const chatAPI = {
  getConversations: () => api.get('/conversations'),

  createOrGetConversation: (sellerId) =>
    api.post('/conversations', { seller_id: sellerId }),

  getMessages: (conversationId) =>
    api.get(`/conversations/${conversationId}/messages`),

  sendMessage: ({ conversation_id, content }) =>
    api.post('/messages', { conversation_id, content }),
};

export default api;
