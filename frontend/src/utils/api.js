// ==========================================
// 1. BASE API CONFIGURATION
// ==========================================
// ★ Backend server base URL
const API_BASE_URL = 'http://localhost:5000/api';

// ==========================================
// 2. GENERIC HTTP REQUEST HELPER
// ==========================================
// ★ Attach JWT token automatically and parse JSON responses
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

// ==========================================
// 3. AUTHENTICATION API CALLS
// ==========================================
export const registerUserApi = (payload) =>
  apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

export const loginUserApi = (payload) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

// ==========================================
// 4. PROFILE API CALLS
// ==========================================
export const getProfileApi = () =>
  apiRequest('/profile', {
    method: 'GET'
  });

export const updateProfileApi = (payload) =>
  apiRequest('/profile', {
    method: 'PUT',
    body: JSON.stringify(payload)
  });