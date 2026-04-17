<template>
  <div class="account-page">
    <div class="account-header">
      <router-link to="/catalog" class="logo-link">
        <span class="logo-text">FAM</span>
      </router-link>
      <div class="header-right">
        <span class="user-name">{{ client?.name }}</span>
        <button @click="logout" class="logout-btn">Выйти</button>
      </div>
    </div>

    <div class="account-content">
      <div class="info-card" v-if="client">
        <div class="info-row">
          <span class="info-label">Телефон</span>
          <span class="info-value">{{ client.phone }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Бонусы</span>
          <span class="info-value bonus">{{ client.bonuses || 0 }} ₽</span>
        </div>
      </div>

      <div class="orders-section">
        <h2>Мои заказы</h2>
        
        <div v-if="loading" class="loading">Загрузка...</div>
        <div v-else-if="orders.length === 0" class="empty">
          <p>Заказов пока нет</p>
          <router-link to="/catalog">Перейти в каталог</router-link>
        </div>
        <div v-else class="orders-list">
          <div v-for="order in orders" :key="order.id" class="order-card"
            :class="{ 'order-card--active': selectedOrder?.id === order.id }"
            @click="selectOrder(order)">
            <div class="order-header">
              <span class="order-num">Заказ № {{ order.id }}</span>
              <span class="order-status" :class="'status-' + order.status">{{ statusText(order.status) }}</span>
            </div>
            <div class="order-date">{{ formatDate(order.created_at) }}</div>
            <div class="order-total">{{ formatPrice(order.total_amount) }}</div>
          </div>
        </div>
      </div>

      <div v-if="selectedOrder" class="chat-section">
        <div class="chat-header">
          <h3>Чат по заказу #{{ selectedOrder.id }}</h3>
          <button class="close-chat" @click="selectedOrder = null">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="chat-messages" ref="chatContainer">
          <div v-for="msg in messages" :key="msg.id" class="chat-message"
            :class="{ 'chat-message--own': msg.sender === 'admin' }">
            <span class="msg-text">{{ msg.text }}</span>
            <span class="msg-time">{{ formatTime(msg.created_at) }}</span>
          </div>
          <div v-if="messages.length === 0" class="chat-empty">Начните общение</div>
        </div>
        <div class="chat-input">
          <input v-model="newMessage" placeholder="Сообщение..." @keyup.enter="sendMessage"/>
          <button @click="sendMessage">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

export default {
  name: 'AccountPage',
  setup() {
    const router = useRouter()
    const client = ref(null)
    const orders = ref([])
    const loading = ref(false)
    const selectedOrder = ref(null)
    const messages = ref([])
    const newMessage = ref('')
    const chatContainer = ref(null)

    const statusText = (s) => ({
      pending: 'Новый', confirmed: 'Подтверждён', preparing: 'Готовится',
      ready: 'Готов', delivered: 'Доставлен', cancelled: 'Отменён'
    }[s] || s)

    const formatDate = (d) => d ? new Date(d).toLocaleDateString('ru-RU') : ''
    const formatTime = (d) => d ? new Date(d).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : ''
    const formatPrice = (p) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(p)

    const logout = () => {
      localStorage.removeItem('client')
      router.push('/')
    }

    const loadOrders = async () => {
      if (!client.value) return
      loading.value = true
      try {
        const res = await axios.get('/api/shop/client-orders', {
          headers: { 'x-client-id': client.value.id }
        })
        orders.value = res.data.orders || []
      } catch (e) { console.error(e) }
      finally { loading.value = false }
    }

    const selectOrder = async (order) => {
      selectedOrder.value = order
      try {
        const res = await axios.get(`/api/shop/order/${order.id}/messages`)
        messages.value = res.data.messages || []
        nextTick(() => {
          if (chatContainer.value) chatContainer.value.scrollTop = chatContainer.value.scrollHeight
        })
      } catch (e) { console.error(e) }
    }

    const sendMessage = async () => {
      if (!newMessage.value.trim() || !selectedOrder.value) return
      try {
        await axios.post(`/api/shop/order/${selectedOrder.value.id}/messages`, {
          text: newMessage.value,
          from: 'client'
        })
        messages.value.push({
          id: Date.now(),
          text: newMessage.value,
          sender: 'client',
          created_at: new Date().toISOString()
        })
        newMessage.value = ''
        nextTick(() => {
          if (chatContainer.value) chatContainer.value.scrollTop = chatContainer.value.scrollHeight
        })
      } catch (e) { console.error(e) }
    }

    onMounted(() => {
      const stored = localStorage.getItem('client')
      if (stored) {
        client.value = JSON.parse(stored)
        loadOrders()
      } else {
        router.push('/login')
      }
    })

    return {
      client, orders, loading, selectedOrder, messages, newMessage, chatContainer,
      statusText, formatDate, formatTime, formatPrice, logout, loadOrders, selectOrder, sendMessage
    }
  }
}
</script>

<style scoped>
.account-page {
  min-height: 100vh;
  background: var(--bg);
}

.account-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: var(--bg2);
  border-bottom: 1px solid var(--line);
}

