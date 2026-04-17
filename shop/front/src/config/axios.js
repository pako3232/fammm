import axios from 'axios'

// Базовая конфигурация axios
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Интерцептор запроса
apiClient.interceptors.request.use(
  config => {
    // Можно добавить токен авторизации, если он есть
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Интерцептор ответа
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      // Обработка ошибок сервера
      const status = error.response.status
      
      switch (status) {
        case 401:
          // Неавторизован
          console.error('Требуется авторизация')
          break
        case 403:
          // Доступ запрещен
          console.error('Доступ запрещен')
          break
        case 404:
          // Не найдено
          console.error('Ресурс не найден')
          break
        case 500:
          // Ошибка сервера
          console.error('Ошибка сервера')
          break
        default:
          console.error('Ошибка:', error.response.data)
      }
    } else if (error.request) {
      // Запрос ушел, но ответа не было
      console.error('Нет ответа от сервера')
    } else {
      // Что-то пошло не так при настройке запроса
      console.error('Ошибка:', error.message)
    }
    
    return Promise.reject(error)
  }
)

export default apiClient