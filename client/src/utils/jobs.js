export const statuses = ['saved', 'applied', 'interview', 'offer', 'rejected', 'withdrawn']
export const employmentTypes = ['full-time', 'part-time', 'contract', 'internship', 'temporary', 'other']

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date)
}

export function inputDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export function dateForApi(value) {
  return value ? new Date(`${value}T00:00:00.000Z`).toISOString() : null
}

export function statusLabel(status) {
  return status ? status[0].toUpperCase() + status.slice(1) : 'Saved'
}

export function displayText(value) {
  return value ? value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) : '—'
}

export function companyInitial(company = '?') {
  return company.trim().charAt(0).toUpperCase() || '?'
}

export function salaryLabel(job) {
  const { salaryMin, salaryMax, currency } = job
  if (salaryMin == null && salaryMax == null) return 'Not provided'
  const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'USD', maximumFractionDigits: 0 })
  if (salaryMin != null && salaryMax != null) return `${money.format(salaryMin)} – ${money.format(salaryMax)}`
  return money.format(salaryMin ?? salaryMax)
}