.logo-link {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  text-decoration: none;
}

.logo-text {
  font-family: 'Playfair Display', serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--accent);
}

.logo-sub {
  font-family: 'Playfair Display', serif;
  font-size: 0.8rem;
  color: var(--txt2);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-name {
  font-size: 0.9rem;
  color: var(--txt);
}

.logout-btn {
  background: none;
  border: none;
  color: var(--txt3);
  font-size: 0.85rem;
  cursor: pointer;
}

.account-content {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px 20px;
}

.info-card {
  background: var(--bg2);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.info-label {
  font-size: 0.85rem;
  color: var(--txt3);
}

.info-value {
  font-size: 0.95rem;
  color: var(--txt);
}

.info-value.bonus {
  color: var(--accent);
  font-weight: 600;
}

.orders-section h2 {
  font-family: 'Playfair Display', serif;
  font-size: 1.5rem;
  font-weight: 400;
  color: var(--txt);
  margin: 0 0 20px;
}

.loading, .empty {
  text-align: center;
  padding: 40px;
  color: var(--txt3);
}

.empty a {
  color: var(--accent);
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-card {
  background: var(--bg2);
  border-radius: 14px;
  padding: 16px;
  cursor: pointer;
  transition: border-color .2s;
}

.order-card--active {
  border: 1px solid var(--accent);
}

.order-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.order-num {
  font-family: 'Playfair Display', serif;
  font-size: 1rem;
  color: var(--txt);
}

.order-status {
  font-size: 0.7rem;
  padding: 4px 10px;
  border-radius: 6px;
}

.status-pending { background: rgba(200,184,154,0.12); color: var(--accent); }
.status-confirmed, .status-preparing, .status-ready { background: rgba(100,160,100,0.12); color: #7db87d; }
.status-delivered { background: rgba(100,160,100,0.2); color: #7db87d; }
.status-cancelled { background: rgba(200,80,80,0.12); color: #c06060; }

.order-date {
  font-size: 0.8rem;
  color: var(--txt3);
  margin-bottom: 6px;
}

.order-total {
  font-family: 'Playfair Display', serif;
  font-size: 1.1rem;
  color: var(--txt);
}

.chat-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg2);
  border-top: 1px solid var(--line);
  padding: 16px;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.chat-header h3 {
  font-size: 1rem;
  color: var(--txt);
  margin: 0;
}

.close-chat {
  background: none;
  border: none;
  color: var(--txt3);
  cursor: pointer;
}

.chat-messages {
  height: 200px;
  overflow-y: auto;
  background: var(--bg);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.chat-message {
  background: var(--bg2);
  border-radius: 10px;
  padding: 10px 14px;
  max-width: 80%;
  align-self: flex-start;
}

.chat-message--own {
  align-self: flex-end;
  background: rgba(200,184,154,0.15);
}

.msg-text {
  font-size: 0.9rem;
  color: var(--txt);
}

.msg-time {
  font-size: 0.7rem;
  color: var(--txt3);
  display: block;
  margin-top: 4px;
}

.chat-empty {
  text-align: center;
  color: var(--txt3);
}

.chat-input {
  display: flex;
  gap: 10px;
}

.chat-input input {
  flex: 1;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 12px 14px;
  color: var(--txt);
}

.chat-input button {
  background: var(--accent);
  border: none;
  border-radius: 10px;
  padding: 12px 16px;
  color: #fff;
  cursor: pointer;
}
</style>