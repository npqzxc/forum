/**
 * API 请求服务
 * 统一管理所有 HTTP 请求，使用 axios 实例
 */
import axios from 'axios';
import { message } from 'antd';

const api = axios.create({
    baseURL: '/api',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 请求拦截器
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('forum_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 响应拦截器
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const { response } = error;
        if (response) {
            const msg = response.data?.detail || '请求失败';
            switch (response.status) {
                case 401:
                    message.error(msg || '请先登录');
                    if (localStorage.getItem('forum_token')) {
                        localStorage.removeItem('forum_token');
                        localStorage.removeItem('forum_user');
                    }
                    break;
                case 403:
                    message.error(msg || '没有权限');
                    break;
                case 404:
                    message.error(msg || '资源不存在');
                    break;
                case 422:
                    message.error('请求参数错误');
                    break;
                default:
                    message.error(msg);
            }
        } else {
            message.error('网络连接失败，请检查网络');
        }
        return Promise.reject(error);
    }
);

// ===== 认证 API =====
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    updateMe: (data) => api.put('/auth/me', data),
};

// ===== 版块 API =====
export const categoryAPI = {
    list: () => api.get('/categories'),
    get: (id) => api.get(`/categories/${id}`),
};

// ===== 帖子 API =====
export const postAPI = {
    list: (params) => api.get('/posts', { params }),
    hot: (limit = 10) => api.get('/posts/hot', { params: { limit } }),
    get: (id) => api.get(`/posts/${id}`),
    create: (data) => api.post('/posts', data),
    update: (id, data) => api.put(`/posts/${id}`, data),
    delete: (id) => api.delete(`/posts/${id}`),
    toggleLike: (id) => api.post(`/posts/${id}/like`),
};

// ===== 评论 API =====
export const commentAPI = {
    list: (postId, params) => api.get(`/posts/${postId}/comments`, { params }),
    create: (postId, data) => api.post(`/posts/${postId}/comments`, data),
    delete: (postId, commentId) => api.delete(`/posts/${postId}/comments/${commentId}`),
    toggleLike: (postId, commentId) => api.post(`/posts/${postId}/comments/${commentId}/like`),
};

// ===== 系统 API =====
export const systemAPI = {
    health: () => api.get('/health'),
    stats: () => api.get('/stats'),
};

export default api;
