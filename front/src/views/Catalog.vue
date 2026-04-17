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
          <h1 class="page-title">Каталог</h1>
          <span class="page-count">{{ filteredFlowers.length }}</span>
        </div>
        <div class="page-hdr-right">
          <div class="search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
            </svg>
            <input v-model="search" class="search-inp" placeholder="Поиск по названию..." />
            <button v-if="search" class="search-clear" @click="search = ''">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <select v-model="filterCategory" class="filter-sel">
            <option value="">Все категории</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
          <button class="add-btn" @click="openAddModal">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
            </svg>
            Добавить товар
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-icon ibg-b">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <p class="stat-val">{{ filteredFlowers.length }}</p>
            <p class="stat-lbl">Товаров</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon ibg-t">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2a10 10 0 100 20 10 10 0 000-20z"/>
            </svg>
          </div>
          <div>
            <p class="stat-val">{{ totalStock }}</p>
            <p class="stat-lbl">Всего в наличии</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon ibg-g">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
          </div>
          <div>
            <p class="stat-val">{{ formatPrice(totalValue) }}</p>
            <p class="stat-lbl">Общая стоимость</p>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button :class="['tab', { active: activeTab === 'products' }]" @click="activeTab = 'products'">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
          </svg>
          Товары
        </button>
        <button :class="['tab', { active: activeTab === 'categories' }]" @click="activeTab = 'categories'">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
          </svg>
          Категории
        </button>
      </div>

      <!-- Products Tab -->
      <div v-if="activeTab === 'products'">
        <div v-if="loading" class="loading-state">
          <div class="spin"></div>
          <p>Загрузка товаров...</p>
        </div>

        <div v-else-if="filteredFlowers.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
          </svg>
          <p>{{ search || filterCategory ? 'Товары не найдены' : 'Нет товаров' }}</p>
          <span>{{ search || filterCategory ? 'Попробуйте другой фильтр' : 'Добавьте первый товар' }}</span>
        </div>

        <div v-else class="products-grid">
          <div v-for="f in filteredFlowers" :key="f.id" class="product-card">
            <div class="pcard-img">
              <img v-if="f.image_path" :src="imgUrl(f.image_path)" :alt="f.name" @error="f.image_path = null" />
              <div v-else class="pcard-no-img">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                  <path d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14h-3v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z" stroke-linecap="round"/>
                </svg>
              </div>
              <div class="pcard-stock" :class="{ 'low': f.quantity <= 3, 'out': f.quantity === 0 }">
                {{ f.quantity === 0 ? 'Нет в наличии' : `${f.quantity} шт.` }}
              </div>
            </div>
            <div class="pcard-body">
              <div class="pcard-top">
                <span class="pcard-name">{{ f.name }}</span>
                <div class="pcard-actions">
                  <button class="row-btn row-btn--edit" @click="openEditModal(f)" title="Редактировать">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                  <button class="row-btn row-btn--del" @click="confirmDelete(f)" title="Удалить">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                </div>
              </div>
              <div class="pcard-meta">
                <span class="pcard-cat" v-if="f.category_name">{{ f.category_name }}</span>
                <span class="pcard-price">{{ formatPrice(f.price) }}</span>
              </div>
              <span v-if="f.unit" class="pcard-unit">{{ f.unit }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Categories Tab -->
      <div v-if="activeTab === 'categories'">
        <div class="cat-header">
          <button class="add-btn add-btn--sm" @click="openCatModal()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
            </svg>
            Новая категория
          </button>
        </div>

        <div v-if="categories.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
          </svg>
          <p>Нет категорий</p>
          <span>Создайте первую категорию</span>
        </div>

        <div v-else class="cats-list">
          <div v-for="c in categories" :key="c.id" class="cat-item">
            <div class="cat-info">
              <span class="cat-name">{{ c.name }}</span>
              <span class="cat-count">{{ getCategoryCount(c.id) }} товаров</span>
            </div>
            <div class="cat-actions">
              <button class="row-btn row-btn--edit" @click="openCatModal(c)" title="Редактировать">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
              <button class="row-btn row-btn--del" @click="confirmDeleteCat(c)" title="Удалить">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal: добавить/редактировать товар -->
    <div v-if="modal.open" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <div class="modal-hdr">
          <h2>{{ modal.editing ? 'Редактировать товар' : 'Новый товар' }}</h2>
          <button class="modal-close" @click="closeModal">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="form-field">
          <label>Название *</label>
          <input v-model="form.name" class="form-inp" placeholder="Название товара" />
        </div>

        <div class="form-row">
          <div class="form-field">
            <label>Цена *</label>
            <input v-model.number="form.price" type="number" min="0" class="form-inp" placeholder="0" />
          </div>
          <div class="form-field">
            <label>Остаток</label>
            <input v-model.number="form.quantity" type="number" min="0" class="form-inp" placeholder="0" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label>Категория</label>
            <select v-model="form.category_id" class="form-inp form-sel">
              <option value="">Без категории</option>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="form-field">
            <label>Единица измерения</label>
            <input v-model="form.unit" class="form-inp" placeholder="шт." />
          </div>
        </div>

        <div class="form-field">
          <label>Изображение</label>
          <div class="img-upload-area" @click="triggerFileInput" @dragover.prevent @drop.prevent="handleDrop">
            <input ref="fileInput" type="file" accept="image/*" @change="handleFileSelect" style="display:none" />
            <div v-if="uploading" class="upload-progress">
              <div class="spin spin-sm"></div>
              <span>Загрузка...</span>
            </div>
            <div v-else-if="form.image_path" class="uploaded-img">
              <img :src="imgUrl(form.image_path)" alt="Preview" />
              <button class="remove-img" @click.stop="form.image_path = ''">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
            <div v-else class="upload-placeholder">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
              </svg>
              <span>Нажмите или перетащите изображение</span>
            </div>
          </div>
        </div>

        <div v-if="modal.error" class="form-error">{{ modal.error }}</div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="closeModal">Отмена</button>
          <button class="btn-save" @click="saveFlower" :disabled="modal.saving">
            <div v-if="modal.saving" class="spin spin-sm"></div>
            {{ modal.editing ? 'Сохранить' : 'Добавить' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: добавить/редактировать категорию -->
    <div v-if="catModal.open" class="modal-overlay" @click.self="closeCatModal">
      <div class="modal modal-sm">
        <div class="modal-hdr">
          <h2>{{ catModal.editing ? 'Редактировать категорию' : 'Новая категория' }}</h2>
          <button class="modal-close" @click="closeCatModal">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="form-field">
          <label>Название *</label>
          <input v-model="catForm.name" class="form-inp" placeholder="Название категории" />
        </div>

        <div v-if="catModal.error" class="form-error">{{ catModal.error }}</div>

        <div class="modal-actions">
          <button class="btn-cancel" @click="closeCatModal">Отмена</button>
          <button class="btn-save" @click="saveCategory" :disabled="catModal.saving">
            <div v-if="catModal.saving" class="spin spin-sm"></div>
            {{ catModal.editing ? 'Сохранить' : 'Добавить' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm delete product -->
    <div v-if="deleteTarget" class="modal-overlay" @click.self="deleteTarget = null">
      <div class="modal modal-sm">
        <div class="modal-hdr">
          <h2>Удалить товар?</h2>
        </div>
        <p class="confirm-text">«{{ deleteTarget.name }}» будет удалён. Это действие нельзя отменить.</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="deleteTarget = null">Отмена</button>
          <button class="btn-danger" @click="deleteFlower">Удалить</button>
        </div>
      </div>
    </div>

    <!-- Confirm delete category -->
    <div v-if="deleteCatTarget" class="modal-overlay" @click.self="deleteCatTarget = null">
      <div class="modal modal-sm">
        <div class="modal-hdr">
          <h2>Удалить категорию?</h2>
        </div>
        <p class="confirm-text">«{{ deleteCatTarget.name }}» будет удалена. Товары в этой категории останутся без категории.</p>
        <div class="modal-actions">
          <button class="btn-cancel" @click="deleteCatTarget = null">Отмена</button>
          <button class="btn-danger" @click="deleteCategory">Удалить</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const BASE = 'http://localhost:3000'
const username = localStorage.getItem('username') || 'Флорист'
const initials = username.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

const sidebarCollapsed = ref(false)
const flowers = ref([])
const categories = ref([])
const loading = ref(true)
const search = ref('')
const filterCategory = ref('')
const activeTab = ref('products')
const modal = ref({ open: false, editing: false, error: '', saving: false })
const form = ref({ id: null, name: '', price: 0, quantity: 0, category_id: '', unit: '', image_path: '' })
const uploading = ref(false)
const deleteTarget = ref(null)
const catModal = ref({ open: false, editing: false, error: '', saving: false })
const catForm = ref({ id: null, name: '' })
const deleteCatTarget = ref(null)

const menuItems = [
  { text: 'Главная', route: '/florist', iconBg: 'ibg-p', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke-linecap="round"/><path d="M9 22V12h6v10" stroke-linecap="round"/></svg>` },
  { text: 'Новая продажа', route: '/saleForm', iconBg: 'ibg-a', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
  { text: 'Каталог', route: '/catalog', iconBg: 'ibg-b', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/></svg>` },
  { text: 'Клиенты', route: '/clients', iconBg: 'ibg-t', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke-linecap="round"/></svg>` },
  { text: 'Отчёты', route: '/reports', iconBg: 'ibg-g', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18M3 10l9-7 9 7" stroke-linecap="round"/></svg>` },
  { text: 'Списания', route: '/writeoff', iconBg: 'ibg-r', icon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 12h6M3 12a9 9 0 1018 0 9 9 0 00-18 0z" stroke-linecap="round"/></svg>` },
]

function logout() { localStorage.clear(); router.push('/login') }

const filteredFlowers = computed(() => {
  let r = flowers.value
  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    r = r.filter(f => (f.name || '').toLowerCase().includes(q))
  }
  if (filterCategory.value) {
    r = r.filter(f => f.category_id === filterCategory.value)
  }
  return r
})

const totalStock = computed(() => flowers.value.reduce((s, f) => s + (f.quantity || 0), 0))
const totalValue = computed(() => flowers.value.reduce((s, f) => s + ((f.price || 0) * (f.quantity || 0)), 0))

function getCategoryCount(catId) {
  return flowers.value.filter(f => f.category_id === catId).length
}

function formatPrice(v) { return Number(v || 0).toLocaleString('ru-RU') + ' ₽' }

function imgUrl(p) {
  if (!p) return ''
  if (p.startsWith('http')) return p
  return `${BASE}/uploads/${p}`
}

async function loadData() {
  loading.value = true
  try {
    const [fr, cr] = await Promise.all([
      fetch(`${BASE}/getFlowers`),
      fetch(`${BASE}/getCategories`)
    ])
    const fd = await fr.json()
    const cd = await cr.json()
    flowers.value = fd.info || []
    categories.value = cd.info || []
  } catch { }
  finally { loading.value = false }
}

function openAddModal() {
  form.value = { id: null, name: '', price: 0, quantity: 0, category_id: '', unit: '', image_path: '' }
  modal.value = { open: true, editing: false, error: '', saving: false }
}

function openEditModal(f) {
  form.value = { id: f.id, name: f.name, price: f.price, quantity: f.quantity || 0, category_id: f.category_id || '', unit: f.unit || '', image_path: f.image_path || '' }
  modal.value = { open: true, editing: true, error: '', saving: false }
}

function closeModal() { modal.value.open = false }

function triggerFileInput() { document.querySelector('input[type="file"]').click() }

async function handleFileSelect(e) {
  const file = e.target.files[0]
  if (file) await uploadFile(file)
}

async function handleDrop(e) {
  const file = e.dataTransfer.files[0]
  if (file && file.type.startsWith('image/')) await uploadFile(file)
}

async function uploadFile(file) {
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('image', file)
    const r = await fetch(`${BASE}/uploadImage`, { method: 'POST', body: fd })
    const d = await r.json()
    if (d.filename) form.value.image_path = d.filename
  } catch { }
  finally { uploading.value = false }
}

async function saveFlower() {
  if (!form.value.name.trim()) { modal.value.error = 'Введите название'; return }
  if (!form.value.price || form.value.price < 0) { modal.value.error = 'Укажите цену'; return }
  modal.value.saving = true
  modal.value.error = ''
  try {
    const url = modal.value.editing ? `${BASE}/updateFlower/${form.value.id}` : `${BASE}/addFlower`
    const method = modal.value.editing ? 'PUT' : 'POST'
    const body = { ...form.value }
    if (!body.category_id) body.category_id = null
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!r.ok) { const d = await r.json(); modal.value.error = d.error || 'Ошибка'; return }
    closeModal()
    await loadData()
  } catch { modal.value.error = 'Ошибка соединения' }
  finally { modal.value.saving = false }
}

function confirmDelete(f) { deleteTarget.value = f }

async function deleteFlower() {
  try {
    await fetch(`${BASE}/deleteFlower/${deleteTarget.value.id}`, { method: 'DELETE' })
    deleteTarget.value = null
    await loadData()
  } catch { deleteTarget.value = null }
}

function openCatModal(c = null) {
  catForm.value = { id: c ? c.id : null, name: c ? c.name : '' }
  catModal.value = { open: true, editing: !!c, error: '', saving: false }
}

function closeCatModal() { catModal.value.open = false }

async function saveCategory() {
  if (!catForm.value.name.trim()) { catModal.value.error = 'Введите название'; return }
  catModal.value.saving = true
  catModal.value.error = ''
  try {
    const url = catModal.value.editing ? `${BASE}/updateCategory/${catForm.value.id}` : `${BASE}/addCategory`
    const method = catModal.value.editing ? 'PUT' : 'POST'
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: catForm.value.name }) })
    if (!r.ok) { const d = await r.json(); catModal.value.error = d.error || 'Ошибка'; return }
    closeCatModal()
    await loadData()
  } catch { catModal.value.error = 'Ошибка соединения' }
  finally { catModal.value.saving = false }
}

