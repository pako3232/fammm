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
          <h1 class="page-title">Клиенты</h1>
          <span class="page-count">{{ filteredClients.length }}</span>
        </div>
        <div class="page-hdr-right">
          <div class="search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
            </svg>
            <input v-model="search" class="search-inp" placeholder="Поиск по имени или телефону..." />
            <button v-if="search" class="search-clear" @click="search = ''">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <button class="add-btn" @click="openAddModal">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
            </svg>
            Добавить клиента
          </button>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spin"></div>
        <p>Загрузка клиентов...</p>
      </div>

      <div v-else-if="filteredClients.length === 0" class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/>
        </svg>
        <p>{{ search ? 'Клиенты не найдены' : 'Нет клиентов' }}</p>
        <span>{{ search ? 'Попробуйте другой запрос' : 'Добавьте первого клиента' }}</span>
      </div>

      <div v-else class="clients-table-wrap">
        <table class="clients-table">
          <thead>
            <tr>
              <th>Клиент</th>
              <th>Телефон</th>
              <th>Бонусы</th>
              <th>Покупок</th>
              <th>Сумма покупок</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="client in filteredClients" :key="client.id" class="client-row">
              <td>
                <div class="client-name-cell">
                  <div class="client-avatar">{{ getInitials(client.name) }}</div>
                  <span class="client-name">{{ client.name }}</span>
                </div>
              </td>
              <td>
                <span class="client-phone">{{ formatPhone(client.phoneNumber) }}</span>
              </td>
              <td>
                <div class="bonus-chip" :class="{ 'bonus-chip--positive': client.bonuses > 0 }">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                  {{ client.bonuses || 0 }}
                </div>
              </td>
              <td>
                <span class="client-meta">{{ client.purchaseCount || 0 }}</span>
              </td>
              <td>
                <span class="client-meta">{{ formatPrice(client.totalSpent || 0) }}</span>
              </td>
              <td>
                <div class="row-actions">
                  <button class="row-btn row-btn--edit" @click="openEditModal(client)" title="Редактировать">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                  <button class="row-btn row-btn--del" @click="confirmDelete(client)" title="Удалить">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- Modal: добавить/редактировать клиента -->
    <div v-if="modal.open" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-hdr">
          <h2>{{ modal.editing ? 'Редактировать клиента' : 'Новый клиент' }}</h2>
          <button class="modal-close" @click="closeModal">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="form-field">
          <label>Имя *</label>
          <input v-model="form.name" class="form-inp" placeholder="Имя клиента" />
        </div>
        <div class="form-field">
          <label>Телефон *</label>
          <input v-model="form.phoneNumber" class="form-inp" placeholder="+7 (___) ___-__-__" />
        </div>
        <div class="form-field">
          <label>Бонусы</label>
          <input v-model.number="form.bonuses" type="number" min="0" class="form-inp" placeholder="0" />
        </div>

        <div v-if="modal.error" class="form-error">{{ modal.error }}</div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="closeModal">Отмена</button>
          <button class="btn-save" @click="saveClient" :disabled="modal.saving">
            <div v-if="modal.saving" class="spin spin-sm"></div>
            {{ modal.editing ? 'Сохранить' : 'Добавить' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm delete -->
    <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
      <div class="modal modal-sm">
        <div class="modal-hdr">
          <h2>Удалить клиента?</h2>
        </div>
        <p class="confirm-text">«{{ deleteTarget.name }}» будет удалён. Это действие нельзя отменить.</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="deleteTarget = null">Отмена</button>
          <button class="btn-danger" @click="deleteClient">Удалить</button>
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

const BASE = 'http://localhost:3000'
const sidebarCollapsed = ref(false)
const clients = ref([])
const loading = ref(true)
const search = ref('')
const modal = ref({ open: false, editing: false, error: '', saving: false })
const form = ref({ id: null, name: '', phoneNumber: '', bonuses: 0 })
const deleteTarget = ref(null)

function logout() { localStorage.clear(); router.push('/login') }

const menuItems = [
  { text: 'Главная', route: '/florist', iconBg: 'ibg-p', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke-linecap="round"/><path d="M9 22V12h6v10" stroke-linecap="round"/></svg>` },
  { text: 'Новая продажа', route: '/saleForm', iconBg: 'ibg-a', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { text: 'Каталог', route: '/catalog', iconBg: 'ibg-b', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/></svg>` },
  { text: 'Клиенты', route: '/clients', iconBg: 'ibg-t', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/></svg>` },
  { text: 'Отчёты', route: '/reports', iconBg: 'ibg-g', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>` },
  { text: 'Списания', route: '/writeoff', iconBg: 'ibg-r', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/></svg>` },
]

const filteredClients = computed(() => {
  if (!search.value.trim()) return clients.value
  const q = search.value.toLowerCase()
  return clients.value.filter(c =>
    (c.name || '').toLowerCase().includes(q) ||
    (c.phoneNumber || '').includes(q)
  )
})

function getInitials(name) {
  return (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}
function formatPhone(p) {
  if (!p) return '—'
  const d = p.replace(/\D/g, '')
  if (d.length === 11) return `+${d[0]} (${d.slice(1,4)}) ${d.slice(4,7)}-${d.slice(7,9)}-${d.slice(9)}`
  return p
}
function formatPrice(v) {
  return Number(v).toLocaleString('ru-RU') + ' ₽'
}

async function loadClients() {
  loading.value = true
  try {
    const r = await fetch(`${BASE}/getClients`)
    const data = await r.json()
    clients.value = data.info || []
  } catch {
    clients.value = []
  } finally {
    loading.value = false
  }
}

function openAddModal() {
  form.value = { id: null, name: '', phoneNumber: '', bonuses: 0 }
  modal.value = { open: true, editing: false, error: '', saving: false }
}
function openEditModal(c) {
  form.value = { id: c.id, name: c.name, phoneNumber: c.phoneNumber, bonuses: c.bonuses || 0 }
  modal.value = { open: true, editing: true, error: '', saving: false }
}
function closeModal() { modal.value.open = false }

async function saveClient() {
  if (!form.value.name.trim()) { modal.value.error = 'Введите имя'; return }
  if (!form.value.phoneNumber.trim()) { modal.value.error = 'Введите телефон'; return }
  modal.value.saving = true
  modal.value.error = ''
  try {
    const url = modal.value.editing ? `${BASE}/updateClient/${form.value.id}` : `${BASE}/addClient`
    const method = modal.value.editing ? 'PUT' : 'POST'
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form.value) })
    if (!r.ok) { const d = await r.json(); modal.value.error = d.message || 'Ошибка'; return }
    closeModal()
    await loadClients()
  } catch {
    modal.value.error = 'Ошибка соединения'
  } finally {
    modal.value.saving = false
  }
}

function confirmDelete(c) { deleteTarget.value = c }
async function deleteClient() {
  try {
    await fetch(`${BASE}/deleteClient/${deleteTarget.value.id}`, { method: 'DELETE' })
    deleteTarget.value = null
    await loadClients()
  } catch { deleteTarget.value = null }
}

onMounted(loadClients)
</script>

<style scoped>
* { box-sizing: border-box; }

.page-wrap {
  min-height: 100vh;
  background: #0f0f13;
  display: flex;
}

/* SIDEBAR */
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
}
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

.page-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; gap: 16px; flex-wrap: wrap; }
.page-hdr-left { display: flex; align-items: center; gap: 12px; }
.page-title { font-size: 22px; font-weight: 700; color: #f0f0f5; margin: 0; }
.page-count { background: rgba(124,106,245,.15); color: #9b8af8; font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 20px; }
.page-hdr-right { display: flex; align-items: center; gap: 10px; }

.search-wrap { position: relative; display: flex; align-items: center; background: #18181f; border: 1px solid #2a2a35; border-radius: 10px; padding: 0 12px; gap: 8px; color: #5a5a70; transition: border-color .2s; }
.search-wrap:focus-within { border-color: #7C6AF5; color: #9b8af8; }
.search-inp { background: none; border: none; outline: none; color: #d0d0de; font-size: 13px; padding: 9px 0; width: 220px; font-family: inherit; }
.search-inp::placeholder { color: #5a5a70; }
.search-clear { background: none; border: none; cursor: pointer; color: #5a5a70; padding: 2px; display: flex; align-items: center; }
.search-clear:hover { color: #f0727a; }

.add-btn { display: flex; align-items: center; gap: 7px; padding: 9px 16px; background: #7C6AF5; border: none; border-radius: 10px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; transition: background .2s; white-space: nowrap; }
.add-btn:hover { background: #6b5ae0; }

/* LOADING / EMPTY */
.loading-state, .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 80px 20px; color: #5a5a70; }
.empty-state svg { opacity: .3; }
.empty-state p { margin: 0; font-size: 15px; font-weight: 500; color: #6b6b80; }
.empty-state span { font-size: 13px; }

/* TABLE */
.clients-table-wrap { overflow-x: auto; border-radius: 14px; border: 1px solid #2a2a35; }
.clients-table { width: 100%; border-collapse: collapse; }
.clients-table thead tr { border-bottom: 1px solid #2a2a35; }
.clients-table th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 600; color: #5a5a70; text-transform: uppercase; letter-spacing: .05em; background: #18181f; white-space: nowrap; }
.clients-table tbody tr { border-bottom: 1px solid #1e1e28; transition: background .15s; }
.clients-table tbody tr:last-child { border-bottom: none; }
.clients-table tbody tr:hover { background: rgba(255,255,255,.02); }
.clients-table td { padding: 14px 16px; }

.client-name-cell { display: flex; align-items: center; gap: 10px; }
.client-avatar { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, rgba(124,106,245,.4), rgba(62,201,154,.3)); color: #c0c0d4; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.client-name { font-size: 13.5px; font-weight: 500; color: #d8d8e8; }
.client-phone { font-size: 13px; color: #8a8a9e; font-variant-numeric: tabular-nums; }
.client-meta { font-size: 13px; color: #8a8a9e; }

.bonus-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; background: rgba(255,255,255,.04); color: #5a5a70; border: 1px solid #2a2a35; }
.bonus-chip--positive { background: rgba(239,176,66,.1); color: #efb042; border-color: rgba(239,176,66,.2); }

.row-actions { display: flex; gap: 6px; justify-content: flex-end; }
.row-btn { width: 30px; height: 30px; border-radius: 7px; border: 1px solid #2a2a35; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background .15s, border-color .15s, color .15s; color: #5a5a70; }
.row-btn--edit:hover { background: rgba(90,168,240,.1); border-color: rgba(90,168,240,.3); color: #5aa8f0; }
.row-btn--del:hover { background: rgba(240,114,122,.1); border-color: rgba(240,114,122,.3); color: #f0727a; }

/* MODAL */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(4px); }
.modal { background: #18181f; border: 1px solid #2a2a35; border-radius: 16px; padding: 24px; width: 400px; max-width: 95vw; display: flex; flex-direction: column; gap: 16px; }
.modal-sm { width: 340px; }
.modal-hdr { display: flex; align-items: center; justify-content: space-between; }
.modal-hdr h2 { font-size: 16px; font-weight: 700; color: #f0f0f5; margin: 0; }
.modal-close { background: none; border: none; color: #5a5a70; cursor: pointer; padding: 4px; display: flex; border-radius: 6px; transition: color .2s, background .2s; }
.modal-close:hover { color: #f0727a; background: rgba(240,114,122,.08); }

.form-field { display: flex; flex-direction: column; gap: 6px; }
.form-field label { font-size: 12px; font-weight: 600; color: #6b6b80; text-transform: uppercase; letter-spacing: .05em; }
.form-inp { background: #0f0f13; border: 1px solid #2a2a35; border-radius: 9px; padding: 10px 12px; color: #d8d8e8; font-size: 13.5px; outline: none; font-family: inherit; transition: border-color .2s; }
.form-inp:focus { border-color: #7C6AF5; }
.form-inp::placeholder { color: #4a4a60; }

.form-error { background: rgba(240,114,122,.1); border: 1px solid rgba(240,114,122,.25); color: #f0727a; font-size: 12.5px; padding: 8px 12px; border-radius: 8px; }

.modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 4px; }
.btn-cancel { padding: 9px 18px; background: none; border: 1px solid #2a2a35; border-radius: 9px; color: #8a8a9e; font-size: 13px; font-weight: 500; cursor: pointer; font-family: inherit; transition: border-color .2s, color .2s; }
.btn-cancel:hover { border-color: #3a3a50; color: #c0c0d4; }
.btn-save { padding: 9px 20px; background: #7C6AF5; border: none; border-radius: 9px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; display: flex; align-items: center; gap: 8px; transition: background .2s; }
.btn-save:hover:not(:disabled) { background: #6b5ae0; }
.btn-save:disabled { opacity: .6; cursor: not-allowed; }
.btn-danger { padding: 9px 20px; background: #f0727a; border: none; border-radius: 9px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; transition: background .2s; }
.btn-danger:hover { background: #e05560; }

.confirm-text { font-size: 13.5px; color: #8a8a9e; margin: 0; line-height: 1.6; }

/* SPINNER */
.spin { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,.15); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
.spin-sm { width: 14px; height: 14px; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>