/**
 * Общие вспомогательные функции (утилиты)
 * Используются во всех компонентах для единообразия
 */

/**
 * Форматирует номер телефона в красивый вид
 * @param {string} phone - номер телефона
 * @returns {string} отформатированный номер
 */
export function formatPhone(phone) {
  if (!phone) return '—'
  const d = phone.replace(/\D/g, '')
  if (d.length === 11) return `+${d[0]} (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9)}`
  return phone
}

/**
 * Форматирует цену с разделителями тысяч
 * @param {number} value - цена
 * @returns {string} отформатированная цена
 */
export function formatPrice(value) {
  return Number(value || 0).toLocaleString('ru-RU') + ' ₽'
}

/**
 * Форматирует деньги (аналог formatPrice)
 * @param {number} value - сумма
 * @returns {string} отформатированная сумма
 */
export function formatMoney(value) {
  if (!value && value !== 0) return '0 ₽'
  return Math.round(value).toLocaleString('ru-RU') + ' ₽'
}

/**
 * Получает инициалы из ФИО
 * @param {string} name - ФИО
 * @returns {string} инициалы (2 символа)
 */
export function getInitials(name) {
  return (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

/**
 * Форматирует дату в локальном формате
 * @param {string|Date} date - дата
 * @returns {string} отформатированная дата
 */
export function formatDate(date) {
  if (!date) return '—'
  try {
    const d = new Date(date.replace(' ', 'T') + 'Z')
    return d.toLocaleString('ru-RU', {
      timeZone: 'Asia/Novosibirsk',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return date
  }
}

/**
 * Форматирует короткую дату (только день и месяц)
 * @param {string|Date} date - дата
 * @returns {string} отформатированная дата
 */
export function formatShortDate(date) {
  if (!date) return '—'
  try {
    const d = new Date(date)
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
  } catch {
    return date
  }
}

/**
 * Обрезает строку до указанной длины
 * @param {string} str - строка
 * @param {number} maxLength - максимальная длина
 * @returns {string} обрезанная строка
 */
export function truncate(str, maxLength = 20) {
  if (!str) return ''
  return str.length > maxLength ? str.substring(0, maxLength) + '...' : str
}

/**
 * Генерирует уникальный ключ
 * @param {string} prefix - префикс
 * @returns {string} уникальный ключ
 */
let _keyCounter = 0
export function generateKey(prefix = 'key') {
  return `${prefix}-${++_keyCounter}-${Date.now()}`
}

/**
 * Проверяет, является ли значение пустым
 * @param {*} value - значение
 * @returns {boolean} true если пустое
 */
export function isEmpty(value) {
  if (typeof value === 'number') return false
  if (!value) return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  return false
}

/**
 * Глубокое клонирование объекта
 * @param {Object} obj - объект
 * @returns {Object} клон
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * Debounce функция - ограничивает частоту вызовов
 * @param {Function} func - функция
 * @param {number} wait - задержка в мс
 * @returns {Function} обёрнутая функция
 */
export function debounce(func, wait = 300) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle функция - ограничивает частоту вызовов
 * @param {Function} func - функция
 * @param {number} limit - лимит в мс
 * @returns {Function} обёрнутая функция
 */
export function throttle(func, limit = 300) {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}