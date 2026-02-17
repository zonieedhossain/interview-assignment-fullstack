import { Platform } from 'react-native';

const API_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const API_BASE_URL = `http://${API_HOST}:8080/api`;

const request = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type');

    let data;
    if (contentType && contentType.indexOf('application/json') !== -1) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return { data };
  } catch (error) {
    throw error;
  }
};

export const requestMagicLink = async (email: string) => {
  return request('/auth/request', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
};

export const verifyMagicLink = async (token: string) => {
  return request(`/auth/verify?token=${token}`, {
    method: 'GET',
  });
};

export const submitFeedback = async (token: string, content: string) => {
  return request('/feedback', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ content }),
  });
};

export const getOnboardingStatus = async (token: string) => {
  return request('/onboarding/status', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const completeOnboarding = async (token: string) => {
  return request('/onboarding/complete', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({}),
  });
};

export default {
  requestMagicLink,
  verifyMagicLink,
  submitFeedback,
  getOnboardingStatus,
  completeOnboarding
};
