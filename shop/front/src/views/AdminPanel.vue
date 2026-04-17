<template>
  <div class="admin-panel-page">
    <div class="admin-container">
      <div class="admin-header">
        <h1>Админ-панель интернет-магазина</h1>
        <p>Управление заказами и настройками</p>
      </div>

      <!-- Tabs -->
      <div class="admin-tabs">
        <button 
          :class="['tab-btn', { active: tab === 'orders' }]" 
          @click="tab = 'orders'"
        >
          Заказы
        </button>
        <button 
          :class="['tab-btn', { active: tab === 'settings' }]" 
          @click="tab = 'settings'"
        >
          Настройки
        </button>
        <button 
          :class="['tab-btn', { active: tab === 'analytics' }]" 
          @click="tab = 'analytics'"
        >
          Аналитика
        </button>
      </div>

      <!-- Orders Tab -->
      <div v-if="tab === 'orders'" class="tab-content">
        <div class="filters-row">
          <div class="filter-group">
            <label>Статус заказа</label>
            <select v-model="statusFilter" class="form-select">
              <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                {{ opt.title }}
              </option>
            </select>
          </div>
          <div class="filter-group">
            <label>Поиск по клиенту</label>
            <input 
              type="text" 
              v-model="searchQuery" 
              class="form-input"
              placeholder="Имя клиента"
            >
          </div>
          <div class="filter-group">
            <label>Поиск по телефону</label>
            <input 
              type="text" 
              v-model="phoneFilter" 
              class="form-input"
              placeholder="Телефон"
            >
          </div>
          <div class="filter-group">
            <button class="btn btn-primary" @click="loadOrders">Обновить</button>
          </div>
        </div>

        <div class="table-container">
          <table class="admin-table">
            <thead>
              <tr>
                <th>№ заказа</th>
                <th>Клиент</th>
                <th>Телефон</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th>Дата</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in filteredOrders" :key="order.id">
                <td>{{ order.id }}</td>
                <td>{{ order.client_name }}</td>
                <td>{{ order.client_phone }}</td>
                <td>{{ formatPrice(order.total_amount) }}</td>
                <td>
                  <span :class="['status-badge', getStatusColor(order.status)]">
                    {{ getStatusText(order.status) }}
                  </span>
                </td>
                <td>{{ formatDate(order.created_at) }}</td>
                <td>
                  <div class="dropdown">
                    <button class="dropdown-btn">⋮</button>
                    <div class="dropdown-menu">
                      <button @click="updateOrderStatus(order.id, 'confirmed')">Подтвердить</button>
                      <button @click="updateOrderStatus(order.id, 'preparing')">Готовится</button>
                      <button @click="updateOrderStatus(order.id, 'ready')">Готов к выдаче</button>
                      <button @click="updateOrderStatus(order.id, 'delivered')">Доставлен</button>
                      <button @click="updateOrderStatus(order.id, 'cancelled')">Отменен</button>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Settings Tab -->
      <div v-if="tab === 'settings'" class="tab-content">
        <form class="settings-form" @submit.prevent="saveSettings">
          <div class="form-grid">
            <div class="form-group">
              <label for="delivery_cost">Стоимость доставки</label>
              <input 
                type="number" 
                id="delivery_cost"
                v-model.number="settings.delivery_cost"
                class="form-input"
              >
            </div>
            <div class="form-group">
              <label for="min_order_amount">Минимальная сумма заказа</label>
              <input 
                type="number" 
                id="min_order_amount"
                v-model.number="settings.min_order_amount"
                class="form-input"
              >
            </div>
            <div class="form-group">
              <label for="bonus_rate">Процент начисления бонусов</label>
              <input 
                type="number" 
                id="bonus_rate"
                v-model.number="settings.bonus_rate"
                step="0.01"
                class="form-input"
              >
            </div>
            <div class="form-group">
              <label for="work_hours_start">Время начала работы</label>
              <input 
                type="number" 
                id="work_hours_start"
                v-model.number="settings.work_hours_start"
                min="0"
                max="23"
                class="form-input"
              >
            </div>
            <div class="form-group">
              <label for="work_hours_end">Время окончания работы</label>
              <input 
                type="number" 
                id="work_hours_end"
                v-model.number="settings.work_hours_end"
                min="1"
                max="24"
                class="form-input"
              >
            </div>
          </div>
          <button type="submit" class="btn btn-primary">Сохранить настройки</button>
        </form>
      </div>

      <!-- Analytics Tab -->
      <div v-if="tab === 'analytics'" class="tab-content">
        <div class="analytics-cards">
          <div class="stat-card">
            <h3>Всего заказов</h3>
            <div class="stat-value">{{ analytics.totalOrders }}</div>
          </div>
          <div class="stat-card">
            <h3>Общая выручка</h3>
            <div class="stat-value">{{ formatPrice(analytics.totalRevenue) }}</div>
          </div>
          <div class="stat-card">
            <h3>Средний чек</h3>
            <div class="stat-value">{{ formatPrice(analytics.avgCheck) }}</div>
          </div>
        </div>

        <div class="stats-table-container">
          <h3>Статистика по статусам</h3>
          <table class="admin-table">
            <thead>
              <tr>
                <th>Статус</th>
                <th>Количество</th>
                <th>Процент</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(count, status) in analytics.statusStats" :key="status">
                <td>{{ getStatusText(status) }}</td>
                <td>{{ count }}</td>
                <td>{{ ((count / analytics.totalOrders) * 100).toFixed(1) }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useShopStore } from '../stores/shop'
