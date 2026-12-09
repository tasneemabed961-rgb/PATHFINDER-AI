const API_BASE_URL = 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('pathfinder_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Server request failed');
  }

  return data;
}

export const registerUserApi = (payload) =>
  apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) });

export const loginUserApi = (payload) =>
  apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });

export const getProfileApi = () =>
  apiRequest('/profile', { method: 'GET' });

export const updateProfileApi = (payload) =>
  apiRequest('/profile', { method: 'PUT', body: JSON.stringify(payload) });

export const getDashboardApi = () =>
  apiRequest('/dashboard', { method: 'GET' });

export const completeMissionApi = (payload = { xpReward: 15 }) =>
  apiRequest('/dashboard/mission', { method: 'POST', body: JSON.stringify(payload) });

export const trackActiveTimeApi = (minutes = 1) =>
  apiRequest('/dashboard/track-time', {
    method: 'POST',
    body: JSON.stringify({ minutes })
  });

export const simulateSkillApi = (skillName, level = 'Intermediate') =>
  apiRequest('/dashboard/simulate-skill', {
    method: 'POST',
    body: JSON.stringify({ skillName, level })
  });