<template>
  <div class="florist-wrap">
    <aside class="sidebar">
      <div class="sidebar-user">
        <div class="user-avatar">{{ initials }}</div>
        <div class="user-info">
          <p class="user-name">{{ username }}</p>
          <p class="user-role">Флорист</p>
        </div>
      </div>

      <nav class="sidebar-nav">
        <button v-for="item in menuItems" :key="item.text" @click="goTo(item.route)" class="nav-item"
          :class="{ 'nav-item--active': $route.path === item.route }">
          <div class="nav-icon" :class="item.iconBg" v-html="item.icon"></div>
          <span class="nav-label">{{ item.text }}</span>
          <svg class="nav-arr" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18l6-6-6-6" stroke-linecap="round" />
          </svg>
        </button>
      </nav>

      <button class="logout-btn" @click="logout">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        Выйти
      </button>
    </aside>

    <main class="main">
      <div class="stats-panel-header">
        <h1>{{ firstName }}</h1>
        <p>{{ today }}</p>
      </div>
      <div class="stats-panel-cards">
        <div class="stat-mini">
          <span class="stat-mini-label">Выручка сегодня</span>
          <span class="stat-mini-value stat-mini-value--purple">{{ formatPrice(todayRevenue) }}</span>
        </div>
        <div class="stat-mini">
          <span class="stat-mini-label">Твой заработок</span>
          <span class="stat-mini-value stat-mini-value--green">{{ formatPrice(todayEarnings) }}</span>
        </div>
      </div>

      <div class="quick-grid">
        <router-link v-for="item in menuItems" :key="'q' + item.text" :to="item.route" class="quick-card"
          :class="{ 'quick-card--accent': item.accent }">
          <div class="qcard-icon" :class="item.iconBg" v-html="item.icon"></div>
          <div class="qcard-text">
            <span class="qcard-label">{{ item.text }}</span>
            <span class="qcard-desc">{{ item.desc }}</span>
          </div>
          <svg class="qcard-arr" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18l6-6-6-6" stroke-linecap="round" />
          </svg>
        </router-link>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const BASE = 'http://localhost:3000'
const username = localStorage.getItem('username') || 'Флорист'
const firstName = username.split(' ')[0]
const initials = username.split('')[0].toUpperCase()

const today = new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })
const todayRevenue = ref(0)
const todayEarnings = computed(() => Math.round(todayRevenue.value * 0.10))
const loading = ref(true)

function formatPrice(v) { return Number(v || 0).toLocaleString('ru-RU') + ' ₽' }

async function loadTodayStats() {
  loading.value = true
  try {
    const res = await fetch(`${BASE}/getTodayStats`)
    const data = await res.json()
    if (data.info) {
      todayRevenue.value = data.info[0]?.todayRevenue || 0
    }
  } catch { todayRevenue.value = 0 }
  finally { loading.value = false }
}

function logout() { localStorage.clear(); router.push('/login') }

function goTo(route) {
  router.push(route)
}

const menuItems = [
  {
    text: 'Главная', route: '/florist', iconBg: 'ibg-p',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke-linecap="round"/><path d="M9 22V12h6v10" stroke-linecap="round"/></svg>`,
    desc: 'Главная страница'
  },
  {
    text: 'Заказы', route: '/shopOrders', iconBg: 'ibg-o',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" stroke-linecap="round"/></svg>`,
    desc: 'Заказы с сайта'
  },
  {
    text: 'Новая продажа', route: '/saleForm', accent: true, iconBg: 'ibg-a', desc: 'Оформить букет',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    text: 'Отчёты', route: '/reports', iconBg: 'ibg-t', desc: 'История продаж',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    text: 'Клиенты', route: '/clients', iconBg: 'ibg-b', desc: 'Бонусная база',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    text: 'Каталог', route: '/catalog', iconBg: 'ibg-c', desc: 'Цветы и упаковка',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
  {
    text: 'Списания', route: '/writeoff', iconBg: 'ibg-r', desc: 'Учёт списаний',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/></svg>`
  },
  {
    text: 'Настройки', route: '/settings', iconBg: 'ibg-g', desc: 'Профиль и система',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  },
]

const bonusApplied = ref(false)

onMounted(loadTodayStats)
</script>

<style scoped>
.florist-wrap {
  min-height: 100vh;
  background: #0f0f13;
  display: grid;
  grid-template-columns: 240px 1fr;
}

.sidebar {
  background: #18181f;
  border-right: 1px solid #2a2a35;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #0f0f13;
  border: 1px solid #2a2a35;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 18px;
}

.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #7C6AF5;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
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
  width: 34px;
  height: 34px;
  border-radius: 9px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ibg-p { background: rgba(124, 106, 245, .15); color: #9b8af8; }
.ibg-o { background: rgba(239, 176, 66, .15); color: #efb042; }
.ibg-a { background: rgba(239, 176, 66, .15); color: #efb042; }
.ibg-b { background: rgba(90, 168, 240, .12); color: #5aa8f0; }
.ibg-c { background: rgba(62, 201, 154, .15); color: #3ec99a; }
.ibg-t { background: rgba(136, 136, 154, .1); color: #8a8a9a; }
.ibg-r { background: rgba(240, 114, 122, .1); color: #f0727a; }
.ibg-g { background: rgba(136, 136, 154, .1); color: #8a8a9a; }

.nav-label {
  font-size: 13px;
  font-weight: 500;
  color: #c0c0d4;
  flex: 1;
}

.nav-arr {
  color: #3a3a50;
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
  padding: 28px 32px;
  overflow-y: auto;
}

.stats-panel-header {
  margin-bottom: 22px;
}

.stats-panel-header h1 {
  font-size: 23px;
  font-weight: 700;
  color: #f0f0f5;
  margin: 0 0 4px;
}

.stats-panel-header p {
  font-size: 13px;
  color: #5a5a70;
  margin: 0;
}

.stats-panel-cards {
  display: flex;
  gap: 14px;
  margin-bottom: 28px;
}

.stat-mini {
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 14px;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-mini-label {
  font-size: 11px;
  font-weight: 600;
  color: #5a5a70;
  text-transform: uppercase;
  letter-spacing: .05em;
}

.stat-mini-value {
  font-size: 22px;
  font-weight: 700;
}

.stat-mini-value--purple { color: #c8c0ff; }
.stat-mini-value--green { color: #3ec99a; }
.stat-mini-value--gold { color: #efb042; }

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.quick-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 14px;
  padding: 18px;
  text-decoration: none;
  transition: all .2s;
}

.quick-card:hover {
  border-color: #3a3a50;
}

.quick-card--accent {
  background: linear-gradient(135deg, rgba(124, 106, 245, .15) 0%, rgba(90, 70, 200, .1) 100%);
  border-color: rgba(124, 106, 245, .3);
}

.qcard-icon {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qcard-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qcard-label {
  font-size: 14px;
  font-weight: 600;
  color: #e2e2e8;
}

.qcard-desc {
  font-size: 12px;
  color: #7a7a92;
}

.qcard-arr {
  color: #3a3a50;
}

.quick-card:hover .qcard-arr {
  transform: translateX(3px);
  color: #6b6b80;
}

@media (max-width: 860px) {
  .florist-wrap {
    grid-template-columns: 1fr;
  }

  .sidebar {
    display: none;
  }
}
</style>