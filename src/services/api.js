// src/services/api.js
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

// Add token to requests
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/update-password', data)
};

// User API
export const userAPI = {
  getAllUsers: (params) => api.get('/users', { params }),
  getUserById: (userId) => api.get(`/users/${userId}`),
  updateProfile: (userId, data) => api.put(`/users/${userId}`, data),
  deleteUser: (userId) => api.delete(`/users/${userId}`),
  getUserReviews: (userId, params) => api.get(`/users/${userId}/reviews`, { params }),
  getUserBookmarks: (userId, params) => api.get(`/users/${userId}/bookmarks`, { params }),
  getUserFollowers: (userId, params) => api.get(`/users/${userId}/followers`, { params }),
  getUserFollowing: (userId, params) => api.get(`/users/${userId}/following`, { params })
};

// Movie API
export const movieAPI = {
  searchMovies: (params) => api.get('/movies/search', { params }),
  getMovieDetails: (tmdbId) => api.get(`/movies/${tmdbId}`),
  getPopular: (params) => api.get('/movies/popular', { params }),
  getTopRated: (params) => api.get('/movies/top-rated', { params }),
  getNowPlaying: (params) => api.get('/movies/now-playing', { params }),
  getUpcoming: (params) => api.get('/movies/upcoming', { params }),
  getGenres: () => api.get('/movies/genres'),
  discoverByGenre: (genreId, params) => api.get(`/movies/discover/${genreId}`, { params }),
  getTrendingLocal: (params) => api.get('/movies/trending-local', { params })
};

// Review API
export const reviewAPI = {
  getAllReviews: (params) => api.get('/reviews', { params }),
  getReviewById: (reviewId) => api.get(`/reviews/${reviewId}`),
  getMovieReviews: (tmdbId, params) => api.get(`/reviews/movie/${tmdbId}`, { params }),
  createReview: (data) => api.post('/reviews', data),
  updateReview: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`)
};

// Follow API
export const followAPI = {
  followUser: (userId) => api.post(`/follows/${userId}`),
  unfollowUser: (userId) => api.delete(`/follows/${userId}`),
  checkFollowStatus: (userId) => api.get(`/follows/check/${userId}`)
};

// Bookmark API
export const bookmarkAPI = {
  createBookmark: (data) => api.post('/bookmarks', data),
  getMyBookmarks: (params) => api.get('/bookmarks', { params }),
  removeBookmark: (tmdbId) => api.delete(`/bookmarks/${tmdbId}`),
  checkBookmarkStatus: (tmdbId) => api.get(`/bookmarks/check/${tmdbId}`),
  updateBookmark: (tmdbId, data) => api.put(`/bookmarks/${tmdbId}`, data)
};

// Like API
export const likeAPI = {
  likeReview: (reviewId) => api.post(`/likes/${reviewId}`),
  unlikeReview: (reviewId) => api.delete(`/likes/${reviewId}`),
  checkLikeStatus: (reviewId) => api.get(`/likes/check/${reviewId}`),
  getReviewLikes: (reviewId, params) => api.get(`/likes/review/${reviewId}`, { params })
};

export default api;