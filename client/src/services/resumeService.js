import api from './api'

export const resumeService = {
  async getInfo() {
    return (await api.get('/api/resume')).data
  },
  async getFile() {
    return (await api.get('/api/resume/file', { responseType: 'blob' })).data
  },
  async upload(file) {
    return (await api.put('/api/resume', file, {
      headers: {
        'Content-Type': 'application/pdf',
        'X-File-Name': encodeURIComponent(file.name),
      },
    })).data
  },
  async remove() {
    return api.delete('/api/resume')
  },
}