import axios from 'axios'

export default {
  name: 'AdminPanel',
  setup() {
    const shopStore = useShopStore()
    const tab = ref('orders')
    const orders = ref([])
    const settings = ref({})
    const analytics = ref({})
    const loading = ref(false)
    
    const statusFilter = ref('')
    const searchQuery = ref('')
    const phoneFilter = ref('')

    const statusOptions = [
      { title: 'Все', value: '' },
      { title: 'Новый', value: 'pending' },
      { title: 'Подтвержден', value: 'confirmed' },
      { title: 'Готовится', value: 'preparing' },
      { title: 'Готов к выдаче', value: 'ready' },
      { title: 'Доставлен', value: 'delivered' },
      { title: 'Отменен', value: 'cancelled' }
    ]

    const filteredOrders = computed(() => {
      let filtered = orders.value

      if (statusFilter.value) {
        filtered = filtered.filter(order => order.status === statusFilter.value)
      }

      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(order => 
          order.client_name.toLowerCase().includes(query)
        )
      }

      if (phoneFilter.value) {
        const query = phoneFilter.value.toLowerCase()
        filtered = filtered.filter(order => 
          order.client_phone.toLowerCase().includes(query)
        )
      }

      return filtered
    })

    const loadOrders = async () => {
      loading.value = true
      try {
        const response = await axios.get('/api/shop/orders')
        orders.value = response.data.orders || []
      } catch (error) {
        console.error('Ошибка загрузки заказов:', error)
      } finally {
        loading.value = false
      }
    }

    const loadSettings = async () => {
      try {
        const response = await axios.get('/api/shop/settings')
        settings.value = { ...response.data }
      } catch (error) {
        console.error('Ошибка загрузки настроек:', error)
      }
    }

    const loadAnalytics = async () => {
      try {
        const response = await axios.get('/api/shop/analytics')
        analytics.value = response.data
      } catch (error) {
        console.error('Ошибка загрузки аналитики:', error)
      }
    }

    const updateOrderStatus = async (orderId, newStatus) => {
      try {
        await axios.put(`/api/shop/order/${orderId}/status`, { status: newStatus })
        loadOrders()
      } catch (error) {
        console.error('Ошибка обновления статуса:', error)
      }
    }

    const saveSettings = async () => {
      try {
        await axios.put('/api/shop/settings', settings.value)
        shopStore.loadSettings()
      } catch (error) {
        console.error('Ошибка сохранения настроек:', error)
      }
    }

    const getStatusText = (status) => {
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

    const getStatusColor = (status) => {
      const colors = {
        pending: 'status-orange',
        confirmed: 'status-blue',
        preparing: 'status-yellow',
        ready: 'status-green',
        delivered: 'status-green',
        cancelled: 'status-red'
      }
      return colors[status] || 'status-grey'
    }

    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('ru-RU')
    }

    const formatPrice = (price) => {
      return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB'
      }).format(price)
    }

    onMounted(() => {
      loadOrders()
      loadSettings()
      loadAnalytics()
    })

    return {
      tab,
      orders,
      settings,
      analytics,
      loading,
      statusFilter,
      searchQuery,
      phoneFilter,
      filteredOrders,
      statusOptions,
      loadOrders,
      loadSettings,
      loadAnalytics,
      updateOrderStatus,
      saveSettings,
      getStatusText,
      getStatusColor,
      formatDate,
      formatPrice
    }
  }
}
</script>

