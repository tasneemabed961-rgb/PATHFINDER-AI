const API_BASE = 'http://localhost:5000/api';

function authHeaders(json = true) {
  const token = localStorage.getItem('pathfinder_token');
  const headers = {};
  if (json) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function apiRequest(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...authHeaders(!isFormData),
    ...(options.headers || {})
  };
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Request failed');
  }
  return data;
}

// ==========================================
// 1. Auth & User
// ==========================================
export const signupApi = (payload) =>
  apiRequest('/auth/signup', { method: 'POST', body: JSON.stringify(payload) });

export const loginApi = (payload) =>
  apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });

export const signupUserApi = signupApi;
export const registerUserApi = signupApi;
export const loginUserApi = loginApi;

// ==========================================
// 2. Profile & Settings
// ==========================================
export const getProfileApi = () => apiRequest('/profile');

export const updateProfileApi = (payload) =>
  apiRequest('/profile', { method: 'PUT', body: JSON.stringify(payload) });

export const saveProfileApi = updateProfileApi;

export const uploadProfileFileApi = (formData) =>
  apiRequest('/profile/upload', { method: 'POST', body: formData });

export const uploadDocumentApi = uploadProfileFileApi;
export const uploadAvatarApi = uploadProfileFileApi;

export const updateSettingsApi = (payload) =>
  apiRequest('/profile/settings', { method: 'PUT', body: JSON.stringify(payload) });

export const saveSettingsApi = updateSettingsApi;

export const changePasswordApi = (payload) =>
  apiRequest('/profile/password', { method: 'PUT', body: JSON.stringify(payload) });

export const deleteAccountApi = () =>
  apiRequest('/profile', { method: 'DELETE' });

// ==========================================
// 3. Dashboard, Micro-Missions & Active Time
// ==========================================
export const getDashboardApi = () => apiRequest('/dashboard');

export const completeMissionApi = (payload) =>
  apiRequest('/dashboard/mission', { method: 'POST', body: JSON.stringify(payload) });

export const submitMissionApi = completeMissionApi;

export const simulateSkillApi = (payload) =>
  apiRequest('/dashboard/simulate-skill', { method: 'POST', body: JSON.stringify(payload) });

export const trackActiveTimeApi = (payload) =>
  apiRequest('/dashboard/active-time', { method: 'POST', body: JSON.stringify(payload) });

export const updateActiveTimeApi = trackActiveTimeApi;

// ==========================================
// 4. Skill Testing & Assessments
// ==========================================
export const getAssessmentsApi = () => apiRequest('/assessments');
export const getSkillTestsApi = getAssessmentsApi;

export const submitAssessmentApi = (payload) =>
  apiRequest('/assessments/submit', { method: 'POST', body: JSON.stringify(payload) });

export const saveAssessmentApi = submitAssessmentApi;
export const saveSkillTestApi = submitAssessmentApi;

// ==========================================
// 5. AI Interview Simulator
// ==========================================
export const getInterviewsApi = () => apiRequest('/interviews');
export const getInterviewHistoryApi = getInterviewsApi;

export const submitInterviewApi = (payload) =>
  apiRequest('/interviews/submit', { method: 'POST', body: JSON.stringify(payload) });

export const saveInterviewApi = submitInterviewApi;
export const evaluateInterviewApi = submitInterviewApi;

// ==========================================
// 6. Interactive Skill Tree
// ==========================================
export const getSkillTreeApi = () => apiRequest('/skilltree');

export const unlockSkillNodeApi = (payload) =>
  apiRequest('/skilltree/unlock', { method: 'POST', body: JSON.stringify(payload) });

export const updateSkillNodeApi = unlockSkillNodeApi;
export const saveSkillTreeApi = unlockSkillNodeApi;

// ==========================================
// 7. 7-Day Learning Roadmap
// ==========================================
export const getRoadmapApi = () => apiRequest('/learning');
export const getLearningRoadmapApi = getRoadmapApi;

export const saveRoadmapApi = (payload) =>
  apiRequest('/learning', { method: 'POST', body: JSON.stringify(payload) });

export const updateRoadmapApi = saveRoadmapApi;
export const saveLearningRoadmapApi = saveRoadmapApi;

export const toggleRoadmapTaskApi = (payload) =>
  apiRequest('/learning/toggle', { method: 'POST', body: JSON.stringify(payload) });

export const completeRoadmapTaskApi = toggleRoadmapTaskApi;

// ==========================================
// 8. Career Path Simulator
// ==========================================
export const getCareersApi = () => apiRequest('/careers');
export const getCareerPathsApi = getCareersApi;

export const saveCareerChoiceApi = (payload) =>
  apiRequest('/careers', { method: 'POST', body: JSON.stringify(payload) });

export const selectCareerApi = saveCareerChoiceApi;

// ==========================================
// 9. Smart Job Matching
// ==========================================
export const getJobsApi = () => apiRequest('/jobs');
export const getJobMatchesApi = getJobsApi;

export const applyJobApi = (payload) =>
  apiRequest('/jobs/apply', { method: 'POST', body: JSON.stringify(payload) });

export const saveJobApplicationApi = applyJobApi;
export const updateJobStatusApi = applyJobApi;

// ==========================================
// 10. Verified Digital Portfolio
// ==========================================
export const getPortfolioApi = () => apiRequest('/portfolio');

export const savePortfolioApi = (payload) =>
  apiRequest('/portfolio', { method: 'PUT', body: JSON.stringify(payload) });

export const updatePortfolioApi = savePortfolioApi;

export const getPublicPortfolioApi = (slug) =>
  apiRequest(`/portfolio/public/${slug}`);

// ==========================================
// 11. Smart Notifications
// ==========================================
export const getNotificationsApi = () => apiRequest('/notifications');

export const markNotificationReadApi = (id) =>
  apiRequest(`/notifications/${id}/read`, { method: 'PUT' });

export const markAllNotificationsReadApi = () =>
  apiRequest('/notifications/read-all', { method: 'PUT' });

// ==========================================
// 12. Admin Control Center
// ==========================================
export const getAdminOverviewApi = () => apiRequest('/admin/overview');

export const updateAdminUserRoleApi = (userId, role) =>
  apiRequest(`/admin/users/${userId}/role`, {
    method: 'PUT',
    body: JSON.stringify({ role })
  });

export const publishAdminCatalogApi = (payload) =>
  apiRequest('/admin/catalog', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

export const deleteAdminCatalogApi = (itemId) =>
  apiRequest(`/admin/catalog/${itemId}`, { method: 'DELETE' });