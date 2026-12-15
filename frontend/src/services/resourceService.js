import { api } from './api.js';

// params example: { q: 'sql', subject: 'dbms', type: 'notes', source: 'all', sort: 'recent', saved: true, limit: 5 }
export const getResources = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== 'all'));
  return api('/resources?' + new URLSearchParams(clean));
};