function confirmDeleteCat(c) { deleteCatTarget.value = c }

async function deleteCategory() {
  try {
    await fetch(`${BASE}/deleteCategory/${deleteCatTarget.value.id}`, { method: 'DELETE' })
    deleteCatTarget.value = null
    await loadData()
  } catch { deleteCatTarget.value = null }
}

onMounted(loadData)
</script>

<style scoped>
* { box-sizing: border-box; }

.page-wrap { min-height: 100vh; background: #0f0f13; display: flex; }

/* SIDEBAR */
.sidebar { width: 220px; min-width: 220px; background: #18181f; border-right: 1px solid #2a2a35; padding: 18px 12px; display: flex; flex-direction: column; transition: width .25s, min-width .25s; overflow: hidden; position: sticky; top: 0; height: 100vh; flex-shrink: 0; }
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

/* MAIN */
.main { flex: 1; padding: 28px 32px; overflow-y: auto; min-width: 0; }

.page-hdr { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 16px; flex-wrap: wrap; }
.page-hdr-left { display: flex; align-items: center; gap: 12px; }
.page-title { font-size: 22px; font-weight: 700; color: #f0f0f5; margin: 0; }
.page-count { background: rgba(90,168,240,.12); color: #5aa8f0; font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 20px; }
.page-hdr-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.search-wrap { position: relative; display: flex; align-items: center; background: #18181f; border: 1px solid #2a2a35; border-radius: 10px; padding: 0 12px; gap: 8px; color: #5a5a70; transition: border-color .2s; }
.search-wrap:focus-within { border-color: #7C6AF5; color: #9b8af8; }
.search-inp { background: none; border: none; outline: none; color: #d0d0de; font-size: 13px; padding: 9px 0; width: 200px; font-family: inherit; }
.search-inp::placeholder { color: #5a5a70; }
.search-clear { background: none; border: none; cursor: pointer; color: #5a5a70; padding: 2px; display: flex; }
.search-clear:hover { color: #f0727a; }

.filter-sel { background: #18181f; border: 1px solid #2a2a35; border-radius: 10px; padding: 9px 12px; color: #c0c0d4; font-size: 13px; outline: none; cursor: pointer; font-family: inherit; transition: border-color .2s; }
.filter-sel:focus { border-color: #7C6AF5; }

.add-btn { display: flex; align-items: center; gap: 7px; padding: 9px 16px; background: #7C6AF5; border: none; border-radius: 10px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; transition: background .2s; white-space: nowrap; }
.add-btn:hover { background: #6b5ae0; }
.add-btn--sm { padding: 7px 14px; font-size: 12px; }

/* STATS */
.stats-row { display: flex; gap: 14px; margin-bottom: 20px; flex-wrap: wrap; }
.stat-card { display: flex; align-items: center; gap: 14px; background: #18181f; border: 1px solid #2a2a35; border-radius: 14px; padding: 14px 18px; flex: 1; min-width: 160px; }
.stat-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-val { font-size: 20px; font-weight: 700; color: #f0f0f5; margin: 0 0 3px; }
.stat-lbl { font-size: 12px; color: #5a5a70; margin: 0; }

/* TABS */
.tabs { display: flex; gap: 8px; margin-bottom: 20px; }
.tab { display: flex; align-items: center; gap: 7px; padding: 9px 16px; background: none; border: 1px solid #2a2a35; border-radius: 10px; color: #8a8a9e; font-size: 13px; font-weight: 500; cursor: pointer; font-family: inherit; transition: all .2s; }
.tab:hover { border-color: #3a3a50; color: #c0c0d4; }
.tab.active { border-color: #7C6AF5; color: #c8c0ff; background: rgba(124,106,245,.08); }

/* LOADING / EMPTY */
.loading-state, .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 80px 20px; color: #5a5a70; }
.empty-state svg { opacity: .3; }
.empty-state p { margin: 0; font-size: 15px; font-weight: 500; color: #6b6b80; }
.empty-state span { font-size: 13px; }

/* PRODUCTS GRID */
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }

.product-card { background: #18181f; border: 1px solid #2a2a35; border-radius: 14px; overflow: hidden; transition: border-color .2s, transform .2s; }
.product-card:hover { border-color: #3a3a50; transform: translateY(-2px); }

.pcard-img { position: relative; height: 140px; background: #0f0f13; }
.pcard-img img { width: 100%; height: 100%; object-fit: cover; }
.pcard-no-img { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #3a3a50; }

.pcard-stock { position: absolute; bottom: 8px; right: 8px; font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 6px; background: rgba(62,201,154,.15); color: #3ec99a; border: 1px solid rgba(62,201,154,.25); }
.pcard-stock.low { background: rgba(239,176,66,.15); color: #efb042; border-color: rgba(239,176,66,.25); }
.pcard-stock.out { background: rgba(240,114,122,.15); color: #f0727a; border-color: rgba(240,114,122,.25); }

.pcard-body { padding: 12px 14px; }
.pcard-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.pcard-name { font-size: 13.5px; font-weight: 600; color: #d8d8e8; line-height: 1.3; }
.pcard-actions { display: flex; gap: 4px; flex-shrink: 0; }
.pcard-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pcard-cat { font-size: 11px; color: #6b6b80; background: rgba(255,255,255,.04); padding: 2px 7px; border-radius: 4px; }
.pcard-price { font-size: 14px; font-weight: 700; color: #efb042; }
.pcard-unit { display: block; margin-top: 4px; font-size: 11px; color: #5a5a70; }

/* CATEGORIES */
.cat-header { margin-bottom: 16px; }
.cats-list { display: flex; flex-direction: column; gap: 8px; }
.cat-item { display: flex; align-items: center; justify-content: space-between; background: #18181f; border: 1px solid #2a2a35; border-radius: 12px; padding: 14px 16px; transition: border-color .15s; }
.cat-item:hover { border-color: #3a3a50; }
.cat-info { display: flex; align-items: center; gap: 12px; }
.cat-name { font-size: 14px; font-weight: 500; color: #d8d8e8; }
.cat-count { font-size: 12px; color: #5a5a70; background: rgba(255,255,255,.04); padding: 3px 10px; border-radius: 20px; }
.cat-actions { display: flex; gap: 6px; }

/* ROW ACTIONS */
.row-actions { display: flex; gap: 6px; justify-content: flex-end; }
.row-btn { width: 30px; height: 30px; border-radius: 7px; border: 1px solid #2a2a35; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background .15s, border-color .15s, color .15s; color: #5a5a70; }
.row-btn--edit:hover { background: rgba(90,168,240,.1); border-color: rgba(90,168,240,.3); color: #5aa8f0; }
.row-btn--del:hover { background: rgba(240,114,122,.1); border-color: rgba(240,114,122,.3); color: #f0727a; }

/* MODAL */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(4px); }
.modal { background: #18181f; border: 1px solid #2a2a35; border-radius: 16px; padding: 24px; width: 460px; max-width: 95vw; display: flex; flex-direction: column; gap: 16px; }
.modal-sm { width: 360px; }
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
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

.img-upload-area { border: 2px dashed #2a2a35; border-radius: 12px; padding: 20px; text-align: center; cursor: pointer; transition: border-color .2s; background: #0f0f13; }
.img-upload-area:hover { border-color: #7C6AF5; }
.upload-placeholder { display: flex; flex-direction: column; align-items: center; gap: 10px; color: #5a5a70; }
.upload-placeholder span { font-size: 12px; }
.upload-progress { display: flex; align-items: center; justify-content: center; gap: 10px; color: #8a8a9e; font-size: 13px; }
.uploaded-img { position: relative; display: inline-block; }
.uploaded-img img { max-width: 120px; max-height: 80px; border-radius: 8px; object-fit: cover; }
.remove-img { position: absolute; top: -6px; right: -6px; width: 20px; height: 20px; border-radius: 50%; background: #f0727a; border: none; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.remove-img:hover { background: #e05560; }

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

.spin { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,.15); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
.spin-sm { width: 14px; height: 14px; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
