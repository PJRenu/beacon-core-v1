import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: API_BASE, timeout: 30000 });

export const sendMessage = async (query, sessionId, userProfile = null) => {
  const { data } = await api.post('/chat', { query, session_id: sessionId, user_profile: userProfile });
  return data;
};

export const getSchemes = async () => {
  const { data } = await api.get('/schemes');
  return data;
};

export const getSchemeDetails = async (schemeId) => {
  const { data } = await api.get(`/schemes/${schemeId}`);
  return data;
};

export const checkEligibility = async (schemeId, { age, income, location }) => {
  const { data } = await api.post('/eligibility-check', { scheme_id: schemeId, age, income, location });
  return data;
};

export const getHealth = async () => {
  const { data } = await api.get('/health');
  return data;
};

export const clearSession = async (sessionId) => {
  const { data } = await api.delete(`/session/${sessionId}`);
  return data;
};
