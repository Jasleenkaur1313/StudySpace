// Real authentication: talks to the Express + MongoDB backend.
// The JWT lives in an httpOnly cookie that the server sets, so we never touch the token here.
import { api } from './api.js';

export const authService = {
  me: () => api('/auth/me').then((d) => d.user),
  login: (f) => api('/auth/login', 'POST', { email: f.email, password: f.password, remember: f.remember }).then((d) => d.user),
  register: (f) => api('/auth/register', 'POST', { name: f.name, email: f.email, password: f.password }).then((d) => d.user),
  logout: () => api('/auth/logout', 'POST'),
};
