<template>
  <div class="page-wrap">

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
        <div class="page-hdr-left">
          <h1 class="page-title">Списания</h1>
          <span class="page-count">{{ filteredWriteoffs.length }}</span>
        </div>
        <div class="page-hdr-right">
          <div class="search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
            </svg>
            <input v-model="search" class="search-inp" placeholder="Поиск по товару..." />
            <button v-if="search" class="search-clear" @click="search = ''">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <select v-model="filterReason" class="filter-sel">
            <option value="">Все причины</option>
            <option v-for="r in reasons" :key="r" :value="r">{{ r }}</option>
          </select>
          <button class="add-btn" @click="openModal">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
            </svg>
            Новое списание
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-icon ibg-r">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <p class="stat-val">{{ totalWriteoffs }}</p>
            <p class="stat-lbl">Всего позиций</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon ibg-a">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <p class="stat-val">{{ totalQty }}</p>
            <p class="stat-lbl">Штук списано</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon ibg-b">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2a10 10 0 100 20 10 10 0 000-20zM12 6v6l4 2" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <p class="stat-val">{{ formatPrice(totalLoss) }}</p>
            <p class="stat-lbl">Сумма потерь</p>
          </div>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spin"></div>
        <p>Загрузка списаний...</p>
      </div>

      <div v-else-if="filteredWriteoffs.length === 0" class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/>
        </svg>
        <p>{{ search || filterReason ? 'Ничего не найдено' : 'Нет списаний' }}</p>
        <span>{{ search || filterReason ? 'Попробуйте другой фильтр' : 'Создайте первое списание' }}</span>
      </div>

      <div v-else class="writeoffs-list">
        <div v-for="w in filteredWriteoffs" :key="w.id" class="writeoff-card">
          <div class="wcard-img">
            <img v-if="w.image_path" :src="'http://localhost:3000/uploads/' + w.image_path"
              :alt="w.flowerName" @error="$event.target.style.display='none'" />
            <div v-else class="wcard-img-placeholder">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                <path d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14h-3v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z" stroke-linecap="round"/>
                <path d="M9 14h6v6H9z" stroke-linecap="round"/>
              </svg>
            </div>
          </div>
          <div class="wcard-body">
            <div class="wcard-top">
              <span class="wcard-name">{{ w.flowerName || 'Удалённый товар' }}</span>
              <div class="wcard-reason-chip" :class="reasonClass(w.reason)">{{ w.reason || 'без причины' }}</div>
            </div>
            <div class="wcard-meta">
              <span class="wcard-qty">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
                </svg>
                {{ w.quantity }} шт.
              </span>
              <span v-if="w.flowerPrice" class="wcard-loss">
                −{{ formatPrice(w.flowerPrice * w.quantity) }}
              </span>
              <span v-if="w.florist" class="wcard-florist">{{ w.florist }}</span>
              <span v-if="w.date" class="wcard-date">{{ w.date }}</span>
            </div>
            <p v-if="w.note" class="wcard-note">{{ w.note }}</p>
          </div>
          <div class="wcard-id">#{{ w.id }}</div>
        </div>
      </div>
    </main>

    <!-- Modal: новое списание -->
    <div v-if="modal.open" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-hdr">
          <h2>Новое списание</h2>
          <button class="modal-close" @click="closeModal">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="form-field">
          <label>Товар *</label>
          <div class="flower-search-wrap">
            <input v-model="flowerSearch" class="form-inp" placeholder="Введите название товара..." @input="onFlowerSearch" @focus="showFlowerDrop = true" />
            <div v-if="showFlowerDrop && flowerSuggestions.length" class="flower-drop">
              <div v-for="f in flowerSuggestions" :key="f.id" class="flower-drop-item" @click="selectFlower(f)">
                <span class="fdrop-name">{{ f.name }}</span>
                <span class="fdrop-stock">{{ f.quantity }} шт.</span>
              </div>
            </div>
          </div>
          <div v-if="form.selectedFlower" class="selected-flower-info">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ form.selectedFlower.name }} — остаток: {{ form.selectedFlower.quantity }} шт.
          </div>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label>Количество *</label>
            <input v-model.number="form.quantity" type="number" min="1" :max="form.selectedFlower?.quantity || 9999" class="form-inp" placeholder="1" />
          </div>
          <div class="form-field">
            <label>Причина</label>
            <select v-model="form.reason" class="form-inp form-sel">
              <option value="">Не указана</option>
              <option v-for="r in reasons" :key="r" :value="r">{{ r }}</option>
            </select>
          </div>
        </div>

        <div class="form-field">
          <label>Примечание</label>
          <textarea v-model="form.note" class="form-inp form-ta" placeholder="Дополнительная информация..." rows="3"></textarea>
        </div>

        <div v-if="modal.error" class="form-error">{{ modal.error }}</div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="closeModal">Отмена</button>
          <button class="btn-danger-outline" @click="saveWriteoff" :disabled="modal.saving">
            <div v-if="modal.saving" class="spin spin-sm"></div>
            Списать
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const username = localStorage.getItem('username') || 'Флорист'
const initials = username.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
const userID = localStorage.getItem('userID')

