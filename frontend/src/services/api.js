import axios from "axios"

const API_BASE = import.meta.env.VITE_API_URL || "/api/v1"

const api = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("spmsdg_token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // لا نُعيد التوجيه إلى /login إذا كان الطلب الفاشل هو طلب تسجيل الدخول نفسه
    const isLoginRequest = err.config?.url?.includes("/auth/login")
    if (err.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("spmsdg_token")
      window.location.href = "/login"
    }
    return Promise.reject(err)
  }
)

/* ══════════════════════════════════════════════
   المصادقة
══════════════════════════════════════════════ */
export const authAPI = {
  login: (phone, password) => api.post("/auth/login", { phone, password }),
}

/* ══════════════════════════════════════════════
   المولدات
══════════════════════════════════════════════ */
export const generatorsAPI = {
  getOverview:  ()              => api.get("/generators/overview"),
  getAll:       ()              => api.get("/generators/"),
  getStatus:    (id)            => api.get(`/generators/${id}/status`),
  getReadings:  (id, limit=100) => api.get(`/generators/${id}/readings?limit=${limit}`),
  create:       (data)          => api.post("/generators/", data),
  update:       (id, data)      => api.put(`/generators/${id}`, data),
  delete:       (id)            => api.delete(`/generators/${id}`),
}

/* ══════════════════════════════════════════════
   التنبيهات
══════════════════════════════════════════════ */
export const alertsAPI = {
  getAll:       (params)  => api.get("/alerts/", { params }),
  getActive:    ()        => api.get("/alerts/active"),
  acknowledge:  (id)      => api.put(`/alerts/${id}/acknowledge`),
}

/* ══════════════════════════════════════════════
   الصيانة
══════════════════════════════════════════════ */
export const maintenanceAPI = {
  getLogs:  (generatorId) => api.get(`/maintenance/${generatorId}`),
  addLog:   (data)        => api.post("/maintenance/", data),
}

/* ══════════════════════════════════════════════
   التنبؤات الذكية
══════════════════════════════════════════════ */
export const predictionsAPI = {
  getAll:     ()                      => api.get("/predictions/"),
  getHistory: (generatorId, limit=30) => api.get(`/predictions/history/${generatorId}?limit=${limit}`),
}

/* ══════════════════════════════════════════════
   مؤشرات الأداء KPIs
══════════════════════════════════════════════ */
export const kpisAPI = {
  getSummary:            () => api.get("/kpis/summary"),
  getAlertsTrend:        () => api.get("/kpis/alerts-trend"),
  getCostTrend:          () => api.get("/kpis/cost-trend"),
  getGeneratorPerformance: () => api.get("/kpis/generator-performance"),
}

/* ══════════════════════════════════════════════
   قطع الغيار
══════════════════════════════════════════════ */
export const sparePartsAPI = {
  getAll:   ()              => api.get("/spare-parts/"),
  getOne:   (id)            => api.get(`/spare-parts/${id}`),
  create:   (data)          => api.post("/spare-parts/", data),
  update:   (id, data)      => api.put(`/spare-parts/${id}`, data),
  delete:   (id)            => api.delete(`/spare-parts/${id}`),
}

/* ══════════════════════════════════════════════
   المؤسسات
══════════════════════════════════════════════ */
export const organizationsAPI = {
  getAll:   ()              => api.get("/organizations/"),
  getOne:   (id)            => api.get(`/organizations/${id}`),
  create:   (data)          => api.post("/organizations/", data),
  update:   (id, data)      => api.put(`/organizations/${id}`, data),
  delete:   (id)            => api.delete(`/organizations/${id}`),
}

/* ══════════════════════════════════════════════
   سجل الأعطال
══════════════════════════════════════════════ */
export const failuresAPI = {
  getAll:   ()              => api.get("/failures/"),
  getOne:   (id)            => api.get(`/failures/${id}`),
  create:   (data)          => api.post("/failures/", data),
  update:   (id, data)      => api.put(`/failures/${id}`, data),
  delete:   (id)            => api.delete(`/failures/${id}`),
}

/* ══════════════════════════════════════════════
   سجل التدقيق
══════════════════════════════════════════════ */
export const auditLogsAPI = {
  getAll: (limit=100) => api.get(`/audit-logs/?limit=${limit}`),
}

/* ══════════════════════════════════════════════
   المحاكي
══════════════════════════════════════════════ */
export const simulatorAPI = {
  start:  (scenario) => api.post("/simulator/start", null, { params: { scenario } }),
  stop:   ()         => api.post("/simulator/stop"),
  status: ()         => api.get("/simulator/status"),
}

/* ══════════════════════════════════════════════
   التقارير
══════════════════════════════════════════════ */
export const reportsAPI = {
  getMonthly:   (generatorId, month) => api.get(`/reports/monthly/${generatorId}?month=${month}`),
  downloadReport: (generatorId, month, type) => api.get(`/reports/${type.toLowerCase()}/${generatorId}?month=${month}`, { responseType: "blob" }),
}

/* ══════════════════════════════════════════════
   إدارة المستخدمين
══════════════════════════════════════════════ */
export const usersAPI = {
  getAll:  ()                 => api.get("/users/"),
  create:  (data)             => api.post("/users/", data),
  update:  (userId, data)     => api.put(`/users/${userId}`, data),
  delete:  (userId)           => api.delete(`/users/${userId}`),
}

/* ══════════════════════════════════════════════
   أوامر العمل
══════════════════════════════════════════════ */
export const workOrdersAPI = {
  getAll:   (params)     => api.get("/work-orders/", { params }),
  getStats: ()           => api.get("/work-orders/stats"),
  getOne:   (id)         => api.get(`/work-orders/${id}`),
  create:   (data)       => api.post("/work-orders/", data),
  update:   (id, data)   => api.put(`/work-orders/${id}`, data),
  delete:   (id)         => api.delete(`/work-orders/${id}`),
}

/* ══════════════════════════════════════════════
   الذكاء الاصطناعي
══════════════════════════════════════════════ */
export const aiAPI = {
  getModelInfo:  () => api.get("/generators/ai/model-info"),
  retrain:       () => api.post("/generators/ai/retrain"),
}

/* ══════════════════════════════════════════════
   الاختبار الحي والذكاء الاصطناعي
══════════════════════════════════════════════ */
export const aiDemoAPI = {
  analyze:     (data)  => api.post("/predictions/analyze", data),
  modelStatus: ()      => api.get("/predictions/model-status"),
}

export default api
