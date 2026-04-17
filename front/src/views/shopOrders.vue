<template>
  <div class="page-wrap">
    <aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-top">
        <button class="collapse-btn" @click="sidebarCollapsed = !sidebarCollapsed">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path v-if="!sidebarCollapsed" d="M15 18l-6-6 6-6" stroke-linecap="round"/>
            <path v-else d="M9 18l6-6-6-6" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <div class="sidebar-user" :class="{ 'user-mini': sidebarCollapsed }">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-info" v-if="!sidebarCollapsed">
          <p class="user-name">{{ username }}</p>
          <p class="user-role">{{ userRole }}</p>
        </div>
      </div>

      <nav class="sidebar-nav">
        <router-link v-for="item in menuItems" :key="item.route" :to="item.route" class="nav-item"
          :class="{ 'nav-item--active': $route.path === item.route }"
          :title="sidebarCollapsed ? item.text : ''">
          <div class="nav-icon" :class="item.iconBg" v-html="item.icon"></div>
          <span class="nav-label" v-if="!sidebarCollapsed">{{ item.text }}</span>
          <svg v-if="!sidebarCollapsed" class="nav-arr" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18l6-6-6-6" stroke-linecap="round"/>
          </svg>
        </router-link>
      </nav>

      <button class="logout-btn" @click="logout" :title="sidebarCollapsed ? 'Выйти' : ''">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span v-if="!sidebarCollapsed">Выйти</span>
      </button>
    </aside>

    <main class="main">
      <div class="page-header">
        <router-link to="/florist" class="back-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M19 12H5M12 5l-7 7 7 7" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </router-link>
        <h1 class="page-title">Управление заказами</h1>
      </div>

      <div class="layout">
        <div class="panel-left">
          <div class="catalog-header">
            <div class="filter-tabs">
              <button class="filter-tab" :class="{ active: orderFilter === '' }" @click="orderFilter = ''; loadOrders()">
                Все
              </button>
              <button class="filter-tab" :class="{ active: orderFilter === 'pending' }" @click="orderFilter = 'pending'; loadOrders()">
                Новые
              </button>
              <button class="filter-tab" :class="{ active: orderFilter === 'confirmed' }" @click="orderFilter = 'confirmed'; loadOrders()">
                Подтверждённые
              </button>
              <button class="filter-tab" :class="{ active: orderFilter === 'completed' }" @click="orderFilter = 'completed'; loadOrders()">
                Завершённые
              </button>
            </div>
          </div>

          <div v-if="ordersLoading" class="loading-state">Загрузка заказов...</div>
          <div v-else-if="orders.length === 0" class="empty-state">Нет заказов</div>
          <div v-else class="orders-list">
            <div v-for="order in orders" :key="order.id" class="order-card"
              :class="{ 'order-card--active': selectedOrder?.id === order.id }"
              @click="selectOrder(order)">
              <div class="order-header">
                <span class="order-num">Заказ #{{ order.id }}</span>
                <span class="order-status" :class="'status-' + order.status">{{ getStatusText(order.status) }}</span>
              </div>
              <div class="order-client">{{ order.client_name }}</div>
              <div class="order-phone">{{ order.client_phone }}</div>
              <div class="order-total">{{ formatPrice(order.total_amount) }}</div>
              <div class="order-date">{{ formatDate(order.created_at) }}</div>
            </div>
          </div>
        </div>

        <div class="panel-right" v-if="selectedOrder">
          <div class="order-detail">
            <div class="detail-header">
              <div>
                <h2>Заказ #{{ selectedOrder.id }}</h2>
                <p>{{ selectedOrder.client_name }} • {{ selectedOrder.client_phone }}</p>
              </div>
              <select class="status-select" :value="selectedOrder.status" @change="updateStatus($event.target.value)">
                <option value="pending">Новый</option>
                <option value="confirmed">Подтверждён</option>
                <option value="completed">Завершён</option>
                <option value="cancelled">Отменён</option>
              </select>
            </div>

            <div class="detail-section">
              <h3>Доставка</h3>
              <div class="delivery-info">
                <p><strong>Адрес:</strong> {{ selectedOrder.delivery_address || 'Самовывоз' }}</p>
                <p v-if="selectedOrder.delivery_date"><strong>Дата:</strong> {{ selectedOrder.delivery_date }} {{ selectedOrder.delivery_time }}</p>
                <p><strong>Способ оплаты:</strong> {{ selectedOrder.payment_method === 'cash' ? 'Наличные' : 'Онлайн' }}</p>
              </div>
            </div>

            <div class="detail-section">
              <h3>Состав заказа</h3>
              <div class="items-list">
                <div v-for="item in orderItems" :key="item.id" class="order-item">
                  <div class="item-img">
                    <img v-if="item.image_path" :src="BASE + '/uploads/' + item.image_path" :alt="item.name" @error="$event.target.style.display='none'"/>
                    <div v-else class="item-img-ph">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                      </svg>
                    </div>
                  </div>
                  <div class="item-info">
                    <span class="item-name">{{ item.name || 'Товар' }}</span>
                    <span class="item-qty">х{{ item.quantity }}</span>
                  </div>
                  <span class="item-price">{{ formatPrice(item.price * item.quantity) }}</span>
                  <button class="item-remove" @click="removeItem(item)" v-if="selectedOrder.status !== 'completed'">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
                    </svg>
                  </button>
                </div>
              </div>

              <button class="add-item-btn" @click="showAddItem = true" v-if="selectedOrder.status !== 'completed'">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Добавить товар
              </button>
            </div>

            <div class="detail-total">
              <span>Итого:</span>
              <span class="total-value">{{ formatPrice(orderTotal) }}</span>
            </div>

            <div class="detail-section" v-if="selectedOrder.status !== 'completed'">
              <h3>Фото заказа</h3>
              <div class="photo-upload">
                <div class="photo-area" @click="triggerPhoto">
                  <img v-if="orderPhoto" :src="orderPhoto" class="preview-photo"/>
                  <div v-else class="photo-placeholder">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
                    </svg>
                    <span>Нажмите для загрузки фото</span>
                  </div>
                </div>
                <input type="file" ref="photoInput" @change="uploadPhoto" accept="image/*" style="display:none"/>
              </div>
            </div>

            <div class="detail-section">
              <h3>Чат с клиентом</h3>
              <div class="chat-messages" ref="chatArea">
                <div v-for="msg in messages" :key="msg.id" class="chat-msg" :class="{ 'chat-msg--own': msg.from === 'florist' }">
                  <span class="msg-text">{{ msg.text }}</span>
                  <span class="msg-time">{{ msg.time }}</span>
                </div>
                <div v-if="messages.length === 0" class="chat-empty">Нет сообщений</div>
              </div>
              <div class="chat-input">
                <input v-model="newMessage" placeholder="Введите сообщение..." @keyup.enter="sendMessage"/>
                <button class="send-btn" @click="sendMessage">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="panel-right panel-empty">
          <p>Выберите заказ из списка</p>
        </div>
      </div>

      <div v-if="showAddItem" class="modal-overlay" @click.self="showAddItem = false">
        <div class="modal">
          <div class="modal-header">
            <h3>Добавить товар</h3>
            <button class="modal-close" @click="showAddItem = false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="search-wrap">
              <input v-model="itemSearch" class="search-inp" placeholder="Поиск товара..."/>
            </div>
            <div class="modal-items">
              <div v-for="item in filteredItems" :key="item.id" class="modal-item" @click="addItem(item)">
                <div class="item-img">
                  <img v-if="item.image_path" :src="BASE + '/uploads/' + item.image_path" :alt="item.name" @error="$event.target.style.display='none'"/>
                  <div v-else class="item-img-ph">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                    </svg>
                  </div>
                </div>
                <div class="item-info">
                  <span class="item-name">{{ item.name }}</span>
                  <span class="item-price">{{ formatPrice(item.price) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const BASE = 'http://localhost:3000'
const sidebarCollapsed = ref(false)
const username = localStorage.getItem('username') || 'Флорист'
const initials = username.split('')[0].toUpperCase()
const userRole = localStorage.getItem('role') === 'admin' ? 'Админ' : 'Флорист'

const orders = ref([])
const ordersLoading = ref(false)
const orderFilter = ref('')
const selectedOrder = ref(null)
const orderItems = ref([])
const showAddItem = ref(false)
const itemSearch = ref('')
const newMessage = ref('')
const messages = ref([])
const orderPhoto = ref('')

const menuItems = [
  { text: 'Главная', route: '/florist', iconBg: 'ibg-p',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke-linecap="round"/><path d="M9 22V12h6v10" stroke-linecap="round"/></svg>` },
  { text: 'Заказы', route: '/shopOrders', iconBg: 'ibg-o',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" stroke-linecap="round"/></svg>` },
  { text: 'Продажа', route: '/saleForm', iconBg: 'ibg-a',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { text: 'Клиенты', route: '/clients', iconBg: 'ibg-b',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/></svg>` },
  { text: 'Каталог', route: '/catalog', iconBg: 'ibg-c',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/></svg>` },
  { text: 'Отчёты', route: '/reports', iconBg: 'ibg-t',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>` },
  { text: 'Списания', route: '/writeoff', iconBg: 'ibg-r',
    icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/></svg>` },
]

const allItems = ref([])

const filteredItems = computed(() => {
  if (!itemSearch.value) return allItems.value
  const s = itemSearch.value.toLowerCase()
  return allItems.value.filter(i => i.name?.toLowerCase().includes(s))
})

const orderTotal = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + (item.price * item.quantity), 0)
})

