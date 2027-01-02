import api from './api'

export const authService = {
  async register(fields) {
    return (await api.post('/api/auth/register', fields)).data
  },
  async verifyEmail(fields) {
    return (await api.post('/api/auth/verify-email', fields)).data
  },
  async resendVerification(fields) {
    return (await api.post('/api/auth/resend-verification', fields)).data
  },
  async login(fields) {
    return (await api.post('/api/auth/login', fields)).data
  },
  async me() {
    return (await api.get('/api/auth/me')).data
  },
  async changePassword(fields) {
    return (await api.post('/api/auth/password', fields)).data
  },
  async forgotPassword(fields) {
    return (await api.post('/api/auth/forgot-password', fields)).data
  },
  async resetPassword(fields) {
    return (await api.post('/api/auth/reset-password', fields)).data
  },
  async logout() {
    return api.post('/api/auth/logout')
  },
}
