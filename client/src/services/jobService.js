import api from './api'

export const jobService = {
  async list(params = {}) {
    return (await api.get('/api/jobs', { params })).data
  },
  async all() {
    const first = await this.list({ page: 1, limit: 100 })
    const pages = first.pagination?.pages || 1
    if (pages < 2) return first.data
    const jobs = [...first.data]
    for (let page = 2; page <= pages; page += 5) {
      const batch = await Promise.all(
        Array.from({ length: Math.min(5, pages - page + 1) }, (_, index) => this.list({ page: page + index, limit: 100 })),
      )
      jobs.push(...batch.flatMap((result) => result.data))
    }
    return jobs
  },
  async get(id) {
    return (await api.get(`/api/jobs/${id}`)).data
  },
  async create(fields) {
    return (await api.post('/api/jobs', fields)).data
  },
  async update(id, fields) {
    return (await api.patch(`/api/jobs/${id}`, fields)).data
  },
  async remove(id) {
    return api.delete(`/api/jobs/${id}`)
  },
}