function logout() { localStorage.clear(); router.push('/login') }

function formatPrice(v) { return Number(v || 0).toLocaleString('ru-RU') + ' ₽' }

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function getStatusText(s) {
  const map = { pending: 'Новый', confirmed: 'Подтверждён', completed: 'Завершён', cancelled: 'Отменён' }
  return map[s] || s
}

async function loadOrders() {
  ordersLoading.value = true
  try {
    const url = orderFilter.value ? `${BASE}/api/shop/orders?status=${orderFilter.value}` : `${BASE}/api/shop/orders`
    const res = await fetch(url)
    const data = await res.json()
    orders.value = data.info || []
  } catch (e) { console.error(e) }
  finally { ordersLoading.value = false }
}

async function loadItems() {
  try {
    const flowers = await fetch(`${BASE}/getFlowers`).then(r => r.json())
    const bouquets = await fetch(`${BASE}/getBouquets`).then(r => r.json())
    const packages = await fetch(`${BASE}/getPackages`).then(r => r.json())
    allItems.value = [
      ...(flowers.info || []).map(i => ({ ...i, type: 'flower' })),
      ...(bouquets.info || []).map(i => ({ ...i, type: 'bouquet' })),
      ...(packages.info || []).map(i => ({ ...i, type: 'package' }))
    ]
  } catch (e) { console.error(e) }
}