<style scoped>
.admin-panel-page {
  padding: 16px 0;
}

.admin-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

.admin-header h1 {
  margin: 0 0 4px 0;
  font-size: 1.75rem;
  color: #333;
}

.admin-header p {
  margin: 0;
  color: #666;
  font-size: 0.95rem;
}

/* Tabs */
.admin-tabs {
  display: flex;
  gap: 4px;
  background: #f5f5f5;
  border-radius: 8px 8px 0 0;
  padding: 4px;
  margin-bottom: 0;
}

.tab-btn {
  flex: 1;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #e0e0e0;
}

.tab-btn.active {
  background: #1976d2;
  color: white;
}

/* Tab Content */
.tab-content {
  background: white;
  border-radius: 0 0 8px 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Filters */
.filters-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.filter-group {
  display: flex;
  flex-direction: column;
}

.filter-group label {
  margin-bottom: 6px;
  font-size: 0.85rem;
  color: #666;
}

.form-input, .form-select {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;
}

.form-input:focus, .form-select:focus {
  border-color: #1976d2;
}

/* Table */
.table-container {
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
}

.admin-table th,
.admin-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.admin-table th {
  background: #f5f5f5;
  font-weight: 600;
  font-size: 0.85rem;
  color: #333;
}

.admin-table td {
  font-size: 0.9rem;
  color: #555;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  color: white;
}

.status-orange { background: #ff9800; }
.status-blue { background: #2196f3; }
.status-yellow { background: #ffc107; color: #333; }
.status-green { background: #4caf50; }
.status-red { background: #f44336; }
.status-grey { background: #9e9e9e; }

/* Dropdown */
.dropdown {
  position: relative;
  display: inline-block;
}

.dropdown-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 4px 8px;
}

.dropdown-menu {
  display: none;
  position: absolute;
  right: 0;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  min-width: 150px;
  z-index: 100;
}

.dropdown:hover .dropdown-menu {
  display: block;
}

.dropdown-menu button {
  display: block;
  width: 100%;
  padding: 8px 12px;
  background: none;
  border: none;
  text-align: left;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
}

.dropdown-menu button:hover {
  background: #f5f5f5;
}

/* Settings Form */
.settings-form {
  max-width: 600px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 6px;
  font-size: 0.9rem;
  color: #333;
  font-weight: 500;
}

/* Buttons */
.btn {
  padding: 10px 16px;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: #1976d2;
  color: white;
}

.btn-primary:hover {
  background: #1565c0;
}

/* Analytics */
.analytics-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.stat-card {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
}

.stat-card h3 {
  margin: 0 0 12px 0;
  font-size: 0.95rem;
  color: #666;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #333;
}

.stats-table-container {
  background: #f5f5f5;
  border-radius: 8px;
  padding: 20px;
}

.stats-table-container h3 {
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  color: #333;
}

/* Responsive */
@media (max-width: 900px) {
  .filters-row {
    grid-template-columns: 1fr 1fr;
  }

  .analytics-cards {
    grid-template-columns: 1fr;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .filters-row {
    grid-template-columns: 1fr;
  }

  .admin-table th,
  .admin-table td {
    padding: 8px;
    font-size: 0.8rem;
  }
}
</style>