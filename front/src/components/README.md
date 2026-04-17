# Общие компоненты famCRM

Эта папка содержит переиспользуемые компоненты, которые были вынесены из разных частей приложения для устранения дублирования кода.

## 📁 Структура

```
components/
├── AppSidebar.vue      # Боковая панель навигации
├── AppModal.vue        # Универсальное модальное окно
├── LoadingSpinner.vue  # Индикатор загрузки
├── SearchInput.vue     # Поле поиска с кнопкой очистки
└── README.md           # Этот файл
```

## 🧩 Компоненты

### AppSidebar.vue

Универсальная боковая панель с навигацией. Используется на всех страницах кроме главной флориста и логина.

**Пропсы:**
- `showCollapse` (boolean, default: false) - показывать кнопку сворачивания
- `showUser` (boolean, default: true) - показывать блок пользователя
- `customRole` (string, default: 'Флорист') - текст роли

**Пример использования:**
```vue
<template>
  <div class="page-wrap">
    <AppSidebar :show-collapse="true" />
    <main class="main">
      <!-- Контент страницы -->
    </main>
  </div>
</template>

<script setup>
import AppSidebar from '../components/AppSidebar.vue'
</script>
```

### AppModal.vue

Универсальное модальное окно с настраиваемыми кнопками и размерами.

**Пропсы:**
- `modelValue` (boolean) - состояние открытия (v-model)
- `title` (string) - заголовок окна
- `size` (string: 'small'|'medium'|'large'|'xlarge', default: 'medium')
- `showHeader` (boolean, default: true)
- `showFooter` (boolean, default: true)
- `showCancel` (boolean, default: true)
- `showConfirm` (boolean, default: true)
- `cancelText` (string, default: 'Отмена')
- `confirmText` (string, default: 'Сохранить')
- `confirmVariant` (string: 'primary'|'danger'|'success', default: 'primary')
- `loading` (boolean, default: false)
- `closeOnOverlay` (boolean, default: true)

**События:**
- `update:modelValue` - при закрытии
- `cancel` - при нажатии кнопки отмены
- `confirm` - при нажатии кнопки подтверждения

**Пример использования:**
```vue
<template>
  <AppModal 
    v-model="modalOpen"
    title="Новый клиент"
    size="medium"
    confirm-variant="primary"
    :loading="saving"
    @confirm="saveClient"
    @cancel="modalOpen = false"
  >
    <div class="form-field">
      <label>Имя</label>
      <input v-model="form.name" class="form-inp" />
    </div>
  </AppModal>
</template>
```

### LoadingSpinner.vue

Индикатор загрузки с опциональным сообщением.

**Пропсы:**
- `message` (string) - текст сообщения
- `overlay` (boolean, default: false) - показывать затемняющий оверлей

**Пример использования:**
```vue
<template>
  <div v-if="loading">
    <LoadingSpinner message="Загрузка..." />
  </div>
  <!-- Или с оверлеем -->
  <LoadingSpinner v-if="fullscreenLoading" overlay message="Обработка..." />
</template>
```

### SearchInput.vue

Поле поиска с иконкой и кнопкой очистки.

**Пропсы:**
- `modelValue` (string) - значение поиска (v-model)
- `placeholder` (string, default: 'Поиск...')

**События:**
- `update:modelValue` - при изменении
- `clear` - при нажатии кнопки очистки

**Пример использования:**
```vue
<template>
  <SearchInput 
    v-model="search"
    placeholder="Поиск по имени или телефону..."
    @clear="onClear"
  />
</template>

<script setup>
import { ref } from 'vue'
import SearchInput from '../components/SearchInput.vue'

const search = ref('')
const onClear = () => console.log('Поиск очищен')
</script>
```

## 📐 Конфигурации

### menuConfig.js

Содержит конфигурацию меню навигации.

```js
import { menuItems, quickMenuItems } from '../config/menuConfig'

// menuItems - для боковой панели
// quickMenuItems - для быстрых карточек на главной
```

### apiConfig.js

Содержит базовый URL API и готовые функции для запросов.

```js
import { api, get, post, put, del, uploadImage } from '../config/apiConfig'

// Примеры использования:
await api.getFlowers()
await api.addClient({ name: 'Иван', phoneNumber: '+79991234567' })
await api.reports.summary({ startDate: '2024-01-01', endDate: '2024-01-31' })
```

## 🛠 Утилиты

### helpers.js

Общие вспомогательные функции:

```js
import { 
  formatPhone, 
  formatPrice, 
  formatMoney, 
  getInitials, 
  formatDate,
  truncate,
  debounce,
  throttle
} from '../utils/helpers'

// Примеры:
formatPhone('79991234567')     // '+7 (999) 123-45-67'
formatPrice(1234567)           // '1 234 567 ₽'
getInitials('Иванов Иван')     // 'ИИ'
formatDate('2024-01-15 10:30') // '15.01.2024, 10:30'
```

## 🎯 Миграция существующих компонентов

### До:
```vue
<aside class="sidebar">
  <!-- 100+ строк дублирующегося кода -->
</aside>
```

### После:
```vue
<AppSidebar :show-collapse="true" />
```

**Выигрыш:** ~150 строк кода на каждый компонент!

## 📝 Чеклист при создании новой страницы

1. [ ] Использовать `AppSidebar` вместо ручного создания sidebar
2. [ ] Использовать `AppModal` для модальных окон
3. [ ] Использовать `LoadingSpinner` для индикаторов загрузки
4. [ ] Использовать `SearchInput` для полей поиска
5. [ ] Импортировать `menuItems` from `menuConfig.js`
6. [ ] Использовать `api` из `apiConfig.js` для запросов
7. [ ] Использовать функции из `helpers.js` для форматирования