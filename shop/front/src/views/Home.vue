<template>
  <div class="home-page">
    <div class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Добро пожаловать в наш цветочный магазин</h1>
        <p class="hero-subtitle">Свежие цветы, букеты и подарки с доставкой по городу</p>
        
        <div class="hero-description">
          <p>Мы предлагаем широкий ассортимент свежесрезанных цветов, красивых букетов и подарков для любого случая.</p>
          <p>Работаем ежедневно с 9:00 до 21:00</p>
        </div>

        <div class="hero-actions">
          <button class="btn btn-primary" @click="$router.push('/catalog')">
            Перейти в каталог
          </button>
          <button 
            class="btn btn-outline" 
            @click="$router.push('/cart')"
            :disabled="cart.totalItems === 0"
          >
            Перейти в корзину ({{ cart.totalItems }})
          </button>
        </div>
      </div>
      
      <div class="hero-image">
        <img 
          src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E"
          alt="Свежие цветы"
        >
        <div class="hero-image-caption">
          <h3>Свежие цветы каждый день</h3>
          <p>Только качественные и свежие цветы</p>
        </div>
      </div>
    </div>

    <div class="features-section">
      <div class="feature-card">
        <div class="feature-icon">🚚</div>
        <h3>Доставка</h3>
        <p>Быстрая доставка по городу в удобное для вас время</p>
      </div>

      <div class="feature-card">
        <div class="feature-icon">🎁</div>
        <h3>Подарки</h3>
        <p>Широкий выбор подарков и упаковки</p>
      </div>

      <div class="feature-card">
        <div class="feature-icon">⭐</div>
        <h3>Качество</h3>
        <p>Только свежие и качественные цветы</p>
      </div>
    </div>

    <div class="orders-section">
      <h2>Последние заказы</h2>
      
      <div v-if="recentOrders.length === 0" class="no-orders">
        <p>У вас пока нет заказов. <router-link to="/catalog">Начните покупки</router-link>!</p>
      </div>
      
      <div v-else class="orders-grid">
        <div 
          v-for="order in recentOrders" 
          :key="order.id" 
          class="order-card"
        >
          <h4>Заказ №{{ order.id }}</h4>
          <p class="order-date">{{ formatDate(order.created_at) }}</p>
          <div class="order-info">
            <span>Сумма:</span>
            <span class="order-price">{{ formatPrice(order.total_amount) }}</span>
          </div>
          <div class="order-info">
            <span>Статус:</span>
            <span :class="['status-badge', getStatusColor(order.status)]">
              {{ getStatusText(order.status) }}
            </span>
          </div>
          <button class="btn btn-text" @click="$router.push(`/orders`)">
            Подробнее
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useCartStore } from '../stores/cart'

export default {
  name: 'Home',
  setup() {
    const cart = useCartStore()
    const recentOrders = ref([])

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

    const loadRecentOrders = async () => {
      try {
        // Здесь можно добавить загрузку последних заказов пользователя
        // Пока оставим пустым, так как нет авторизации
      } catch (error) {
        console.error('Ошибка загрузки заказов:', error)
      }
    }

    onMounted(() => {
      loadRecentOrders()
    })

    return {
      cart,
      recentOrders,
      getStatusText,
      getStatusColor,
      formatDate,
      formatPrice
    }
  }
}
</script>

<style scoped>
.home-page {
  padding: 16px 0;
}

/* Hero Section */
.hero-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  margin-bottom: 48px;
}

.hero-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.hero-title {
  font-size: 2rem;
  font-weight: bold;
  color: #333;
  margin: 0 0 8px 0;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 1.1rem;
  color: #666;
  margin: 0 0 16px 0;
}

.hero-description {
  color: #555;
  line-height: 1.6;
  margin-bottom: 24px;
}

.hero-description p {
  margin: 0 0 8px 0;
}

.hero-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.hero-image {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.hero-image img {
  width: 100%;
  height: 400px;
  object-fit: cover;
  display: block;
}

.hero-image-caption {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  padding: 24px 16px 16px;
  color: white;
}

.hero-image-caption h3 {
  margin: 0 0 4px 0;
  font-size: 1.2rem;
}

.hero-image-caption p {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.9;
}

/* Features Section */
.features-section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 48px;
}

.feature-card {
  background: white;
  border-radius: 8px;
  padding: 24px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 16px;
}

.feature-card h3 {
  margin: 0 0 8px 0;
  font-size: 1.1rem;
  color: #333;
}

.feature-card p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

/* Orders Section */
.orders-section h2 {
  margin: 0 0 24px 0;
  font-size: 1.5rem;
  color: #333;
}

.no-orders {
  background: #f5f5f5;
  padding: 24px;
  border-radius: 8px;
  text-align: center;
  color: #666;
}

.no-orders a {
  color: #1976d2;
  text-decoration: none;
  font-weight: 500;
}

.orders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.order-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.order-card h4 {
  margin: 0 0 8px 0;
  font-size: 1rem;
  color: #333;
}

.order-date {
  color: #666;
  font-size: 0.85rem;
  margin: 0 0 16px 0;
}

.order-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 0.9rem;
}

.order-price {
  font-weight: bold;
  color: #333;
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

/* Buttons */
.btn {
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 1rem;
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

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-outline {
  background: transparent;
  color: #1976d2;
  border: 1px solid #1976d2;
}

.btn-outline:hover {
  background: #f5f5f5;
}

.btn-outline:disabled {
  border-color: #ccc;
  color: #ccc;
  cursor: not-allowed;
}

.btn-text {
  background: none;
  border: none;
  color: #1976d2;
  padding: 8px 0;
  font-weight: 500;
}

.btn-text:hover {
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 768px) {
  .hero-section {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .hero-title {
    font-size: 1.5rem;
  }

  .hero-image img {
    height: 250px;
  }

  .features-section {
    grid-template-columns: 1fr;
  }

  .hero-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
    text-align: center;
  }
}
</style>