import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
}

export const gradesAPI = {
  getByStudent: (id) => api.get(`/students/${id}/grades`),
  add: (data) => api.post('/grades/', data),
}

export const coursesAPI = {
  getAll: () => api.get('/courses/'),
  create: (data) => api.post('/courses/', data),
}

export const materialsAPI = {
  getByCourse: (courseId) => api.get(`/materials/${courseId}`),
  create: (data) => api.post('/materials/', data),
}

export const recommendationsAPI = {
  get: (userId) => api.get(`/recommendations/${userId}`),
}

export const analyticsAPI = {
  getTrend: (userId) => api.get(`/analytics/${userId}/trend`),
  getGPA: (userId) => api.get(`/analytics/${userId}/gpa`),
}

export const adminAPI = {
  getStudents: () => api.get('/admin/students'),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),
  getStats: () => api.get('/admin/stats'),
}

export default api
