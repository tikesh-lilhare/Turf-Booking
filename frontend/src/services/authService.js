import api from './api';

export const authService = {
  // Direct Login
  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },
  // OTP Login Step 1: Send OTP
  sendLoginOtp: async (credentials) => {
    return await api.post('/auth/login/send-otp', credentials);
  },
  // OTP Login Step 2: Verify OTP
  verifyLoginOtp: async (phone, otp) => {
    return await api.post('/auth/login/verify-otp', { phone, otp });
  },

  // Direct Registration
  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },
  // OTP Registration Step 1: Send OTP
  sendRegisterOtp: async (userData) => {
    return await api.post('/auth/register/send-otp', userData);
  },
  // OTP Registration Step 2: Verify OTP
  verifyRegisterOtp: async (phone, otp) => {
    return await api.post('/auth/register/verify-otp', { phone, otp });
  }
};
