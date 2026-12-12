import axios from 'axios';

const baseURL = process.env.REACT_APP_API_URL
  ? (process.env.REACT_APP_API_URL.endsWith('/api') ? process.env.REACT_APP_API_URL : `${process.env.REACT_APP_API_URL}/api`)
  : '/api';

const API = axios.create({ baseURL });

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

export const productAPI = {
  getAll: (params) => API.get('/products', { params }),
  getFeatured: () => API.get('/products/featured'),
  getNewArrivals: () => API.get('/products/new-arrivals'),
  getById: (id) => API.get(`/products/${id}`),
  getByCategory: (cat) => API.get(`/products/category/${cat}`),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
};

export const orderAPI = {
  create: (data) => API.post('/orders', data),
  getMyOrders: () => API.get('/orders/my-orders'),
  getById: (id) => API.get(`/orders/${id}`),
  getAll: () => API.get('/orders'),
  updateStatus: (id, data) => API.put(`/orders/${id}/status`, data),
  cancel: (id) => API.put(`/orders/${id}/cancel`),
};

export const reviewAPI = {
  getByProduct: (productId) => API.get(`/reviews/product/${productId}`),
  create: (data) => API.post('/reviews', data),
  delete: (id) => API.delete(`/reviews/${id}`),
};

export const adminAPI = {
  getDashboard: () => API.get('/admin/dashboard'),
  getUsers: () => API.get('/admin/users'),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  seedProducts: () => API.post('/admin/seed'),
};

export const categoryAPI = {
  getAll: () => API.get('/categories'),
};

// Cloudinary Upload API
export const uploadAPI = {
  // Upload single product image
  uploadProductImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return API.post('/upload/product-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  // Upload multiple product images
  uploadProductImages: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return API.post('/upload/product-images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  // Upload user avatar
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return API.post('/upload/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  // Delete image
  deleteImage: (public_id) => API.delete('/upload/image', { data: { public_id } }),
};

export default API;
