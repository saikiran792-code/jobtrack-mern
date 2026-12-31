import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 15000,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('jobtrack_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && sessionStorage.getItem('jobtrack_token')) {
      sessionStorage.removeItem('jobtrack_token')
      window.dispatchEvent(new Event('jobtrack:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error.response) return 'Unable to reach JobTrack. Check that the API is running and try again.'
  const issues = error.response.data?.errors
  if (Array.isArray(issues) && issues.length) return issues.map((issue) => issue.message).join(' ')
  return error.response.data?.message || fallback
}

export default api