const BASE = 'http://localhost:3000'
const sidebarCollapsed = ref(false)
const writeoffs = ref([])
const flowers = ref([])
const loading = ref(true)
const search = ref('')
const filterReason = ref('')
const modal = ref({ open: false, error: '', saving: false })
const form = ref({ selectedFlower: null, quantity: 1, reason: '', note: '' })
const flowerSearch = ref('')
const showFlowerDrop = ref(false)

const reasons = ['Завяли', 'Порча', 'Брак', 'Обучение', 'Витрина', 'Прочее']

function logout() { localStorage.clear(); router.push('/login') }

const menuItems = [
  { text: 'Главная', route: '/florist', iconBg: 'ibg-p', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke-linecap="round"/><path d="M9 22V12h6v10" stroke-linecap="round"/></svg>` },
  { text: 'Новая продажа', route: '/saleForm', iconBg: 'ibg-a', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { text: 'Каталог', route: '/catalog', iconBg: 'ibg-b', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/></svg>` },
  { text: 'Клиенты', route: '/clients', iconBg: 'ibg-t', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/></svg>` },
  { text: 'Отчёты', route: '/reports', iconBg: 'ibg-g', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>` },
  { text: 'Списания', route: '/writeoff', iconBg: 'ibg-r', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/></svg>` },
]

const filteredWriteoffs = computed(() => {
  return writeoffs.value.filter(w => {
    const matchSearch = !search.value || (w.flowerName || '').toLowerCase().includes(search.value.toLowerCase())
    const matchReason = !filterReason.value || w.reason === filterReason.value
    return matchSearch && matchReason
  })
})

const totalWriteoffs = computed(() => filteredWriteoffs.value.length)
const totalQty = computed(() => filteredWriteoffs.value.reduce((s, w) => s + (w.quantity || 0), 0))
const totalLoss = computed(() => filteredWriteoffs.value.reduce((s, w) => s + ((w.flowerPrice || 0) * (w.quantity || 0)), 0))

const flowerSuggestions = computed(() => {
  if (!flowerSearch.value.trim()) return flowers.value.slice(0, 8)
  const q = flowerSearch.value.toLowerCase()
  return flowers.value.filter(f => f.name.toLowerCase().includes(q)).slice(0, 8)
})

function reasonClass(reason) {
  const map = { 'Завяли': 'rc-red', 'Порча': 'rc-orange', 'Брак': 'rc-yellow', 'Обучение': 'rc-blue', 'Витрина': 'rc-purple', 'Прочее': 'rc-gray' }
  return map[reason] || 'rc-gray'
}

function formatPrice(v) { return Number(v || 0).toLocaleString('ru-RU') + ' ₽' }

function onFlowerSearch() { showFlowerDrop.value = true; form.value.selectedFlower = null }
function selectFlower(f) { form.value.selectedFlower = f; flowerSearch.value = f.name; showFlowerDrop.value = false }

function openModal() {
  form.value = { selectedFlower: null, quantity: 1, reason: '', note: '' }
  flowerSearch.value = ''
  showFlowerDrop.value = false
  modal.value = { open: true, error: '', saving: false }
}
function closeModal() { modal.value.open = false; showFlowerDrop.value = false }

async function loadWriteoffs() {
  loading.value = true
  try {
    const r = await fetch(`${BASE}/getWriteoffs`)
    const data = await r.json()
    writeoffs.value = data.info || []
  } catch { writeoffs.value = [] }
  finally { loading.value = false }
}

async function loadFlowers() {
  try {
    const r = await fetch(`${BASE}/getFlowers`)
    const data = await r.json()
    flowers.value = (data.info || []).filter(f => f.quantity > 0)
  } catch { flowers.value = [] }
}

async function saveWriteoff() {
  if (!form.value.selectedFlower) { modal.value.error = 'Выберите товар'; return }
  const qty = Number(form.value.quantity)
  if (!qty || qty < 1) { modal.value.error = 'Укажите количество'; return }
  if (qty > form.value.selectedFlower.quantity) { modal.value.error = `Недостаточно товара (остаток: ${form.value.selectedFlower.quantity})`; return }
  modal.value.saving = true
  modal.value.error = ''
  try {
    const body = {
      flowerID: form.value.selectedFlower.id,
      quantity: qty,
      reason: form.value.reason || null,
      note: form.value.note || null,
      userID: userID || null,
      date: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    const r = await fetch(`${BASE}/addWriteoff`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!r.ok) { const d = await r.json(); modal.value.error = d.message || 'Ошибка'; return }
    closeModal()
    await loadWriteoffs()
    await loadFlowers()
  } catch { modal.value.error = 'Ошибка соединения' }
  finally { modal.value.saving = false }
}

onMounted(() => { loadWriteoffs(); loadFlowers() })
</script>

<style scoped>
* { box-sizing: border-box; }

.page-wrap {
  min-height: 100vh;
  background: #0f0f13;
  display: flex;
}

/* SIDEBAR (same as clients) */
.sidebar { width: 220px; min-width: 220px; background: #18181f; border-right: 1px solid #2a2a35; padding: 18px 12px; display: flex; flex-direction: column; transition: width .25s, min-width .25s; overflow: hidden; position: sticky; top: 0; height: 100vh; flex-shrink: 0; }
.sidebar.collapsed { width: 60px; min-width: 60px; }
.sidebar-top { display: flex; align-items: center; justify-content: space-between; padding: 0 4px 18px; flex-shrink: 0; }
.brand { display: flex; align-items: center; gap: 9px; overflow: hidden; white-space: nowrap; }
.brand-icon-only { display: flex; align-items: center; justify-content: center; width: 100%; }
.brand-name { font-size: 15px; font-weight: 700; color: #e2e2e8; }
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

/* MAIN */
.main { flex: 1; padding: 28px 32px; overflow-y: auto; min-width: 0; }

.page-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 16px; flex-wrap: wrap; }
.page-hdr-left { display: flex; align-items: center; gap: 12px; }
.page-title { font-size: 22px; font-weight: 700; color: #f0f0f5; margin: 0; }
.page-count { background: rgba(240,114,122,.12); color: #f0727a; font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 20px; }
.page-hdr-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.search-wrap { position: relative; display: flex; align-items: center; background: #18181f; border: 1px solid #2a2a35; border-radius: 10px; padding: 0 12px; gap: 8px; color: #5a5a70; transition: border-color .2s; }
.search-wrap:focus-within { border-color: #7C6AF5; color: #9b8af8; }
.search-inp { background: none; border: none; outline: none; color: #d0d0de; font-size: 13px; padding: 9px 0; width: 200px; font-family: inherit; }
.search-inp::placeholder { color: #5a5a70; }
.search-clear { background: none; border: none; cursor: pointer; color: #5a5a70; padding: 2px; display: flex; }
.search-clear:hover { color: #f0727a; }

.filter-sel { background: #18181f; border: 1px solid #2a2a35; border-radius: 10px; padding: 9px 12px; color: #c0c0d4; font-size: 13px; outline: none; cursor: pointer; font-family: inherit; transition: border-color .2s; }
.filter-sel:focus { border-color: #7C6AF5; }

.add-btn { display: flex; align-items: center; gap: 7px; padding: 9px 16px; background: rgba(240,114,122,.15); border: 1px solid rgba(240,114,122,.3); border-radius: 10px; color: #f0727a; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; transition: background .2s, border-color .2s; white-space: nowrap; }
.add-btn:hover { background: rgba(240,114,122,.22); border-color: rgba(240,114,122,.45); }

/* STATS */
.stats-row { display: flex; gap: 14px; margin-bottom: 22px; flex-wrap: wrap; }
.stat-card { display: flex; align-items: center; gap: 14px; background: #18181f; border: 1px solid #2a2a35; border-radius: 14px; padding: 14px 18px; flex: 1; min-width: 160px; }
.stat-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-val { font-size: 20px; font-weight: 700; color: #f0f0f5; margin: 0 0 3px; }
.stat-lbl { font-size: 12px; color: #5a5a70; margin: 0; }

/* LOADING / EMPTY */
.loading-state, .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 80px 20px; color: #5a5a70; }
.empty-state svg { opacity: .3; }
.empty-state p { margin: 0; font-size: 15px; font-weight: 500; color: #6b6b80; }
.empty-state span { font-size: 13px; }

/* WRITEOFF CARDS */
.writeoffs-list { display: flex; flex-direction: column; gap: 8px; }

.writeoff-card { display: flex; align-items: center; gap: 14px; background: #18181f; border: 1px solid #2a2a35; border-radius: 14px; padding: 14px 16px; transition: border-color .15s, background .15s; }
.writeoff-card:hover { border-color: #3a3a50; background: #1c1c26; }

.wcard-img { width: 48px; height: 48px; border-radius: 10px; overflow: hidden; flex-shrink: 0; background: #0f0f13; border: 1px solid #2a2a35; }
.wcard-img img { width: 100%; height: 100%; object-fit: cover; }
.wcard-img-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #3a3a50; }

.wcard-body { flex: 1; min-width: 0; }
.wcard-top { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; flex-wrap: wrap; }
.wcard-name { font-size: 14px; font-weight: 600; color: #d8d8e8; }
.wcard-reason-chip { font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 20px; }
.rc-red    { background: rgba(240,114,122,.12); color: #f0727a; border: 1px solid rgba(240,114,122,.2); }
.rc-orange { background: rgba(255,150,80,.1);   color: #ff9650; border: 1px solid rgba(255,150,80,.2); }
.rc-yellow { background: rgba(239,176,66,.12);  color: #efb042; border: 1px solid rgba(239,176,66,.2); }
.rc-blue   { background: rgba(90,168,240,.1);   color: #5aa8f0; border: 1px solid rgba(90,168,240,.2); }
.rc-purple { background: rgba(124,106,245,.1);  color: #9b8af8; border: 1px solid rgba(124,106,245,.2); }
.rc-gray   { background: rgba(255,255,255,.04); color: #6b6b80; border: 1px solid #2a2a35; }

.wcard-meta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.wcard-qty { display: flex; align-items: center; gap: 5px; font-size: 12.5px; color: #8a8a9e; }
.wcard-loss { font-size: 12.5px; font-weight: 600; color: #f0727a; }
.wcard-florist { font-size: 12px; color: #5a5a70; }
.wcard-date { font-size: 12px; color: #4a4a60; margin-left: auto; white-space: nowrap; }
.wcard-note { margin: 6px 0 0; font-size: 12px; color: #5a5a70; font-style: italic; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.wcard-id { font-size: 11px; color: #3a3a50; font-variant-numeric: tabular-nums; flex-shrink: 0; }

/* MODAL */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(4px); }
.modal { background: #18181f; border: 1px solid #2a2a35; border-radius: 16px; padding: 24px; width: 420px; max-width: 95vw; display: flex; flex-direction: column; gap: 16px; }
.modal-hdr { display: flex; align-items: center; justify-content: space-between; }
.modal-hdr h2 { font-size: 16px; font-weight: 700; color: #f0f0f5; margin: 0; }
.modal-close { background: none; border: none; color: #5a5a70; cursor: pointer; padding: 4px; display: flex; border-radius: 6px; transition: color .2s, background .2s; }
.modal-close:hover { color: #f0727a; background: rgba(240,114,122,.08); }

.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-field label { font-size: 12px; font-weight: 600; color: #6b6b80; text-transform: uppercase; letter-spacing: .05em; }
.form-inp { background: #0f0f13; border: 1px solid #2a2a35; border-radius: 9px; padding: 10px 12px; color: #d8d8e8; font-size: 13.5px; outline: none; font-family: inherit; transition: border-color .2s; width: 100%; }
.form-inp:focus { border-color: #7C6AF5; }
.form-inp::placeholder { color: #4a4a60; }
.form-sel { cursor: pointer; }
.form-ta { resize: vertical; min-height: 70px; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.flower-search-wrap { position: relative; }
.flower-drop { position: absolute; top: calc(100% + 4px); left: 0; right: 0; background: #1e1e28; border: 1px solid #2a2a35; border-radius: 10px; z-index: 10; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,.4); }
.flower-drop-item { display: flex; align-items: center; justify-content: space-between; padding: 9px 12px; cursor: pointer; transition: background .15s; }
.flower-drop-item:hover { background: rgba(124,106,245,.1); }
.fdrop-name { font-size: 13px; color: #d0d0de; }
.fdrop-stock { font-size: 12px; color: #5a5a70; }
.selected-flower-info { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #3ec99a; padding: 4px 2px; }

.form-error { background: rgba(240,114,122,.1); border: 1px solid rgba(240,114,122,.25); color: #f0727a; font-size: 12.5px; padding: 8px 12px; border-radius: 8px; }

.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 4px; }
.btn-cancel { padding: 9px 18px; background: none; border: 1px solid #2a2a35; border-radius: 9px; color: #8a8a9e; font-size: 13px; font-weight: 500; cursor: pointer; font-family: inherit; transition: border-color .2s, color .2s; }
.btn-cancel:hover { border-color: #3a3a50; color: #c0c0d4; }
.btn-danger-outline { padding: 9px 20px; background: rgba(240,114,122,.12); border: 1px solid rgba(240,114,122,.35); border-radius: 9px; color: #f0727a; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; display: flex; align-items: center; gap: 8px; transition: background .2s, border-color .2s; }
.btn-danger-outline:hover:not(:disabled) { background: rgba(240,114,122,.2); border-color: rgba(240,114,122,.5); }
.btn-danger-outline:disabled { opacity: .6; cursor: not-allowed; }

.spin { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,.15); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
.spin-sm { width: 14px; height: 14px; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>