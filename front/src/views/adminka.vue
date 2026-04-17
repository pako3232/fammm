<template>
  <div class="admin-wrap">

    <aside class="sidebar">
      <div class="sidebar-brand">
        <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" stroke="#7C6AF5" stroke-width="1.5"/>
          <path d="M10 20c2-4 4-6.5 6-8M16 12c2.5 2 5 4.5 6 8" stroke="#7C6AF5" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="16" cy="11.5" r="1.8" fill="#7C6AF5"/>
        </svg>
        <span class="brand-name">FAM CRM</span>
      </div>

      <div class="sidebar-user">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-info">
          <p class="user-name">{{ username }}</p>
          <p class="user-role">Администратор</p>
        </div>
      </div>

      <nav class="sidebar-nav">
        <button v-for="item in menuItems" :key="item.text" @click="activeTab = item.tab" class="nav-item"
          :class="{ 'nav-item--active': activeTab === item.tab }">
          <div class="nav-icon" :class="item.iconBg" v-html="item.icon"></div>
          <span class="nav-label">{{ item.text }}</span>
        </button>
      </nav>

      <button class="logout-btn" @click="logout">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Выйти
      </button>
    </aside>

    <main class="main">
      <div class="main-header">
        <h1>Админ-панель</h1>
        <p>Управление системой</p>
      </div>

      <div v-if="activeTab === 'users'" class="content-section">
        <div class="section-header">
          <h2>Пользователи системы</h2>
          <button class="add-btn" @click="openUserModal()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Добавить пользователя
          </button>
        </div>

        <div v-if="usersLoading" class="loading">Загрузка...</div>
        <div v-else-if="usersError" class="error-msg">{{ usersError }}</div>
        <table v-else class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Логин</th>
              <th>ФИО</th>
              <th>Роль</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td class="id-cell">#{{ user.id }}</td>
              <td>{{ user.login }}</td>
              <td>{{ user.FIO || '—' }}</td>
              <td>
                <span class="role-badge" :class="'role-' + user.role">{{ user.role === 'admin' ? 'Админ' : 'Флорист' }}</span>
              </td>
              <td class="actions-cell">
                <button class="action-btn edit-btn" @click="openUserModal(user)" title="Редактировать">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button class="action-btn delete-btn" @click="deleteUser(user)" title="Удалить">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                  </svg>
                </button>
              </td>
            </tr>
            <tr v-if="users.length === 0">
              <td colspan="5" class="empty-row">Нет пользователей</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="activeTab === 'orders'" class="content-section">
        <div class="section-header">
          <h2>Заказы с сайта</h2>
          <select v-model="orderStatusFilter" @change="loadOrders" class="status-filter">
            <option value="">Все статусы</option>
            <option value="pending">Новые</option>
            <option value="confirmed">Подтверждённые</option>
            <option value="completed">Завершённые</option>
            <option value="cancelled">Отменённые</option>
          </select>
        </div>

        <div v-if="ordersLoading" class="loading">Загрузка заказов...</div>
        
        <div v-else class="orders-layout">
          <div class="orders-list">
            <div v-for="order in orders" :key="order.id" class="order-card"
              :class="{ 'order-card--active': selectedOrder?.id === order.id }"
              @click="selectOrder(order)">
              <div class="order-header">
                <span class="order-id">Заказ #{{ order.id }}</span>
                <span class="order-status" :class="'status-' + order.status">{{ getStatusText(order.status) }}</span>
              </div>
              <div class="order-client">{{ order.client_name }}</div>
              <div class="order-phone">{{ order.client_phone }}</div>
              <div class="order-sum">{{ formatPrice(order.total_amount) }}</div>
            </div>
            <div v-if="orders.length === 0" class="empty-orders">
              <p>Нет заказов</p>
            </div>
          </div>

          <div v-if="selectedOrder" class="order-detail">
            <div class="detail-header">
              <div>
                <h3>Заказ #{{ selectedOrder.id }}</h3>
                <p>{{ selectedOrder.client_name }} • {{ selectedOrder.client_phone }}</p>
              </div>
              <select class="status-select" :value="selectedOrder.status" @change="updateOrderStatus(selectedOrder.id, $event.target.value)">
                <option value="pending">Новый</option>
                <option value="confirmed">Подтверждён</option>
                <option value="completed">Завершён</option>
                <option value="cancelled">Отменён</option>
              </select>
            </div>

            <div class="detail-section">
              <h4>Доставка</h4>
              <p><strong>Адрес:</strong> {{ selectedOrder.delivery_address || 'Самовывоз' }}</p>
              <p v-if="selectedOrder.delivery_date"><strong>Дата:</strong> {{ selectedOrder.delivery_date }} {{ selectedOrder.delivery_time }}</p>
              <p><strong>Оплата:</strong> {{ selectedOrder.payment_method === 'cash' ? 'Наличные' : 'Онлайн' }}</p>
            </div>

            <div class="detail-section">
              <h4>Состав</h4>
              <p class="items-text">{{ orderItemsDetails || '—' }}</p>
              <p class="order-total">Итого: {{ formatPrice(selectedOrder.total_amount) }}</p>
            </div>

            <div class="detail-section" v-if="selectedOrder.status !== 'completed'">
              <h4>Фото заказа</h4>
              <div class="photo-area" @click="uploadOrderPhoto">
                <div v-if="!orderPhoto" class="photo-placeholder">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
                  </svg>
                  <span>Загрузить фото</span>
                </div>
                <img v-else :src="BASE + '/uploads/' + orderPhoto" class="preview-photo"/>
              </div>
              <input type="file" ref="photoInput" @change="handlePhotoUpload" accept="image/*" style="display:none"/>
            </div>

            <div class="detail-section">
              <h4>Чат с клиентом</h4>
              <div class="chat-messages" ref="chatContainer">
                <div v-for="msg in chatMessages" :key="msg.id" class="chat-msg" :class="{ 'chat-msg--own': msg.from === 'admin' }">
                  <span class="msg-text">{{ msg.text }}</span>
                  <span class="msg-time">{{ msg.time }}</span>
                </div>
                <div v-if="chatMessages.length === 0" class="chat-empty">Нет сообщений</div>
              </div>
              <div class="chat-input">
                <input v-model="newChatMessage" placeholder="Сообщение..." @keyup.enter="sendChatMessage"/>
                <button class="send-btn" @click="sendChatMessage">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div v-else class="order-detail order-detail--empty">
            <p>Выберите заказ для просмотра деталей</p>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'stats'" class="content-section">
        <h2>Статистика</h2>
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-label">Всего пользователей</span>
            <span class="stat-value">{{ users.length }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Администраторов</span>
            <span class="stat-value">{{ users.filter(u => u.role === 'admin').length }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Флористов</span>
            <span class="stat-value">{{ users.filter(u => u.role === 'florist').length }}</span>
          </div>
        </div>
      </div>
    </main>

    <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ editingUser ? 'Редактировать пользователя' : 'Новый пользователь' }}</h3>
          <button class="modal-close" @click="closeUserModal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="field">
            <label>Логин *</label>
            <input v-model="userForm.login" type="text" placeholder="Введите логин"/>
          </div>
          <div class="field">
            <label>Пароль {{ editingUser ? '(оставьте пустым, чтобы не менять)' : '*' }}</label>
            <input v-model="userForm.password" type="password" :placeholder="editingUser ? 'Новый пароль' : 'Введите пароль'"/>
          </div>
          <div class="field">
            <label>ФИО</label>
            <input v-model="userForm.FIO" type="text" placeholder="Иванов Иван Иванович"/>
          </div>
          <div class="field">
            <label>Роль *</label>
            <select v-model="userForm.role">
              <option value="florist">Флорист</option>
              <option value="admin">Администратор</option>
            </select>
          </div>
          <p v-if="modalError" class="modal-error">{{ modalError }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeUserModal">Отмена</button>
          <button class="btn-save" @click="saveUser" :disabled="saving">
            <span v-if="saving" class="spinner"></span>
            <span v-else>{{ editingUser ? 'Сохранить' : 'Добавить' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const BASE = 'http://localhost:3000'

const username = localStorage.getItem('username') || 'Админ'
const initials = username.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'А'

const activeTab = ref('users')
const users = ref([])
const usersLoading = ref(false)
const usersError = ref('')

const showUserModal = ref(false)
const editingUser = ref(null)
const userForm = ref({ login: '', password: '', role: 'florist', FIO: '' })
const modalError = ref('')
const saving = ref(false)

const menuItems = [
  {
    text: 'Пользователи', tab: 'users', iconBg: 'ibg-p',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/></svg>`
  },
  {
    text: 'Заказы', tab: 'orders', iconBg: 'ibg-o',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" stroke-linecap="round"/></svg>`
  },
  {
    text: 'Статистика', tab: 'stats', iconBg: 'ibg-t',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>`
  },
  {
    text: 'Каталог', tab: 'catalog', iconBg: 'ibg-a',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/></svg>`
  },
  {
    text: 'Отчёты', tab: 'reports', iconBg: 'ibg-b',
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>`
  },
]

const orders = ref([])
const ordersLoading = ref(false)
const orderStatusFilter = ref('')
const selectedOrder = ref(null)
const orderItemsDetails = ref('')
const orderPhoto = ref('')
const chatMessages = ref([])
const newChatMessage = ref('')

async function selectOrder(order) {
  selectedOrder.value = order
  orderItemsDetails.value = order.items_list || ''
  orderPhoto.value = ''
  chatMessages.value = []
  try {
    const res = await axios.get(`${BASE}/api/shop/order/${order.id}`)
    if (res.data.order) {
      orderPhoto.value = res.data.order.photo_url || ''
    }
  } catch (e) { console.error(e) }
}

async function updateOrderStatus(orderId, status) {
  try {
    await axios.put(`${BASE}/api/shop/orders/${orderId}/status`, { status })
    if (selectedOrder.value?.id === orderId) {
      selectedOrder.value.status = status
    }
    loadOrders()
  } catch (e) { alert('Ошибка обновления статуса') }
}

function uploadOrderPhoto() {
  this.$refs.photoInput?.click()
}

async function handlePhotoUpload(e) {
  const file = e.target.files[0]
  if (!file || !selectedOrder.value) return
  const formData = new FormData()
  formData.append('image', file)
  try {
    const res = await axios.post(`${BASE}/uploadImage`, formData)
    await axios.put(`${BASE}/api/shop/orders/${selectedOrder.value.id}/photo`, { photo: res.data.filename })
    orderPhoto.value = res.data.filename
  } catch (e) { console.error(e) }
}

function sendChatMessage() {
  if (!newChatMessage.value.trim() || !selectedOrder.value) return
  chatMessages.value.push({
    id: Date.now(),
    from: 'admin',
    text: newChatMessage.value,
    time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  })
  newChatMessage.value = ''
}

async function loadOrders() {
  ordersLoading.value = true
  try {
    const url = orderStatusFilter.value 
      ? `${BASE}/api/shop/orders?status=${orderStatusFilter.value}`
      : `${BASE}/api/shop/orders`
    const res = await axios.get(url)
    orders.value = res.data.info || []
  } catch (err) {
    console.error('Ошибка загрузки заказов:', err)
  } finally {
    ordersLoading.value = false
  }
}

function logout() {
  localStorage.clear()
  router.push('/login')
}

function getStatusText(status) {
  const map = { pending: 'Новый', confirmed: 'Подтверждён', completed: 'Завершён', cancelled: 'Отменён' }
  return map[status] || status
}

function formatPrice(v) {
  return Number(v || 0).toLocaleString('ru-RU') + ' ₽'
}

async function loadUsers() {
  usersLoading.value = true
  usersError.value = ''
  try {
    const res = await axios.get(`${BASE}/api/users`)
    users.value = res.data.info || []
  } catch (err) {
    usersError.value = 'Ошибка загрузки пользователей'
    console.error(err)
  } finally {
    usersLoading.value = false
  }
}

function openUserModal(user = null) {
  editingUser.value = user
  if (user) {
    userForm.value = { login: user.login, password: '', role: user.role, FIO: user.FIO || '' }
  } else {
    userForm.value = { login: '', password: '', role: 'florist', FIO: '' }
  }
  modalError.value = ''
  showUserModal.value = true
}

function closeUserModal() {
  showUserModal.value = false
  editingUser.value = null
  modalError.value = ''
}

async function saveUser() {
  const { login, password, role, FIO } = userForm.value
  
  if (!login.trim()) {
    modalError.value = 'Введите логин'
    return
  }
  if (!editingUser.value && !password) {
    modalError.value = 'Введите пароль'
    return
  }
  if (editingUser.value && password && password.length < 4) {
    modalError.value = 'Пароль должен быть минимум 4 символа'
    return
  }
  
  saving.value = true
  modalError.value = ''
  
  try {
    if (editingUser.value) {
      await axios.put(`${BASE}/api/users/${editingUser.value.id}`, {
        login, password: password || undefined, role, FIO
      })
    } else {
      await axios.post(`${BASE}/api/users`, { login, password, role, FIO })
    }
    closeUserModal()
    loadUsers()
  } catch (err) {
    modalError.value = err.response?.data?.message || 'Ошибка сохранения'
  } finally {
    saving.value = false
  }
}

async function deleteUser(user) {
  if (!confirm(`Удалить пользователя "${user.login}"?`)) return
  
  try {
    await axios.delete(`${BASE}/api/users/${user.id}`)
    loadUsers()
  } catch (err) {
    alert(err.response?.data?.message || 'Ошибка удаления')
  }
}

onMounted(() => {
  loadUsers()
  loadOrders()
})
</script>

<style scoped>
.admin-wrap {
  min-height: 100vh;
  background: #0f0f13;
  display: grid;
  grid-template-columns: 240px 1fr;
}

.sidebar {
  background: #18181f;
  border-right: 1px solid #2a2a35;
  padding: 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 6px 22px;
}

.brand-name {
  font-size: 16px;
  font-weight: 700;
  color: #e2e2e8;
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 12px;
  padding: 11px;
  margin-bottom: 18px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: #7C6AF5;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #d0d0de;
  margin: 0 0 2px;
}

.user-role {
  font-size: 11px;
  color: #7C6AF5;
  margin: 0;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 10px;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
  transition: background .2s;
  width: 100%;
  font-family: inherit;
}

.nav-item:hover {
  background: rgba(255, 255, 255, .04);
}

.nav-item--active {
  background: rgba(124, 106, 245, .12);
}

.nav-item--active .nav-label {
  color: #c8c0ff;
  font-weight: 600;
}

.nav-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ibg-p { background: rgba(124, 106, 245, .15); color: #9b8af8; }
.ibg-t { background: rgba(62, 201, 154, .15); color: #3ec99a; }
.ibg-a { background: rgba(239, 176, 66, .12); color: #efb042; }
.ibg-b { background: rgba(90, 168, 240, .12); color: #5aa8f0; }

.nav-label {
  font-size: 13px;
  font-weight: 500;
  color: #c0c0d4;
}

.logout-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  background: none;
  border: none;
  color: #5a5a70;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border-radius: 10px;
  font-family: inherit;
  margin-top: 8px;
  transition: color .2s, background .2s;
  width: 100%;
}

.logout-btn:hover {
  color: #f0727a;
  background: rgba(240, 114, 122, .07);
}

.main {
  padding: 32px 36px;
  overflow-y: auto;
}

.main-header {
  margin-bottom: 28px;
}

.main-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #f0f0f5;
  margin: 0 0 4px;
}

.main-header p {
  font-size: 13px;
  color: #5a5a70;
  margin: 0;
}

.content-section {
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 16px;
  padding: 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 16px;
  font-weight: 600;
  color: #e2e2e8;
  margin: 0;
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #7C6AF5;
  border: none;
  border-radius: 10px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 16px;
  cursor: pointer;
  font-family: inherit;
  transition: background .2s;
}

.add-btn:hover {
  background: #6a58e0;
}

.loading {
  color: #5a5a70;
  text-align: center;
  padding: 40px;
}

.error-msg {
  color: #f0727a;
  padding: 16px;
  background: rgba(240, 114, 122, .08);
  border-radius: 10px;
  font-size: 13px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  text-align: left;
  padding: 12px 14px;
  font-size: 11px;
  font-weight: 700;
  color: #5a5a70;
  text-transform: uppercase;
  letter-spacing: .05em;
  border-bottom: 1px solid #2a2a35;
}

.data-table td {
  padding: 14px;
  font-size: 13px;
  color: #c0c0d4;
  border-bottom: 1px solid #2a2a35;
}

.data-table tr:last-child td {
  border-bottom: none;
}

.data-table tr:hover td {
  background: rgba(255, 255, 255, .02);
}

.id-cell {
  color: #5a5a70;
  font-size: 12px;
}

.role-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

.role-admin {
  background: rgba(124, 106, 245, .15);
  color: #9b8af8;
}

.role-florist {
  background: rgba(62, 201, 154, .15);
  color: #3ec99a;
}

.actions-cell {
  display: flex;
  gap: 6px;
}

.action-btn {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  border: 1px solid #2a2a35;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all .2s;
}

.edit-btn {
  color: #5aa8f0;
}

.edit-btn:hover {
  background: rgba(90, 168, 240, .12);
  border-color: rgba(90, 168, 240, .3);
}

.delete-btn {
  color: #f0727a;
}

.delete-btn:hover {
  background: rgba(240, 114, 122, .1);
  border-color: rgba(240, 114, 122, .3);
}

.empty-row {
  text-align: center;
  color: #5a5a70;
  padding: 40px !important;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-label {
  font-size: 12px;
  color: #5a5a70;
  text-transform: uppercase;
  letter-spacing: .05em;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #c8c0ff;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, .7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 20px;
  width: 100%;
  max-width: 420px;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #2a2a35;
}

.modal-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #f0f0f5;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  color: #5a5a70;
  cursor: pointer;
  padding: 4px;
  display: flex;
  transition: color .2s;
}

.modal-close:hover {
  color: #9090a8;
}

.modal-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 12px;
  font-weight: 600;
  color: #7a7a92;
  text-transform: uppercase;
  letter-spacing: .05em;
}

.field input,
.field select {
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 10px;
  color: #e2e2e8;
  font-size: 14px;
  padding: 11px 14px;
  outline: none;
  font-family: inherit;
  transition: border-color .2s;
}

.field input:focus,
.field select:focus {
  border-color: #7C6AF5;
}

.field input::placeholder {
  color: #3a3a4a;
}

.field select {
  cursor: pointer;
}

.field select option {
  background: #0f0f13;
}

.modal-error {
  font-size: 13px;
  color: #f0727a;
  margin: 0;
  padding: 10px 12px;
  background: rgba(240, 114, 122, .08);
  border-radius: 8px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid #2a2a35;
}

.btn-cancel {
  background: none;
  border: 1px solid #2a2a35;
  border-radius: 10px;
  color: #9090a8;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 18px;
  cursor: pointer;
  font-family: inherit;
  transition: all .2s;
}

.btn-cancel:hover {
  border-color: #3a3a50;
  color: #c0c0d4;
}

.btn-save {
  background: #7C6AF5;
  border: none;
  border-radius: 10px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 20px;
  cursor: pointer;
  font-family: inherit;
  transition: background .2s;
  min-width: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-save:hover:not(:disabled) {
  background: #6a58e0;
}

.btn-save:disabled {
  opacity: .7;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, .3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: sp .7s linear infinite;
}

@keyframes sp {
  to { transform: rotate(360deg); }
}

.status-filter {
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 8px;
  color: #c0c0d4;
  font-size: 13px;
  padding: 8px 12px;
  cursor: pointer;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.order-card {
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 14px;
  padding: 18px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.order-id {
  font-weight: 700;
  color: #e2e2e8;
}

.order-status {
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

.status-pending { background: rgba(239, 176, 66, .15); color: #efb042; }
.status-confirmed { background: rgba(90, 168, 240, .15); color: #5aa8f0; }
.status-completed { background: rgba(62, 201, 154, .15); color: #3ec99a; }
.status-cancelled { background: rgba(240, 114, 122, .15); color: #f0727a; }

.order-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 14px;
}

.order-info p, .order-items p {
  font-size: 13px;
  color: #c0c0d4;
  margin: 0 0 6px;
}

.order-info strong, .order-items strong {
  color: #7a7a92;
}

.items-text {
  font-size: 12px;
  color: #9090a8 !important;
  line-height: 1.5;
}

.order-total {
  font-size: 15px !important;
  color: #c8c0ff !important;
  margin-top: 10px !important;
}

.order-actions {
  display: flex;
  gap: 8px;
  padding-top: 14px;
  border-top: 1px solid #2a2a35;
}

.btn-action {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  font-family: inherit;
  transition: all .2s;
}

.btn-action.confirm { background: #3ec99a; color: #0f0f13; }
.btn-action.confirm:hover { background: #2db584; }

.btn-action.complete { background: #5aa8f0; color: #fff; }
.btn-action.complete:hover { background: #4a96e0; }

.btn-action.cancel { background: rgba(240, 114, 122, .15); color: #f0727a; }
.btn-action.cancel:hover { background: rgba(240, 114, 122, .25); }

.empty-orders {
  text-align: center;
  padding: 40px;
  color: #5a5a70;
}

.ibg-o { background: rgba(239, 176, 66, .15); color: #efb042; }

.loading {
  text-align: center;
  padding: 40px;
  color: #5a5a70;
}

.orders-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 20px;
}

.order-card--active {
  border-color: #7C6AF5;
  background: rgba(124, 106, 245, .08);
}

.order-client {
  font-size: 14px;
  font-weight: 600;
  color: #d0d0de;
  margin: 8px 0 4px;
}

.order-phone {
  font-size: 12px;
  color: #7a7a92;
}

.order-sum {
  font-size: 15px;
  font-weight: 700;
  color: #c8c0ff;
  margin-top: 8px;
}

.order-detail {
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 16px;
  padding: 24px;
}

.order-detail--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #5a5a70;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #2a2a35;
}

.detail-header h3 {
  font-size: 18px;
  font-weight: 700;
  color: #f0f0f5;
  margin: 0 0 4px;
}

.detail-header p {
  font-size: 13px;
  color: #7a7a92;
  margin: 0;
}

.status-select {
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 8px;
  color: #c0c0d4;
  font-size: 13px;
  padding: 8px 12px;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  font-size: 11px;
  font-weight: 600;
  color: #5a5a70;
  text-transform: uppercase;
  letter-spacing: .05em;
  margin: 0 0 10px;
}

.detail-section p {
  font-size: 13px;
  color: #c0c0d4;
  margin: 0 0 6px;
}

.detail-section strong {
  color: #7a7a92;
}

.order-total {
  font-size: 18px;
  font-weight: 700;
  color: #c8c0ff;
  margin-top: 12px;
}

.photo-area {
  border: 2px dashed #2a2a35;
  border-radius: 12px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
}

.photo-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #5a5a70;
}

.photo-placeholder span {
  font-size: 12px;
}

.preview-photo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.chat-messages {
  height: 180px;
  overflow-y: auto;
  background: #0f0f13;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chat-msg {
  background: #18181f;
  border-radius: 10px;
  padding: 8px 12px;
  max-width: 80%;
  align-self: flex-start;
}

.chat-msg--own {
  align-self: flex-end;
  background: rgba(124, 106, 245, .15);
}

.msg-text {
  font-size: 13px;
  color: #c0c0d4;
}

.msg-time {
  font-size: 10px;
  color: #5a5a70;
  display: block;
  margin-top: 4px;
}

.chat-empty {
  text-align: center;
  color: #5a5a70;
  font-size: 13px;
}

.chat-input {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.chat-input input {
  flex: 1;
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 10px;
  color: #e2e2e8;
  font-size: 13px;
  padding: 10px 14px;
}

.send-btn {
  background: #7C6AF5;
  border: none;
  border-radius: 10px;
  color: #fff;
  padding: 10px 14px;
  cursor: pointer;
}

@media (max-width: 860px) {
  .admin-wrap {
    grid-template-columns: 1fr;
  }
  .sidebar {
    display: none;
  }
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .orders-layout {
    grid-template-columns: 1fr;
  }
}
</style>