async function selectOrder(order) {
  selectedOrder.value = order
  orderItems.value = []
  messages.value = []
  orderPhoto.value = ''
  
  try {
    const res = await fetch(`${BASE}/api/shop/order/${order.id}`)
    const data = await res.json()
    if (data.items) {
      orderItems.value = data.items
    }
    if (data.order) {
      orderPhoto.value = data.order.photo_url ? BASE + '/uploads/' + data.order.photo_url : ''
    }
  } catch (e) { console.error(e) }
}

async function updateStatus(status) {
  if (!selectedOrder.value) return
  try {
    await axios.put(`${BASE}/api/shop/orders/${selectedOrder.value.id}/status`, { status })
    selectedOrder.value.status = status
    loadOrders()
  } catch (e) { alert('Ошибка обновления статуса') }
}

async function addItem(item) {
  if (!selectedOrder.value) return
  try {
    await axios.post(`${BASE}/api/shop/order/${selectedOrder.value.id}/item`, {
      product_id: item.id,
      product_type: item.type,
      quantity: 1,
      price: item.price
    })
    showAddItem = false
    selectOrder(selectedOrder.value)
  } catch (e) { alert('Ошибка добавления товара') }
}

async function removeItem(item) {
  try {
    await axios.delete(`${BASE}/api/shop/order/${selectedOrder.value.id}/item/${item.id}`)
    orderItems.value = orderItems.value.filter(i => i.id !== item.id)
  } catch (e) { console.error(e) }
}

