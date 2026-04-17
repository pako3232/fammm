/**
 * Конфигурация API
 * Базовый URL и вспомогательные функции для запросов
 */

// Базовый URL API - можно вынести в .env файл
export const API_BASE_URL = 'http://localhost:3000'

/**
 * Выполняет GET запрос
 * @param {string} endpoint - конечная точка API
 * @param {Object} params - параметры запроса
 * @returns {Promise<Response>}
 */
export async function get(endpoint, params = {}) {
  const url = new URL(`${API_BASE_URL}${endpoint}`)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, value)
    }
  })
  
  const response = await fetch(url.toString())
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Ошибка сети' }))
    throw new Error(error.message || 'Ошибка сети')
  }
  return response.json()
}

/**
 * Выполняет POST запрос
 * @param {string} endpoint - конечная точка API
 * @param {Object} body - тело запроса
 * @returns {Promise<Response>}
 */
export async function post(endpoint, body = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Ошибка сети' }))
    throw new Error(error.message || 'Ошибка сети')
  }
  return response.json()
}

/**
 * Выполняет PUT запрос
 * @param {string} endpoint - конечная точка API
 * @param {Object} body - тело запроса
 * @returns {Promise<Response>}
 */
export async function put(endpoint, body = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Ошибка сети' }))
    throw new Error(error.message || 'Ошибка сети')
  }
  return response.json()
}

/**
 * Выполняет DELETE запрос
 * @param {string} endpoint - конечная точка API
 * @returns {Promise<Response>}
 */
export async function del(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'DELETE'
  })
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Ошибка сети' }))
    throw new Error(error.message || 'Ошибка сети')
  }
  return response.json()
}

/**
 * Загружает файл на сервер
 * @param {File} file - файл для загрузки
 * @returns {Promise<{filename: string}>}
 */
export async function uploadImage(file) {
  const formData = new FormData()
  formData.append('image', file)
  
  const response = await fetch(`${API_BASE_URL}/uploadImage`, {
    method: 'POST',
    body: formData
  })
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Ошибка сети' }))
    throw new Error(error.message || 'Ошибка сети')
  }
  return response.json()
}

// ==================== API методы для сущностей ====================

export const api = {
  // Авторизация
  auth: (login, password) => post('/auth', { login, password }),
  
  // Цветы/товары
  getFlowers: () => get('/getFlowers'),
  addFlower: (data) => post('/addFlower', data),
  updateFlower: (id, data) => put(`/updateFlower/${id}`, data),
  deleteFlower: (id) => del(`/deleteFlower/${id}`),
  
  // Категории
  getCategories: () => get('/getCategories'),
  addCategory: (name) => post('/addCategory', { name }),
  updateCategory: (id, name) => put(`/updateCategory/${id}`, { name }),
  deleteCategory: (id) => del(`/deleteCategory/${id}`),
  
  // Букеты
  getBouquets: () => get('/getBouquets'),
  addBouquet: (data) => post('/addBouquet', data),
  updateBouquet: (id, data) => put(`/updateBouquet/${id}`, data),
  deleteBouquet: (id) => del(`/deleteBouquet/${id}`),
  
  // Упаковка
  getPackages: () => get('/getPackages'),
  addPackage: (data) => post('/addPackage', data),
  updatePackage: (id, data) => put(`/updatePackage/${id}`, data),
  deletePackage: (id) => del(`/deletePackage/${id}`),
  
  // Клиенты
  getClients: () => get('/getClients'),
  addClient: (data) => post('/addClient', data),
  updateClient: (id, data) => put(`/updateClient/${id}`, data),
  deleteClient: (id) => del(`/deleteClient/${id}`),
  checkBonus: (phoneNumber) => post('/bonusCheck', { phoneNumber }),
  
  // Продажи
  pushSale: (data) => post('/pushSale', data),
  getAllSales: () => get('/getAll'),
  
  // Списания
  getWriteoffs: () => get('/getWriteoffs'),
  addWriteoff: (data) => post('/addWriteoff', data),
  
  // Отчёты
  reports: {
    summary: (params) => get('/api/reports/summary', params),
    salesByDay: (params) => get('/api/reports/salesByDay', params),
    topProducts: (params) => get('/api/reports/topProducts', params),
    floristStats: (params) => get('/api/reports/floristStats', params),
    categoryStats: (params) => get('/api/reports/categoryStats', params),
    hourlyStats: (params) => get('/api/reports/hourlyStats', params),
    dayOfWeekStats: (params) => get('/api/reports/dayOfWeekStats', params),
    topClients: (params) => get('/api/reports/topClients', params),
    productTimeline: (params) => get('/api/reports/productTimeline', params)
  }
}