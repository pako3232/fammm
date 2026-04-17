/**
 * Форматирование цены в рубли
 * @param {number} price - Цена
 * @returns {string} Отформатированная цена
 */
export function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price)
}

/**
 * Форматирование даты
 * @param {string} dateString - Дата в формате ISO
 * @returns {string} Отформатированная дата
 */
export function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

/**
 * Форматирование даты и времени
 * @param {string} dateString - Дата в формате ISO
 * @returns {string} Отформатированная дата и время
 */
export function formatDateTime(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

/**
 * Получение текста статуса заказа
 * @param {string} status - Статус заказа
 * @returns {string} Текст статуса
 */
export function getStatusText(status) {
  const statuses = {
    pending: 'Новый',
    confirmed: 'Подтвержден',
    preparing: 'Готовится',
    ready: 'Готов к выдаче',
    delivered: 'Доставлен',
    cancelled: 'Отменен'
  }
  return statuses[status] || status
}

/**
 * Получение цвета статуса заказа
 * @param {string} status - Статус заказа
 * @returns {string} Цвет статуса
 */
export function getStatusColor(status) {
  const colors = {
    pending: 'orange',
    confirmed: 'blue',
    preparing: 'yellow',
    ready: 'green',
    delivered: 'green',
    cancelled: 'red'
  }
  return colors[status] || 'grey'
}

/**
 * Получение текста способа оплаты
 * @param {string} method - Способ оплаты
 * @returns {string} Текст способа оплаты
 */
export function getPaymentMethodText(method) {
  const methods = {
    cash: 'Наличными',
    online: 'Картой онлайн',
    card_on_delivery: 'Картой при получении'
  }
  return methods[method] || method
}

/**
 * Получение URL изображения
 * @param {string} imagePath - Путь к изображению
 * @param {string} defaultImage - URL изображения по умолчанию
 * @returns {string} URL изображения
 */
export function getImageUrl(imagePath, defaultImage = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E') {
  if (!imagePath) return defaultImage
  return `/uploads/${imagePath}`
}

/**
 * Валидация номера телефона
 * @param {string} phone - Номер телефона
 * @returns {boolean} Валиден ли номер
 */
export function isValidPhone(phone) {
  const phoneRegex = /^[\d\+\-\(\) ]{10,}$/
  return phoneRegex.test(phone)
}

/**
 * Форматирование номера телефона
 * @param {string} phone - Номер телефона
 * @returns {string} Отформатированный номер
 */
export function formatPhone(phone) {
  if (!phone) return ''
  // Удаляем все нецифровые символы
  const cleaned = phone.replace(/\D/g, '')
  
  // Если номер начинается с 8, заменяем на 7
  const normalized = cleaned.startsWith('8') ? '7' + cleaned.slice(1) : cleaned
  
  // Форматируем: +7 (999) 000-00-00
  if (normalized.length === 11 && normalized.startsWith('7')) {
    return `+${normalized[0]} (${normalized.slice(1, 4)}) ${normalized.slice(4, 7)}-${normalized.slice(7, 9)}-${normalized.slice(9)}`
  }
  
  return phone
}