const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}), ...options.headers },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'No se pudo completar la solicitud.');
  return data;
}

export const api = {
  horses: (params = '') => request(`/horses${params}`),
  horse: (id) => request(`/horses/${id}`),
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  create: (data, token) => request('/horses', { method: 'POST', body: JSON.stringify(data), token }),
  update: (id, data, token) => request(`/horses/${id}`, { method: 'PUT', body: JSON.stringify(data), token }),
  remove: (id, token) => request(`/horses/${id}`, { method: 'DELETE', token }),
};
