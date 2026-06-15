// src/api/client.js
// In local dev, Vite proxies /api -> http://localhost:4000 (see vite.config.js)
// In production, set VITE_API_URL to your deployed backend, e.g. https://inkwell-backend.onrender.com/api
const BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('inkwell_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

// Auth
export const api = {
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login:    (body) => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
    me:       ()     => request('/auth/me'),
    updateMe: (body) => request('/auth/me', { method: 'PATCH', body: JSON.stringify(body) }),
  },
  posts: {
    list:   (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/posts${qs ? '?' + qs : ''}`);
    },
    get:    (slug)        => request(`/posts/${slug}`),
    create: (body)        => request('/posts', { method: 'POST', body: JSON.stringify(body) }),
    update: (slug, body)  => request(`/posts/${slug}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (slug)        => request(`/posts/${slug}`, { method: 'DELETE' }),
    tags:   ()            => request('/posts/tags'),
  },
  comments: {
    add:    (slug, body) => request(`/posts/${slug}/comments`, { method: 'POST', body: JSON.stringify(body) }),
    delete: (id)         => request(`/comments/${id}`, { method: 'DELETE' }),
    update: (id, body)   => request(`/comments/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },
  users: {
    profile: (username) => request(`/users/${username}`),
  },
};
