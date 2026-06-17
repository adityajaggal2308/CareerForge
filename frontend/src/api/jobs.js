import api from './axios'

export const getJobs = () => api.get('/api/jobs/').then(r => r.data)
export const getJob = (id) => api.get(`/api/jobs/${id}`).then(r => r.data)
export const createJob = (data) => api.post('/api/jobs/', data).then(r => r.data)
export const updateJob = (id, data) => api.put(`/api/jobs/${id}`, data).then(r => r.data)
export const deleteJob = (id) => api.delete(`/api/jobs/${id}`).then(r => r.data)

export const getFitScore = (jobId, resume) =>
  api.post(`/api/ai/score/${jobId}`, { resume }).then(r => r.data)

export const getCoverLetter = (jobId, resume) =>
  api.post(`/api/ai/cover-letter/${jobId}`, { resume }).then(r => r.data)

export const analyzeJob = (jobId) =>
  api.post(`/api/ai/analyze/${jobId}`).then(r => r.data)
