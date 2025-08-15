// API configuration for different environments
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const apiConfig = {
  baseURL: API_BASE_URL,
  endpoints: {
    codes: {
      create: '/api/codes/create',
      redeem: '/api/codes/redeem',
      completeOnboarding: '/api/codes/complete-onboarding',
      status: '/api/codes/status'
    },
    stripe: {
      createConnectAccount: '/api/stripe/create-connect-account',
      accountStatus: '/api/stripe/account-status'
    },
    admin: {
      stats: '/api/admin/stats',
      codes: '/api/admin/codes',
      transactions: '/api/admin/transactions',
      auditLogs: '/api/admin/audit-logs',
      users: '/api/admin/users'
    }
  }
};

// Helper function to make API calls
export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const response = await fetch(url, {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API call failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

export default apiConfig;