function triggerPhoto() {
  this.$refs.photoInput?.click()
}

async function uploadPhoto(e) {
  const file = e.target.files[0]
  if (!file || !selectedOrder.value) return
  const formData = new FormData()
  formData.append('image', file)
  try {
    const res = await axios.post(`${BASE}/uploadImage`, formData)
    const filename = res.data.filename
    await axios.put(`${BASE}/api/shop/orders/${selectedOrder.value.id}/photo`, { photo: filename })
    orderPhoto.value = BASE + '/uploads/' + filename
  } catch (e) { console.error(e) }
}

function sendMessage() {
  if (!newMessage.value.trim() || !selectedOrder.value) return
  messages.value.push({
    id: Date.now(),
    from: 'florist',
    text: newMessage.value,
    time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  })
  newMessage.value = ''
}

onMounted(() => {
  loadOrders()
  loadItems()
})
</script>

<style scoped>
.page-wrap {
  min-height: 100vh;
  background: #0f0f13;
  display: grid;
  grid-template-columns: 220px 1fr;
}

.sidebar {
  background: #18181f;
  border-right: 1px solid #2a2a35;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 0;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}

.sidebar.collapsed { width: 60px; min-width: 60px; }

.sidebar-top { display: flex; justify-content: flex-end; padding-bottom: 12px; }

.collapse-btn {
  background: none; border: 1px solid #2a2a35;
  border-radius: 7px; color: #5a5a70; cursor: pointer;
  padding: 5px; display: flex;
}

.sidebar-user {
  display: flex; align-items: center; gap: 9px;
  background: #0f0f13; border: 1px solid #2a2a35;
  border-radius: 11px; padding: 10px; margin-bottom: 14px;
}

.user-mini { justify-content: center; }

.user-avatar {
  width: 34px; height: 34px; border-radius: 8px;
  background: #7C6AF5; color: #fff;
  font-size: 12px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}

.user-name { font-size: 12px; font-weight: 600; color: #d0d0de; margin: 0; }
.user-role { font-size: 10px; color: #5a5a70; margin: 0; }

.sidebar-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }

.nav-item {
  display: flex; align-items: center; gap: 9px;
  padding: 9px 8px; border-radius: 9px;
  text-decoration: none;
  transition: background .2s;
}

.nav-item:hover { background: rgba(255,255,255,.05); }
.nav-item--active { background: rgba(124,106,245,.15); }

.nav-icon {
  width: 30px; height: 30px; border-radius: 7px;
  display: flex; align-items: center; justify-content: center;
}

.ibg-p { background: rgba(124,106,245,.15); color: #9b8af8; }
.ibg-o { background: rgba(239,176,66,.15); color: #efb042; }
.ibg-a { background: rgba(239,176,66,.15); color: #efb042; }
.ibg-b { background: rgba(90,168,240,.12); color: #5aa8f0; }
.ibg-c { background: rgba(62,201,154,.15); color: #3ec99a; }
.ibg-t { background: rgba(136,136,154,.1); color: #8a8a9a; }
.ibg-r { background: rgba(240,114,122,.1); color: #f0727a; }

.nav-label { font-size: 12.5px; font-weight: 500; color: #c0c0d4; flex: 1; }
.nav-arr { color: #3a3a50; }

.logout-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 8px; background: none; border: none;
  color: #5a5a70; font-size: 12.5px; font-weight: 500;
  cursor: pointer; border-radius: 9px;
}

.main { padding: 24px; overflow-y: auto; }

.page-header { display: flex; align-items: center; gap: 14px; margin-bottom: 24px; }

.back-btn {
  background: #18181f; border: 1px solid #2a2a35; border-radius: 10px;
  padding: 10px; color: #7a7a92; display: flex;
}

.page-title { font-size: 20px; font-weight: 700; color: #f0f0f5; margin: 0; }

.layout { display: grid; grid-template-columns: 320px 1fr; gap: 20px; }

.panel-left { display: flex; flex-direction: column; gap: 12px; }

.catalog-header { margin-bottom: 8px; }

.filter-tabs { display: flex; gap: 6px; flex-wrap: wrap; }

.filter-tab {
  background: #18181f; border: 1px solid #2a2a35; border-radius: 8px;
  color: #7a7a92; font-size: 12px; padding: 8px 12px; cursor: pointer;
}

.filter-tab.active { background: rgba(124,106,245,.15); color: #9b8af8; border-color: rgba(124,106,245,.3); }

.loading-state, .empty-state {
  text-align: center; padding: 40px; color: #5a5a70;
}

.orders-list { display: flex; flex-direction: column; gap: 8px; }

.order-card {
  background: #18181f; border: 1px solid #2a2a35; border-radius: 12px;
  padding: 14px; cursor: pointer; transition: all .2s;
}

.order-card:hover { border-color: #3a3a50; }
.order-card--active { border-color: #7C6AF5; background: rgba(124,106,245,.08); }

.order-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
.order-num { font-weight: 700; color: #e2e2e8; }
.order-status { font-size: 10px; padding: 3px 8px; border-radius: 5px; font-weight: 600; }

.status-pending { background: rgba(239,176,66,.15); color: #efb042; }
.status-confirmed { background: rgba(90,168,240,.15); color: #5aa8f0; }
.status-completed { background: rgba(62,201,154,.15); color: #3ec99a; }
.status-cancelled { background: rgba(240,114,122,.15); color: #f0727a; }

.order-client { font-size: 14px; font-weight: 600; color: #d0d0de; }
.order-phone { font-size: 12px; color: #7a7a92; margin-bottom: 6px; }
.order-total { font-size: 15px; font-weight: 700; color: #c8c0ff; }
.order-date { font-size: 11px; color: #5a5a70; margin-top: 4px; }

.panel-right { background: #18181f; border: 1px solid #2a2a35; border-radius: 16px; padding: 20px; }

.panel-empty { display: flex; align-items: center; justify-content: center; color: #5a5a70; }

.order-detail { display: flex; flex-direction: column; gap: 20px; }

.detail-header { display: flex; justify-content: space-between; align-items: flex-start; }
.detail-header h2 { margin: 0 0 4px; font-size: 18px; color: #f0f0f5; }
.detail-header p { margin: 0; font-size: 13px; color: #7a7a92; }

.status-select {
  background: #0f0f13; border: 1px solid #2a2a35; border-radius: 8px;
  color: #c0c0d4; font-size: 13px; padding: 8px 12px;
}

.detail-section { }
.detail-section h3 { font-size: 12px; color: #5a5a70; text-transform: uppercase; letter-spacing: .05em; margin: 0 0 12px; }

.delivery-info p { margin: 0 0 6px; font-size: 13px; color: #c0c0d4; }
.delivery-info strong { color: #7a7a92; }

.items-list { display: flex; flex-direction: column; gap: 8px; }

.order-item {
  display: flex; align-items: center; gap: 12px;
  background: #0f0f13; border-radius: 10px; padding: 10px;
}

.item-img {
  width: 40px; height: 40px; border-radius: 8px;
  background: #2a2a35; overflow: hidden; flex-shrink: 0;
}

.item-img img { width: 100%; height: 100%; object-fit: cover; }
.item-img-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #5a5a70; }

.item-info { flex: 1; display: flex; flex-direction: column; }
.item-name { font-size: 13px; color: #d0d0de; }
.item-qty { font-size: 11px; color: #7a7a92; }
.item-price { font-size: 13px; font-weight: 600; color: #c8c0ff; }

.item-remove {
  background: none; border: none; color: #5a5a70; cursor: pointer;
  padding: 6px; border-radius: 6px;
}
.item-remove:hover { color: #f0727a; background: rgba(240,114,122,.1); }

.add-item-btn {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  background: none; border: 1px dashed #2a2a35; border-radius: 10px;
  color: #7a7a92; font-size: 13px; padding: 14px; cursor: pointer; margin-top: 8px;
}
.add-item-btn:hover { border-color: #7C6AF5; color: #9b8af8; }

.detail-total {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px; background: #0f0f13; border-radius: 12px;
}

.total-value { font-size: 20px; font-weight: 700; color: #c8c0ff; }

.photo-upload { }
.photo-area {
  border: 2px dashed #2a2a35; border-radius: 12px;
  height: 180px; display: flex; align-items: center; justify-content: center;
  cursor: pointer; overflow: hidden;
}
.photo-placeholder { display: flex; flex-direction: column; align-items: center; gap: 8px; color: #5a5a70; }
.photo-placeholder span { font-size: 12px; }
.preview-photo { width: 100%; height: 100%; object-fit: contain; }

.chat-messages {
  height: 200px; overflow-y: auto;
  background: #0f0f13; border-radius: 12px; padding: 12px;
  display: flex; flex-direction: column; gap: 8px;
}

.chat-msg {
  background: #18181f; border-radius: 10px; padding: 8px 12px;
  max-width: 80%; align-self: flex-start;
}

.chat-msg--own { align-self: flex-end; background: rgba(124,106,245,.15); }

.msg-text { font-size: 13px; color: #c0c0d4; }
.msg-time { font-size: 10px; color: #5a5a70; display: block; margin-top: 4px; }
.chat-empty { text-align: center; color: #5a5a70; font-size: 13px; }

.chat-input { display: flex; gap: 8px; margin-top: 12px; }
.chat-input input {
  flex: 1; background: #0f0f13; border: 1px solid #2a2a35; border-radius: 10px;
  color: #e2e2e8; font-size: 13px; padding: 10px 14px;
}
.send-btn {
  background: #7C6AF5; border: none; border-radius: 10px;
  color: #fff; padding: 10px 14px; cursor: pointer;
}

.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,.7);
  display: flex; align-items: center; justify-content: center; z-index: 1000;
}

.modal {
  background: #18181f; border: 1px solid #2a2a35; border-radius: 20px;
  width: 100%; max-width: 500px; max-height: 80vh; overflow: hidden;
}

.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 20px 24px; border-bottom: 1px solid #2a2a35;
}
.modal-header h3 { margin: 0; font-size: 16px; color: #f0f0f5; }
.modal-close { background: none; border: none; color: #5a5a70; cursor: pointer; }

.modal-body { padding: 20px; overflow-y: auto; max-height: 60vh; }

.modal-items { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }

.modal-item {
  display: flex; align-items: center; gap: 12px;
  background: #0f0f13; border-radius: 10px; padding: 12px; cursor: pointer;
}
.modal-item:hover { background: #1e1e28; }

@media (max-width: 860px) {
  .page-wrap { grid-template-columns: 1fr; }
  .sidebar { display: none; }
  .layout { grid-template-columns: 1fr; }
}
</style>