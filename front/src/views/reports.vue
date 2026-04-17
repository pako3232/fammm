<template>
  <div class="reports-wrap">
    <!-- Sidebar -->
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
          <p class="user-role">Флорист</p>
        </div>
      </div>

      <nav class="sidebar-nav">
        <router-link v-for="item in menuItems" :key="item.route" :to="item.route" class="nav-item"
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

    <!-- Main -->
    <main class="main">
      <div class="page-hdr">
        <h1 class="page-title">Отчёты и аналитика</h1>
      </div>

      <!-- Filters -->
      <div class="filters-panel">
        <div class="filter-group">
          <label class="filter-label">Период:</label>
          <div class="date-inputs">
            <input type="date" v-model="filters.startDate" class="date-input" @change="loadReports">
            <span class="date-sep">—</span>
            <input type="date" v-model="filters.endDate" class="date-input" @change="loadReports">
          </div>
        </div>
        <div class="filter-group">
          <label class="filter-label">Быстрые периоды:</label>
          <div class="quick-filters">
            <button 
              v-for="period in quickPeriods" 
              :key="period.label"
              class="quick-btn"
              :class="{ active: currentPeriod === period.label }"
              @click="setPeriod(period)"
            >
              {{ period.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Загрузка отчётов...</p>
      </div>

      <div v-else class="reports-content">
        <!-- Summary Stats -->
        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-icon si-revenue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Выручка</p>
              <p class="stat-value">{{ formatMoney(summary.totalRevenue) }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon si-sales">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M3 3v18h18M18 9l-5 5-4-4-3 3" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Продаж</p>
              <p class="stat-value">{{ summary.totalSales }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon si-avg">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" stroke-linecap="round"/>
                <circle cx="9" cy="14" r="4"/>
                <path d="M15 11l3 3 4-4" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Средний чек</p>
              <p class="stat-value">{{ formatMoney(summary.avgCheck) }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon si-clients">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke-linecap="round"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Клиентов</p>
              <p class="stat-value">{{ summary.uniqueClients }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon si-discount">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" stroke-linecap="round"/>
                <line x1="7" y1="7" x2="7.01" y2="7"/>
              </svg>
            </div>
            <div class="stat-info">
              <p class="stat-label">Скидки</p>
              <p class="stat-value">{{ formatMoney(summary.totalDiscounts) }}</p>
            </div>
          </div>
        </div>

        <!-- Charts Row 1 -->
        <div class="charts-row">
          <!-- Sales by Day Chart -->
          <div class="chart-card large">
            <h3 class="chart-title">Динамика продаж по дням</h3>
            <div class="chart-container">
              <Line :data="salesByDayChartData" :options="chartOptions" />
            </div>
          </div>

          <!-- Category Stats -->
          <div class="chart-card">
            <h3 class="chart-title">Продажи by категориям</h3>
            <div class="chart-container">
              <Doughnut :data="categoryStatsChartData" :options="chartOptions" />
            </div>
          </div>
        </div>

        <!-- Charts Row 2 -->
        <div class="charts-row">
          <!-- Top Products -->
          <div class="chart-card">
            <h3 class="chart-title">Топ товаров</h3>
            <div class="chart-container">
              <Bar :data="topProductsChartData" :options="chartOptions" />
            </div>
            <div class="top-list">
              <div v-for="(product, idx) in topProducts" :key="product.id" class="top-item">
                <span class="top-rank">#{{ idx + 1 }}</span>
                <div class="top-info">
                  <span class="top-name">{{ product.name }}</span>
                  <span class="top-meta">{{ product.category_name || 'Без категории' }}</span>
                </div>
                <span class="top-value">{{ formatMoney(product.totalRevenue) }}</span>
              </div>
            </div>
          </div>

          <!-- Florist Stats -->
          <div class="chart-card">
            <h3 class="chart-title">Эффективность флористов</h3>
            <div class="chart-container">
              <Pie :data="floristStatsChartData" :options="chartOptions" />
            </div>
            <div class="florist-list">
              <div v-for="florist in floristStats" :key="florist.id" class="florist-item">
                <div class="florist-info">
                  <span class="florist-name">{{ florist.name }}</span>
                  <span class="florist-meta">{{ florist.salesCount }} продаж</span>
                </div>
                <div class="florist-stats">
                  <span class="florist-rev">{{ formatMoney(florist.totalRevenue) }}</span>
                  <span class="florist-avg">ср. {{ formatMoney(florist.avgCheck) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Charts Row 3 -->
        <div class="charts-row">
          <!-- Hourly Stats -->
          <div class="chart-card">
            <h3 class="chart-title">Продажи by часам</h3>
            <div class="chart-container">
              <Bar :data="hourlyStatsChartData" :options="chartOptions" />
            </div>
          </div>

          <!-- Day of Week Stats -->
          <div class="chart-card">
            <h3 class="chart-title">Продажи by дням недели</h3>
            <div class="chart-container">
              <Bar :data="dayOfWeekChartData" :options="chartOptions" />
            </div>
          </div>
        </div>

        <!-- Top Clients -->
        <div class="chart-card full-width">
          <h3 class="chart-title">Топ клиентов</h3>
          <div class="clients-table">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Клиент</th>
                  <th>Телефон</th>
                  <th>Покупок</th>
                  <th>Потрачено</th>
                  <th>Бонусы</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(client, idx) in topClients" :key="client.id">
                  <td class="rank-cell">#{{ idx + 1 }}</td>
                  <td>{{ client.name }}</td>
                  <td>{{ client.phoneNumber }}</td>
                  <td>{{ client.salesCount }}</td>
                  <td class="money-cell">{{ formatMoney(client.totalSpent) }}</td>
                  <td class="bonus-cell">{{ client.currentBonuses }} ₽</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Product Timeline -->
        <div class="chart-card full-width" v-if="selectedProduct">
          <div class="chart-header-flex">
            <h3 class="chart-title">Динамика продаж: {{ selectedProduct.name }}</h3>
            <button class="close-btn" @click="selectedProduct = null">×</button>
          </div>
          <div class="chart-container">
            <Line :data="productTimelineChartData" :options="chartOptions" />
          </div>
        </div>

        <!-- Products with timeline trigger -->
        <div class="chart-card full-width">
          <h3 class="chart-title">Все товары (нажмите для детализации)</h3>
          <div class="products-grid">
            <div 
              v-for="product in topProducts" 
              :key="product.id"
              class="product-card"
              @click="showProductTimeline(product)"
            >
              <div class="product-img">
                <img v-if="product.image_path" :src="'http://localhost:3000/uploads/' + product.image_path" :alt="product.name">
                <div v-else class="product-placeholder">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14h-3v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z" stroke-linecap="round"/>
                    <path d="M9 14h6v6H9z" stroke-linecap="round"/>
                  </svg>
                </div>
              </div>
              <div class="product-info">
                <span class="product-name">{{ product.name }}</span>
                <span class="product-meta">{{ product.category_name }}</span>
              </div>
              <div class="product-stats">
                <span class="product-qty">{{ product.totalQuantity }} шт.</span>
                <span class="product-rev">{{ formatMoney(product.totalRevenue) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import axios from 'axios'
import { Line, Bar, Doughnut, Pie } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

import { useRouter } from 'vue-router'

const API_URL = 'http://localhost:3000'

export default {
  name: 'ReportsPage',
  components: {
    Line,
    Bar,
    Doughnut,
    Pie
  },
  setup() {
    const router = useRouter()
    const username = localStorage.getItem('username') || 'Флорист'
    const initials = username.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    function logout() { localStorage.clear(); router.push('/login') }
    return { username, initials, logout }
  },
  data() {
    return {
      sidebarCollapsed: false,
      menuItems: [
        { text: 'Главная', route: '/florist', iconBg: 'ibg-p', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke-linecap="round"/><path d="M9 22V12h6v10" stroke-linecap="round"/></svg>` },
        { text: 'Новая продажа', route: '/saleForm', iconBg: 'ibg-a', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
        { text: 'Каталог', route: '/catalog', iconBg: 'ibg-b', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/></svg>` },
        { text: 'Клиенты', route: '/clients', iconBg: 'ibg-t', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/></svg>` },
        { text: 'Отчёты', route: '/reports', iconBg: 'ibg-g', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>` },
        { text: 'Списания', route: '/writeoff', iconBg: 'ibg-r', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/></svg>` },
      ],
      loading: true,
      filters: {
        startDate: '',
        endDate: ''
      },
      currentPeriod: null,
      quickPeriods: [
        { label: 'Сегодня', days: 0 },
        { label: '3 дня', days: 3 },
        { label: 'Неделя', days: 7 },
        { label: 'Месяц', days: 30 },
        { label: 'Квартал', days: 90 },
        { label: 'Год', days: 365 }
      ],
      summary: {},
      salesByDay: [],
      topProducts: [],
      floristStats: [],
      categoryStats: [],
      hourlyStats: [],
      dayOfWeekStats: [],
      topClients: [],
      productTimeline: [],
      selectedProduct: null,
      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: '#c0c0d4',
              font: { size: 11 }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: '#5a5a70', font: { size: 10 } },
            grid: { color: '#2a2a35' }
          },
          y: {
            ticks: { color: '#5a5a70', font: { size: 10 } },
            grid: { color: '#2a2a35' }
          }
        }
      }
    }
  },
  computed: {
    salesByDayChartData() {
      const labels = this.salesByDay.map(d => {
        const date = new Date(d.date)
        return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
      })
      return {
        labels,
        datasets: [
          {
            label: 'Выручка (₽)',
            data: this.salesByDay.map(d => d.revenue),
            borderColor: '#7C6AF5',
            backgroundColor: 'rgba(124, 106, 245, 0.1)',
            fill: true,
            tension: 0.4
          },
          {
            label: 'Количество продаж',
            data: this.salesByDay.map(d => d.salesCount),
            borderColor: '#3ec99a',
            backgroundColor: 'rgba(62, 201, 154, 0.1)',
            fill: true,
            tension: 0.4,
            yAxisID: 'y1'
          }
        ]
      }
    },
    topProductsChartData() {
      const labels = this.topProducts.slice(0, 8).map(p => {
        const name = p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name
        return name
      })
      return {
        labels,
        datasets: [{
          label: 'Выручка (₽)',
          data: this.topProducts.slice(0, 8).map(p => p.totalRevenue),
          backgroundColor: [
            '#7C6AF5', '#3ec99a', '#efb042', '#f0727a',
            '#5aa8f0', '#a78bfa', '#f472b6', '#34d399'
          ]
        }]
      }
    },
    categoryStatsChartData() {
      return {
        labels: this.categoryStats.map(c => c.name),
        datasets: [{
          data: this.categoryStats.map(c => c.totalRevenue),
          backgroundColor: [
            '#7C6AF5', '#3ec99a', '#efb042', '#f0727a',
            '#5aa8f0', '#a78bfa', '#f472b6'
          ]
        }]
      }
    },
    floristStatsChartData() {
      return {
        labels: this.floristStats.map(f => f.name),
        datasets: [{
          data: this.floristStats.map(f => f.totalRevenue),
          backgroundColor: [
            '#7C6AF5', '#3ec99a', '#efb042', '#f0727a',
            '#5aa8f0', '#a78bfa', '#f472b6', '#34d399'
          ]
        }]
      }
    },
    hourlyStatsChartData() {
      const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`)
      const data = new Array(24).fill(0)
      this.hourlyStats.forEach(h => {
        const hour = parseInt(h.hour)
        if (hour >= 0 && hour < 24) {
          data[hour] = h.revenue
        }
      })
      return {
        labels: hours,
        datasets: [{
          label: 'Выручка (₽)',
          data,
          backgroundColor: '#7C6AF5'
        }]
      }
    },
    dayOfWeekChartData() {
      return {
        labels: this.dayOfWeekStats.map(d => d.dayName),
        datasets: [{
          label: 'Выручка (₽)',
          data: this.dayOfWeekStats.map(d => d.revenue),
          backgroundColor: '#3ec99a'
        }]
      }
    },
    productTimelineChartData() {
      const labels = this.productTimeline.map(d => {
        const date = new Date(d.date)
        return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
      })
      return {
        labels,
        datasets: [{
          label: 'Выручка (₽)',
          data: this.productTimeline.map(d => d.revenue),
          borderColor: '#efb042',
          backgroundColor: 'rgba(239, 176, 66, 0.1)',
          fill: true,
          tension: 0.4
        }]
      }
    }
  },
  mounted() {
    this.setDefaultPeriod()
    this.loadReports()
  },
  methods: {
    setDefaultPeriod() {
      const today = new Date()
      const monthAgo = new Date()
      monthAgo.setMonth(monthAgo.getMonth() - 1)
      this.filters.endDate = today.toISOString().split('T')[0]
      this.filters.startDate = monthAgo.toISOString().split('T')[0]
    },
    setPeriod(period) {
      this.currentPeriod = period.label
      const today = new Date()
      const startDate = new Date()
      
      if (period.days === 0) {
        // Сегодня
        this.filters.startDate = today.toISOString().split('T')[0]
        this.filters.endDate = today.toISOString().split('T')[0]
      } else {
        startDate.setDate(startDate.getDate() - period.days)
        this.filters.startDate = startDate.toISOString().split('T')[0]
        this.filters.endDate = today.toISOString().split('T')[0]
      }
      this.loadReports()
    },
    async loadReports() {
      this.loading = true
      const params = {
        startDate: this.filters.startDate,
        endDate: this.filters.endDate
      }

      try {
        const [
          summaryRes,
          salesByDayRes,
          topProductsRes,
          floristStatsRes,
          categoryStatsRes,
          hourlyStatsRes,
          dayOfWeekRes,
          topClientsRes
        ] = await Promise.all([
          axios.get(`${API_URL}/api/reports/summary`, { params }),
          axios.get(`${API_URL}/api/reports/salesByDay`, { params }),
          axios.get(`${API_URL}/api/reports/topProducts`, { params }),
          axios.get(`${API_URL}/api/reports/floristStats`, { params }),
          axios.get(`${API_URL}/api/reports/categoryStats`, { params }),
          axios.get(`${API_URL}/api/reports/hourlyStats`, { params }),
          axios.get(`${API_URL}/api/reports/dayOfWeekStats`, { params }),
          axios.get(`${API_URL}/api/reports/topClients`, { params })
        ])

        this.summary = summaryRes.data.info || {}
        this.salesByDay = salesByDayRes.data.info || []
        this.topProducts = topProductsRes.data.info || []
        this.floristStats = floristStatsRes.data.info || []
        this.categoryStats = categoryStatsRes.data.info || []
        this.hourlyStats = hourlyStatsRes.data.info || []
        this.dayOfWeekStats = dayOfWeekRes.data.info || []
        this.topClients = topClientsRes.data.info || []
      } catch (error) {
        console.error('Ошибка загрузки отчетов:', error)
      } finally {
        this.loading = false
      }
    },
    async showProductTimeline(product) {
      this.selectedProduct = product
      try {
        const params = {
          productId: product.id,
          startDate: this.filters.startDate,
          endDate: this.filters.endDate
        }
        const res = await axios.get(`${API_URL}/api/reports/productTimeline`, { params })
        this.productTimeline = res.data.info || []
      } catch (error) {
        console.error('Ошибка загрузки:', error)
      }
    },
    formatMoney(value) {
      if (!value && value !== 0) return '0 ₽'
      return Math.round(value).toLocaleString('ru-RU') + ' ₽'
    }
  }
}
</script>

<style scoped>
.reports-wrap {
  min-height: 100vh;
  background: #0f0f13;
  display: grid;
  grid-template-columns: 200px 1fr;
}

.sidebar {
  width: 220px;
  min-width: 220px;
  background: #18181f;
  border-right: 1px solid #2a2a35;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  transition: width .25s, min-width .25s;
  overflow: hidden;
  position: sticky;
  top: 0;
  height: 100vh;
  flex-shrink: 0;
  z-index: 10;
}
.sidebar.collapsed { width: 60px; min-width: 60px; }

.sidebar-top { display: flex; align-items: center; justify-content: space-between; padding: 0 4px 18px; flex-shrink: 0; }
.collapse-btn { background: none; border: 1px solid #2a2a35; border-radius: 7px; color: #5a5a70; cursor: pointer; padding: 5px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: border-color .2s, color .2s, background .2s; }
.collapse-btn:hover { border-color: #7C6AF5; color: #9b8af8; background: rgba(124,106,245,.08); }

.sidebar-user { display: flex; align-items: center; gap: 9px; background: #0f0f13; border: 1px solid #2a2a35; border-radius: 11px; padding: 10px; margin-bottom: 14px; overflow: hidden; flex-shrink: 0; }
.user-mini { justify-content: center; padding: 8px; }
.user-avatar { width: 34px; height: 34px; border-radius: 8px; background: #7C6AF5; color: #fff; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.user-name { font-size: 12px; font-weight: 600; color: #d0d0de; margin: 0 0 2px; white-space: nowrap; }
.user-role { font-size: 10px; color: #5a5a70; margin: 0; }

.sidebar-nav { display: flex; flex-direction: column; gap: 2px; flex: 1; overflow: hidden; }
.nav-item { display: flex; align-items: center; gap: 9px; padding: 9px 8px; border-radius: 9px; text-decoration: none; transition: background .2s; overflow: hidden; white-space: nowrap; flex-shrink: 0; }
.sidebar.collapsed .nav-item { justify-content: center; padding: 9px; }
.nav-item:hover { background: rgba(255,255,255,.05); }
.nav-item.router-link-active { background: rgba(124,106,245,.12); }
.nav-item.router-link-active .nav-label { color: #c8c0ff; font-weight: 600; }
.nav-icon { width: 30px; height: 30px; border-radius: 7px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
.ibg-p { background: rgba(124,106,245,.15); color: #9b8af8; }
.ibg-a { background: rgba(239,176,66,.15); color: #efb042; }
.ibg-b { background: rgba(90,168,240,.12); color: #5aa8f0; }
.ibg-t { background: rgba(62,201,154,.15); color: #3ec99a; }
.ibg-g { background: rgba(136,136,154,.1); color: #8a8a9a; }
.ibg-r { background: rgba(240,114,122,.1); color: #f0727a; }
.nav-label { font-size: 12.5px; font-weight: 500; color: #c0c0d4; flex: 1; overflow: hidden; text-overflow: ellipsis; }
.nav-arr { color: #3a3a50; flex-shrink: 0; transition: transform .2s; }
.nav-item:hover .nav-arr { transform: translateX(2px); color: #6b6b80; }

.logout-btn { display: flex; align-items: center; justify-content: flex-start; gap: 8px; padding: 9px 8px; background: none; border: none; color: #5a5a70; font-size: 12.5px; font-weight: 500; cursor: pointer; border-radius: 9px; font-family: inherit; margin-top: 6px; transition: color .2s, background .2s; width: 100%; overflow: hidden; white-space: nowrap; flex-shrink: 0; }
.sidebar.collapsed .logout-btn { justify-content: center; }
.logout-btn:hover { color: #f0727a; background: rgba(240,114,122,.07); }

.main {
  padding: 28px 32px;
  overflow-y: auto;
}

.page-hdr {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #f0f0f5;
  margin: 0;
}

/* Filters */
.filters-panel {
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 14px;
  padding: 16px 20px;
  margin-bottom: 22px;
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label {
  font-size: 12px;
  font-weight: 600;
  color: #5a5a70;
  text-transform: uppercase;
  letter-spacing: .05em;
}

.date-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input {
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 8px;
  padding: 8px 12px;
  color: #e2e2e8;
  font-size: 13px;
  font-family: inherit;
}

.date-input:focus {
  outline: none;
  border-color: #7C6AF5;
}

.date-sep {
  color: #5a5a70;
  font-size: 13px;
}

.quick-filters {
  display: flex;
  gap: 6px;
}

.quick-btn {
  background: rgba(255,255,255,.04);
  border: 1px solid #2a2a35;
  border-radius: 7px;
  padding: 6px 12px;
  color: #8888a0;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all .2s;
  font-family: inherit;
}

.quick-btn:hover {
  background: rgba(255,255,255,.07);
  color: #d0d0de;
}

.quick-btn.active {
  background: rgba(124,106,245,.15);
  border-color: rgba(124,106,245,.4);
  color: #9b8af8;
}

/* Loading */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 60px;
  color: #5a5a70;
  font-size: 14px;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 2px solid #2a2a35;
  border-top-color: #7C6AF5;
  border-radius: 50%;
  animation: sp .8s linear infinite;
}

@keyframes sp {
  to { transform: rotate(360deg); }
}

/* Stats */
.stats-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  margin-bottom: 22px;
}

.stat-card {
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 14px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-icon {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.si-revenue { background: rgba(124,106,245,.15); color: #9b8af8; }
.si-sales { background: rgba(62,201,154,.15); color: #3ec99a; }
.si-avg { background: rgba(239,176,66,.15); color: #efb042; }
.si-clients { background: rgba(90,168,240,.15); color: #5aa8f0; }
.si-discount { background: rgba(240,114,122,.15); color: #f0727a; }

.stat-info {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 11px;
  color: #5a5a70;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .05em;
  margin: 0 0 4px;
}

.stat-value {
  font-size: 18px;
  font-weight: 700;
  color: #e2e2e8;
  margin: 0;
}

/* Charts */
.charts-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.chart-card {
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 14px;
  padding: 18px;
}

.chart-card.large {
  grid-column: span 1;
}

.chart-card.full-width {
  grid-column: 1 / -1;
}

.chart-header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: #d0d0de;
  margin: 0 0 14px;
}

.chart-header-flex .chart-title {
  margin: 0;
}

.chart-container {
  height: 220px;
  position: relative;
}

.close-btn {
  background: rgba(255,255,255,.05);
  border: none;
  color: #5a5a70;
  font-size: 20px;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all .2s;
}

.close-btn:hover {
  background: rgba(240,114,122,.15);
  color: #f0727a;
}

/* Top List */
.top-list {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 180px;
  overflow-y: auto;
}

.top-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: #0f0f13;
  border-radius: 8px;
}

.top-rank {
  font-size: 11px;
  font-weight: 700;
  color: #5a5a70;
  width: 24px;
  text-align: center;
}

.top-info {
  flex: 1;
  min-width: 0;
}

.top-name {
  display: block;
  font-size: 12px;
  color: #c0c0d4;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.top-meta {
  display: block;
  font-size: 10px;
  color: #5a5a70;
}

.top-value {
  font-size: 12px;
  font-weight: 600;
  color: #3ec99a;
}

/* Florist List */
.florist-list {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 180px;
  overflow-y: auto;
}

.florist-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px;
  background: #0f0f13;
  border-radius: 8px;
}

.florist-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.florist-name {
  font-size: 12px;
  color: #c0c0d4;
  font-weight: 500;
}

.florist-meta {
  font-size: 10px;
  color: #5a5a70;
}

.florist-stats {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.florist-rev {
  font-size: 12px;
  font-weight: 600;
  color: #3ec99a;
}

.florist-avg {
  font-size: 10px;
  color: #5a5a70;
}

/* Clients Table */
.clients-table {
  overflow-x: auto;
}

.clients-table table {
  width: 100%;
  border-collapse: collapse;
}

.clients-table th,
.clients-table td {
  padding: 10px 14px;
  text-align: left;
  font-size: 12px;
}

.clients-table th {
  color: #5a5a70;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .05em;
  font-size: 10px;
  border-bottom: 1px solid #2a2a35;
}

.clients-table td {
  color: #c0c0d4;
  border-bottom: 1px solid #1a1a25;
}

.rank-cell {
  color: #5a5a70 !important;
  font-weight: 600;
}

.money-cell {
  color: #3ec99a !important;
  font-weight: 600;
}

.bonus-cell {
  color: #efb042 !important;
  font-weight: 500;
}

/* Products Grid */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 10px;
}

.product-card {
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all .2s;
}

.product-card:hover {
  border-color: rgba(124,106,245,.4);
  background: #14141c;
  transform: translateY(-2px);
}

.product-img {
  width: 100%;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 10px;
  background: #18181f;
}

.product-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3a3a50;
}

.product-info {
  margin-bottom: 8px;
}

.product-name {
  display: block;
  font-size: 13px;
  color: #e2e2e8;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-meta {
  display: block;
  font-size: 10px;
  color: #5a5a70;
}

.product-stats {
  display: flex;
  justify-content: space-between;
}

.product-qty {
  font-size: 11px;
  color: #6b6b80;
}

.product-rev {
  font-size: 12px;
  font-weight: 600;
  color: #3ec99a;
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #18181f;
}

::-webkit-scrollbar-thumb {
  background: #2a2a35;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #3a3a50;
}

@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 860px) {
  .reports-wrap {
    grid-template-columns: 1fr;
  }
  .sidebar {
    display: none;
  }
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  .charts-row {
    grid-template-columns: 1fr;
  }
  .filters-panel {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>