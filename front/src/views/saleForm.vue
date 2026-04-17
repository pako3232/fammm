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
      <!-- Шапка -->
      <div class="page-header">
        <router-link to="/florist" class="back-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M19 12H5M12 5l-7 7 7 7" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </router-link>
        <h1 class="page-title">Новая продажа</h1>
      </div>

      <div class="layout">
        <!-- ЛЕВАЯ КОЛОНКА: витрина товаров -->
        <div class="panel-left">

        <!-- Поиск + категории -->
        <div class="catalog-header">
          <div class="search-wrap">
            <svg class="search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
            </svg>
            <input v-model="search" class="search-inp" placeholder="Поиск товара..."/>
            <button v-if="search" class="search-clear" @click="search=''">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg>
            </button>
          </div>

          <div class="cat-tabs-wrap">
            <button class="cat-tab" :class="{active: activeCat==='all'}" @click="activeCat='all'">Все</button>
            <button class="cat-tab" :class="{active: activeCat==='bouquets'}" @click="activeCat='bouquets'">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
              </svg>
              Букеты
            </button>
            <button v-for="cat in categories" :key="cat.id"
              class="cat-tab" :class="{active: activeCat===cat.id}"
              @click="activeCat=cat.id">
              {{ cat.name }}
            </button>
          </div>
        </div>

        <!-- Букеты (если выбрана вкладка «Букеты») -->
        <div v-if="activeCat==='bouquets'" class="items-grid">
          <div v-for="b in bouquetOptions" :key="'bq-'+b.id"
            class="item-card bouquet-card"
            @click="addBouquet(b)">
            <div class="icard-img-wrap">
              <img v-if="b.image_path"
                :src="'http://localhost:3000/uploads/' + b.image_path"
                :alt="b.name" class="icard-img"
                @error="$event.target.style.display='none'"/>
              <div v-else class="icard-img-ph bouquet-ph">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
                </svg>
              </div>
            </div>
            <div class="icard-info">
              <p class="icard-name">{{ b.name }}</p>
              <p class="icard-price">{{ b.price }} ₽</p>
              <div v-if="b.composition && b.composition.length" class="icard-comp">
                <span v-for="(c,i) in b.composition.slice(0,3)" :key="i" class="icard-comp-tag">{{ c.name }}</span>
                <span v-if="b.composition.length > 3" class="icard-comp-tag muted">+{{ b.composition.length - 3 }}</span>
              </div>
            </div>
            <div class="icard-add-ico">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg>
            </div>
          </div>
          <div v-if="!bouquetOptions.length" class="items-empty">
            Букетов нет — добавьте в каталоге
          </div>
        </div>

        <!-- Товары -->
        <div v-else class="items-grid">
          <div v-for="item in filteredItems" :key="item.id"
            class="item-card"
            @click="addItem(item)">
            <div class="icard-img-wrap">
              <img v-if="item.image_path"
                :src="'http://localhost:3000/uploads/' + item.image_path"
                :alt="item.name" class="icard-img"
                @error="$event.target.style.display='none'"/>
              <div v-else class="icard-img-ph">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                  <path d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14h-3v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z" stroke-linecap="round"/>
                  <path d="M9 14h6v6H9z" stroke-linecap="round"/>
                </svg>
              </div>
              <!-- Счётчик сколько уже в корзине -->
              <div v-if="cartCountOf(item.id) > 0" class="icard-count-badge">
                {{ cartCountOf(item.id) }}
              </div>
            </div>
            <div class="icard-info">
              <p class="icard-name">{{ item.name }}</p>
              <p class="icard-price">{{ item.price }} ₽</p>
            </div>
            <div class="icard-add-ico">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14" stroke-linecap="round"/></svg>
            </div>
          </div>
          <div v-if="!filteredItems.length" class="items-empty">
            Ничего не найдено
          </div>
        </div>
        </div>
        <!-- ПРАВАЯ КОЛОНКА: корзина + бонусы + итог -->
        <div class="panel-right">

        <!-- Корзина -->
        <div class="cart-section">
          <div class="section-label-row">
            <div class="section-label"><div class="dot dp"></div>Заказ</div>
            <button v-if="cartRows.length" class="clear-btn" @click="cartRows=[]">Очистить</button>
          </div>

          <!-- Пустая корзина -->
          <div v-if="!cartRows.length" class="cart-empty">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2 9M17 13l2 9M9 21h6" stroke-linecap="round"/>
            </svg>
            <p>Нажмите на товар слева</p>
          </div>

          <!-- Строки корзины -->
          <div v-else class="cart-list">
            <template v-for="(row, idx) in cartRows" :key="row._key">

              <!-- Разделитель-заголовок букета -->
              <div v-if="row._bouquetStart" class="bouquet-group-header">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke-linecap="round"/>
                </svg>
                {{ row._bouquetStart }}
                <button class="bq-remove-group" @click="removeBouquetGroup(row._bouquetGroup)" title="Удалить весь букет">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg>
                </button>
              </div>

              <!-- Строка товара -->
              <div class="cart-row" :class="{'cart-row--bouquet': row._bouquetGroup}">
                <!-- Фото -->
                <div class="cart-thumb">
                  <img v-if="row.image_path"
                    :src="'http://localhost:3000/uploads/' + row.image_path"
                    :alt="row.name" class="cart-img"
                    @error="$event.target.style.display='none'"/>
                  <div v-else class="cart-img-ph">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14h-3v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z" stroke-linecap="round"/>
                      <path d="M9 14h6v6H9z" stroke-linecap="round"/>
                    </svg>
                  </div>
                </div>

                <!-- Название -->
                <span class="cart-name">{{ row.name }}</span>

                <!-- Цена (редактируемая) -->
                <div class="price-edit-wrap" @click.stop>
                  <input v-model.number="row.price" type="number" min="0" class="price-inp"/>
                  <span class="price-sfx">₽</span>
                </div>

                <!-- Количество -->
                <div class="qty-ctrl">
                  <button class="qbtn" @click="row.quantity = Math.max(1, row.quantity - 1)">−</button>
                  <span class="qval">{{ row.quantity }}</span>
                  <button class="qbtn" @click="row.quantity++">+</button>
                </div>

                <!-- Сумма -->
                <span class="cart-sum">{{ (row.price * row.quantity).toLocaleString('ru-RU') }}₽</span>

                <!-- Удалить строку -->
                <button class="rm-btn" @click="cartRows.splice(idx, 1)">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg>
                </button>
              </div>

            </template>
          </div>
        </div>

        <!-- Доставка -->
        <div class="mini-section">
          <div class="mini-section-row">
            <div class="section-label"><div class="dot db"></div>Доставка</div>
            <label class="toggle"><input type="checkbox" v-model="delivery"/><span class="trk"><span class="thumb"></span></span></label>
          </div>
          <input v-if="delivery" v-model.number="deliveryPrice" type="number" min="0" class="inp w100 fade-in mt6" placeholder="Стоимость, ₽"/>
        </div>

        <!-- Бонусная программа -->
        <div class="mini-section">
          <div class="section-label mb8"><div class="dot da"></div>Бонусная программа</div>
          <div class="phone-row">
            <input :value="displayPhone" @input="onPhoneInput" @keyup.enter="checkBonus"
              type="tel" class="inp" placeholder="+7 (___) ___-__-__"
              style="flex:1;min-width:0" maxlength="18"/>
            <button class="check-btn" @click="checkBonus" :class="{loading: isCheckingBonus}">
              <span v-if="!isCheckingBonus">Проверить</span>
              <span v-else class="spinner"></span>
            </button>
          </div>

          <div v-if="bonusClicked && clientBonus === null" class="client-card client-miss fade-in">
            <div class="miss-icon">?</div>
            <div><p class="miss-title">Клиент не найден</p><p class="miss-sub">{{ displayPhone }}</p></div>
            <button class="reg-btn">Зарегистрировать</button>
          </div>

          <div v-if="bonusClicked && clientBonus !== null" class="client-card fade-in">
            <div class="client-row">
              <div class="c-avatar">{{ (clientName||'?')[0].toUpperCase() }}</div>
              <div>
                <p class="c-name">{{ clientName }}</p>
                <p class="c-balance">Баланс: <b>{{ clientBonus }} ₽</b></p>
              </div>
            </div>
            <div class="bonus-btns">
              <button class="bbonus" :class="{active: activeBonusButton==='nakopit'}" @click="nakopit">↑ Накопить {{ showBonus }}</button>
              <button v-if="canUseBonus>0" class="bbonus" :class="{active: activeBonusButton==='spisat'}" @click="spisat">↓ Списать {{ canUseBonus }}</button>
              <button v-else class="bbonus off">Нечего списывать</button>
            </div>
          </div>
        </div>

        <!-- Итог -->
        <div class="summary-block">
          <div class="sum-lines">
            <div class="sum-row"><span class="sl">Товары</span><span class="sv">{{ itemsTotal.toLocaleString('ru-RU') }} ₽</span></div>
            <div class="sum-row" v-if="delivery && deliveryPrice"><span class="sl">Доставка</span><span class="sv">{{ Number(deliveryPrice).toLocaleString('ru-RU') }} ₽</span></div>
            <div class="sum-row" v-if="discount"><span class="sl">Скидка (бонусы)</span><span class="sv red">−{{ discount }} ₽</span></div>
          </div>
          <div class="sdiv"></div>
          <div class="total-row">
            <span class="tl">Итого</span>
            <span class="tv">{{ discountedPrice.toLocaleString('ru-RU') }} ₽</span>
          </div>
          <button class="submit-btn" @click="push" :disabled="!canSubmit">Зафиксировать продажу</button>
        </div>
      </div>
    </div>
  </main>
</div>
</template>

<script>
import axios from 'axios'
import { useRouter } from 'vue-router'

let _key = 0
let _bqGroup = 0

export default {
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
      allItems: [],
      bouquetOptions: [],
      categories: [],
      search: '',
      activeCat: 'all',
      cartRows: [],
      delivery: false,
      deliveryPrice: null,
      phoneNumber: '',
      isCheckingBonus: false,
      bonusClicked: false,
      activeBonusButton: '',
      clientBonus: null,
      clientName: null,
      clientID: null,
      discount: null,
      bonus: null,
    }
  },

  mounted() {
    Promise.all([
      axios.get('http://localhost:3000/getFlowers'),
      axios.get('http://localhost:3000/getPackages'),
      axios.get('http://localhost:3000/getBouquets').catch(() => ({ data: { info: [] } })),
      axios.get('http://localhost:3000/getCategories').catch(() => ({ data: { info: [] } })),
    ]).then(([fl, pk, bq, cats]) => {
      const flowers = (fl.data.info || []).map(f => ({ ...f, _type: 'flower' }))
      const packages = (pk.data.info || []).map(p => ({ ...p, _type: 'package', category_name: 'Упаковка' }))
      this.allItems = [...flowers, ...packages]
      this.bouquetOptions = bq.data.info || []
      this.categories = cats.data.info || []
    })
  },

  computed: {
    filteredItems() {
      return this.allItems.filter(item => {
        const matchSearch = !this.search || item.name.toLowerCase().includes(this.search.toLowerCase())
        const matchCat = this.activeCat === 'all' ||
          item.category_id === this.activeCat ||
          (this.activeCat === null && !item.category_id) ||
          (item._type === 'package' && this.activeCat === 'packages')
        let catMatch = this.activeCat === 'all'
        if (!catMatch) {
          if (typeof this.activeCat === 'number') catMatch = item.category_id === this.activeCat
          if (this.activeCat === 'packages') catMatch = item._type === 'package'
        }
        return matchSearch && (this.activeCat === 'all' ? true : catMatch)
      })
    },

    itemsTotal() {
      return this.cartRows.reduce((s, r) => s + r.price * r.quantity, 0)
    },

    fullPrice() {
      let t = this.itemsTotal
      if (this.delivery && this.deliveryPrice) t += Number(this.deliveryPrice)
      return t
    },

    discountedPrice() { return Math.max(0, this.fullPrice - (this.discount || 0)) },

    showBonus() {
      const base = this.delivery && this.deliveryPrice
        ? this.fullPrice - Number(this.deliveryPrice)
        : this.fullPrice
      return Math.round(base / 10)
    },

    canUseBonus() {
      const base = this.fullPrice - (this.delivery && this.deliveryPrice ? Number(this.deliveryPrice) : 0)
      return Math.min(this.clientBonus || 0, Math.round(base * 0.3))
    },

    canSubmit() { return this.cartRows.length > 0 && this.fullPrice > 0 },

    displayPhone() {
      const d = this.phoneNumber.slice(0, 11)
      if (!d.length) return ''
      let f = '+7'
      if (d.length > 1) f += ` (${d.slice(1, 4)}`
      if (d.length >= 4) f += `) ${d.slice(4, 7)}`
      if (d.length >= 7) f += `–${d.slice(7, 9)}`
      if (d.length >= 9) f += `–${d.slice(9, 11)}`
      return f
    },
  },

  methods: {
    cartCountOf(id) {
      return this.cartRows.filter(r => r.id === id && !r._bouquetGroup)
        .reduce((s, r) => s + r.quantity, 0)
    },

    addItem(item) {
      const existing = this.cartRows.find(r => r.id === item.id && !r._bouquetGroup)
      if (existing) { existing.quantity++; return }
      this.cartRows.push({
        _key: ++_key,
        _bouquetGroup: null,
        _bouquetStart: null,
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: 1,
        image_path: item.image_path || null,
      })
    },

    addBouquet(bouquet) {
      const group = ++_bqGroup
      const rows = []
      if (bouquet.composition && bouquet.composition.length) {
        bouquet.composition.forEach((c, i) => {
          rows.push({
            _key: ++_key,
            _bouquetGroup: group,
            _bouquetStart: i === 0 ? bouquet.name : null,
            id: c.flowerID,
            name: c.name,
            price: c.price,
            quantity: c.quantity,
            image_path: c.image_path || null,
          })
        })
      } else {
        rows.push({
          _key: ++_key,
          _bouquetGroup: group,
          _bouquetStart: bouquet.name,
          id: null,
          name: bouquet.name,
          price: bouquet.price,
          quantity: 1,
          image_path: bouquet.image_path || null,
        })
      }
      this.cartRows.push(...rows)
    },

    removeBouquetGroup(group) {
      this.cartRows = this.cartRows.filter(r => r._bouquetGroup !== group)
    },

    onPhoneInput(e) {
      const digits = e.target.value.replace(/\D/g, '').slice(0, 11)
      this.phoneNumber = digits
      this.$nextTick(() => { e.target.value = this.displayPhone })
    },

    checkBonus() {
      if (!this.phoneNumber || this.phoneNumber.length < 10) return
      this.isCheckingBonus = true
      this.bonusClicked = false
      this.activeBonusButton = ''
      axios.post('http://localhost:3000/bonusCheck', { phoneNumber: this.phoneNumber })
        .then(r => { this.clientBonus = Number(r.data.info.bonuses); this.clientName = r.data.info.name; this.clientID = r.data.info.id })
        .catch(() => { this.clientBonus = null; this.clientName = null; this.clientID = null })
        .finally(() => { this.bonusClicked = true; this.isCheckingBonus = false })
    },

    nakopit() { this.activeBonusButton = 'nakopit'; this.discount = null; this.bonus = this.showBonus },
    spisat() { this.activeBonusButton = 'spisat'; this.discount = this.canUseBonus; this.bonus = null },

    push() {
      const items = this.cartRows
        .filter(r => r.id)
        .map(r => ({ id: r.id, quantity: r.quantity, price: r.price }))
      axios.post('http://localhost:3000/pushSale', {
        items,
        package: null,
        discount: this.discount,
        bonus: this.bonus,
        deliveryPrice: this.delivery ? this.deliveryPrice : null,
        fullPrice: this.fullPrice,
        discountedPrice: this.discountedPrice,
        date: new Date().toISOString().slice(0, 19).replace('T', ' '),
        clientID: this.clientID,
        userID: localStorage.getItem('userID'),
      }).then(() => { this.$router.push('/florist') })
    },
  },
}
</script>

<style scoped>
/* ─── Обёртка ─────────────────────────────────────────────── */
.page-wrap {
  min-height: 100vh;
  background: #0f0f13;
  display: flex;
}

/* ─── SIDEBAR ─────────────────────────────────────────────── */
.sidebar {
  width: 220px;
  min-width: 220px;
  background: #18181f;
  border-right: 1px solid #2a2a35;
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  transition: padding .25s;
  overflow: hidden;
  position: sticky;
  top: 0;
  height: 100vh;
  flex-shrink: 0;
  z-index: 10;
}
.sidebar.collapsed { width: 60px; min-width: 60px; padding: 18px 8px; }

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

/* ─── MAIN ─────────────────────────────────────────────── */
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-header {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 20px 10px; flex-shrink: 0;
}
.back-btn {
  width: 34px; height: 34px; background: #18181f; border: 1px solid #2a2a35;
  border-radius: 9px; display: flex; align-items: center; justify-content: center;
  color: #8888a0; text-decoration: none; flex-shrink: 0; transition: border-color .2s, color .2s;
}
.back-btn:hover { border-color: #7C6AF5; color: #7C6AF5; }
.page-title { font-size: 18px; font-weight: 700; color: #f0f0f5; margin: 0; }

/* ─── Двухколоночный макет ────────────────────────────────── */
.layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 0;
  flex: 1;
  overflow: hidden;
}

/* ─── Левая панель: витрина ───────────────────────────────── */
.panel-left {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid #2a2a35;
}

.catalog-header {
  padding: 10px 16px 0;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.search-wrap {
  position: relative;
}
.search-ico { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: #5a5a70; pointer-events: none; }
.search-inp {
  width: 100%; background: #18181f; border: 1px solid #2a2a35; border-radius: 9px;
  color: #d0d0de; font-size: 13px; padding: 9px 32px 9px 32px;
  outline: none; font-family: inherit; transition: border-color .2s; box-sizing: border-box;
}
.search-inp:focus { border-color: #7C6AF5; }
.search-inp::placeholder { color: #3a3a4a; }
.search-clear {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  background: none; border: none; color: #5a5a70; cursor: pointer; padding: 2px; display: flex;
  border-radius: 4px; transition: color .2s;
}
.search-clear:hover { color: #d0d0de; }

.cat-tabs-wrap {
  display: flex; gap: 4px; flex-wrap: nowrap; overflow-x: auto; padding-bottom: 8px;
  scrollbar-width: none;
}
.cat-tabs-wrap::-webkit-scrollbar { display: none; }
.cat-tab {
  flex-shrink: 0; display: flex; align-items: center; gap: 5px;
  background: none; border: 1px solid #2a2a35; border-radius: 7px;
  color: #6b6b80; font-size: 12px; font-weight: 500; padding: 5px 11px;
  cursor: pointer; font-family: inherit; transition: all .2s; white-space: nowrap;
}
.cat-tab:hover { border-color: #4a4a60; color: #c0c0d4; }
.cat-tab.active { background: rgba(124,106,245,.12); border-color: rgba(124,106,245,.4); color: #9b8af8; }

/* Сетка товаров */
.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
  padding: 10px 16px 16px;
  overflow-y: auto;
  flex: 1;
  align-content: start;
}

.item-card {
  background: #18181f; border: 1px solid #2a2a35; border-radius: 12px;
  overflow: hidden; cursor: pointer; position: relative;
  transition: border-color .18s, transform .15s, background .18s;
  display: flex; flex-direction: column;
}
.item-card:hover { border-color: #7C6AF5; transform: translateY(-2px); background: #1c1c26; }
.item-card:active { transform: translateY(0); }
.bouquet-card:hover { border-color: #efb042; }

.icard-img-wrap { position: relative; aspect-ratio: 1; background: #0f0f13; }
.icard-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.icard-img-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #3a3a50; }
.bouquet-ph { color: #efb042; }

/* Значок кол-ва в корзине */
.icard-count-badge {
  position: absolute; top: 6px; right: 6px;
  background: #7C6AF5; color: #fff; border-radius: 50%;
  width: 20px; height: 20px; font-size: 11px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}

.icard-info { padding: 7px 9px 8px; flex: 1; }
.icard-name { font-size: 12px; font-weight: 600; color: #d0d0de; margin: 0 0 3px; line-height: 1.3; }
.icard-price { font-size: 12px; font-weight: 700; color: #3ec99a; margin: 0; }
.icard-comp { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 4px; }
.icard-comp-tag { background: rgba(239,176,66,.1); color: #efb042; border-radius: 4px; font-size: 10px; padding: 2px 5px; }
.icard-comp-tag.muted { color: #5a5a70; background: rgba(255,255,255,.04); }

.icard-add-ico {
  position: absolute; bottom: 7px; right: 8px;
  background: rgba(124,106,245,.15); color: #9b8af8;
  border-radius: 5px; width: 22px; height: 22px;
  display: flex; align-items: center; justify-content: center;
  transition: background .2s;
}
.item-card:hover .icard-add-ico { background: rgba(124,106,245,.3); }
.bouquet-card .icard-add-ico { background: rgba(239,176,66,.15); color: #efb042; }
.bouquet-card:hover .icard-add-ico { background: rgba(239,176,66,.3); }

.items-empty { grid-column: 1/-1; text-align: center; padding: 48px 16px; color: #3a3a50; font-size: 13px; }

/* ─── Правая панель: корзина ──────────────────────────────── */
.panel-right {
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow-y: auto;
  padding: 12px 16px 20px;
  background: #0f0f13;
}

.section-label-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.section-label { display: flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 700; color: #7a7a92; text-transform: uppercase; letter-spacing: .07em; }
.dot { width: 6px; height: 6px; border-radius: 50%; }
.dot.dp { background: #7C6AF5; } .dot.db { background: #5aa8f0; } .dot.da { background: #efb042; }
.mb8 { margin-bottom: 8px; }

.clear-btn { background: none; border: none; color: #4a4a60; font-size: 11px; cursor: pointer; font-family: inherit; transition: color .2s; }
.clear-btn:hover { color: #f0727a; }

.cart-section { margin-bottom: 10px; }

.cart-empty { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 24px 0; color: #3a3a50; }
.cart-empty p { font-size: 12px; margin: 0; }

.cart-list { display: flex; flex-direction: column; gap: 0; }

/* Заголовок группы букета */
.bouquet-group-header {
  display: flex; align-items: center; gap: 6px;
  font-size: 11px; font-weight: 700; color: #efb042;
  padding: 8px 4px 4px;
  border-top: 1px solid rgba(239,176,66,.15);
  margin-top: 4px;
}
.bouquet-group-header:first-child { margin-top: 0; border-top: none; }
.bq-remove-group {
  margin-left: auto; background: none; border: none; color: #4a4a60;
  cursor: pointer; padding: 2px; display: flex; border-radius: 4px; transition: color .2s;
}
.bq-remove-group:hover { color: #f0727a; }

/* Строка в корзине */
.cart-row {
  display: flex; align-items: center; gap: 6px;
  padding: 6px 0 6px 0;
  border-bottom: 1px solid rgba(255,255,255,.04);
}
.cart-row--bouquet {
  padding-left: 14px;
  background: rgba(239,176,66,.03);
  border-radius: 6px;
  margin-bottom: 2px;
}

.cart-thumb {
  width: 30px; height: 30px; border-radius: 6px; overflow: hidden;
  flex-shrink: 0; background: #18181f; border: 1px solid #2a2a35;
  display: flex; align-items: center; justify-content: center;
}
.cart-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cart-img-ph { color: #3a3a50; display: flex; align-items: center; justify-content: center; }

.cart-name { flex: 1; font-size: 12px; font-weight: 500; color: #c0c0d4; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Редактируемая цена */
.price-edit-wrap { display: flex; align-items: center; gap: 2px; flex-shrink: 0; }
.price-inp {
  width: 54px; background: #18181f; border: 1px solid #2a2a35; border-radius: 6px;
  color: #9b8af8; font-size: 12px; font-weight: 600; padding: 4px 5px;
  outline: none; font-family: inherit; text-align: right;
  transition: border-color .2s;
}
.price-inp:focus { border-color: #7C6AF5; }
.price-sfx { font-size: 11px; color: #5a5a70; }

.qty-ctrl { display: flex; align-items: center; background: #18181f; border: 1px solid #2a2a35; border-radius: 6px; overflow: hidden; flex-shrink: 0; }
.qbtn { width: 22px; height: 26px; background: none; border: none; color: #7C6AF5; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background .15s; }
.qbtn:hover { background: rgba(124,106,245,.12); }
.qval { font-size: 11px; font-weight: 700; color: #e2e2e8; min-width: 18px; text-align: center; }

.cart-sum { font-size: 12px; font-weight: 700; color: #9b8af8; min-width: 46px; text-align: right; flex-shrink: 0; }
.rm-btn { background: none; border: none; color: #3a3a50; cursor: pointer; padding: 3px; display: flex; border-radius: 5px; transition: color .2s; flex-shrink: 0; }
.rm-btn:hover { color: #f0727a; }

/* ─── Доставка ────────────────────────────────────────────── */
.mini-section {
  background: #18181f; border: 1px solid #2a2a35; border-radius: 12px;
  padding: 12px 14px; margin-bottom: 8px;
}
.mini-section-row { display: flex; align-items: center; justify-content: space-between; }
.mt6 { margin-top: 6px; }
.inp { background: #0f0f13; border: 1px solid #2a2a35; border-radius: 8px; color: #d0d0de; font-size: 13px; padding: 8px 10px; outline: none; font-family: inherit; transition: border-color .2s; box-sizing: border-box; }
.inp:focus { border-color: #7C6AF5; }
.inp::placeholder { color: #3a3a4a; }
.w100 { width: 100%; }

.toggle { display: flex; align-items: center; cursor: pointer; }
.toggle input { display: none; }
.trk { width: 36px; height: 20px; background: #2a2a35; border-radius: 10px; position: relative; transition: background .2s; }
.toggle input:checked + .trk { background: #7C6AF5; }
.thumb { position: absolute; width: 14px; height: 14px; background: #fff; border-radius: 50%; top: 3px; left: 3px; transition: transform .2s; }
.toggle input:checked + .trk .thumb { transform: translateX(16px); }

/* ─── Бонусы ─────────────────────────────────────────────── */
.phone-row { display: flex; gap: 7px; }
.check-btn { background: #7C6AF5; border: none; border-radius: 8px; color: #fff; font-size: 12px; font-weight: 600; padding: 8px 13px; cursor: pointer; flex-shrink: 0; font-family: inherit; transition: background .2s; min-width: 80px; display: flex; align-items: center; justify-content: center; }
.check-btn:hover { background: #6a58e0; }
.check-btn.loading { pointer-events: none; opacity: .7; }

.client-card { margin-top: 9px; background: #0f0f13; border: 1px solid #2a2a35; border-radius: 9px; padding: 11px; }
.client-miss { display: flex; align-items: center; gap: 10px; }
.miss-icon { width: 28px; height: 28px; border-radius: 7px; background: rgba(240,114,122,.1); color: #f0727a; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.miss-title { font-size: 12px; color: #d0d0de; margin: 0 0 2px; font-weight: 500; }
.miss-sub { font-size: 11px; color: #5a5a70; margin: 0; }
.reg-btn { margin-left: auto; background: none; border: 1px solid #3a3a50; border-radius: 6px; color: #8888a0; font-size: 11px; padding: 5px 9px; cursor: pointer; font-family: inherit; white-space: nowrap; }
.client-row { display: flex; align-items: center; gap: 9px; margin-bottom: 9px; }
.c-avatar { width: 30px; height: 30px; border-radius: 7px; background: rgba(124,106,245,.15); color: #9b8af8; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.c-name { font-size: 13px; font-weight: 600; color: #e2e2e8; margin: 0 0 2px; }
.c-balance { font-size: 11px; color: #6b6b80; margin: 0; }
.c-balance b { color: #efb042; }
.bonus-btns { display: flex; gap: 6px; }
.bbonus { flex: 1; background: #18181f; border: 1px solid #2a2a35; border-radius: 7px; color: #8888a0; font-size: 11px; font-weight: 600; padding: 7px 6px; cursor: pointer; font-family: inherit; transition: all .2s; text-align: center; }
.bbonus:hover { border-color: #4a4a60; color: #d0d0de; }
.bbonus.active { background: rgba(124,106,245,.12); border-color: rgba(124,106,245,.45); color: #9b8af8; }
.bbonus.off { opacity: .35; cursor: default; }

/* ─── Итог ───────────────────────────────────────────────── */
.summary-block { background: #18181f; border: 1px solid #2a2a35; border-radius: 12px; padding: 14px; }
.sum-lines { display: flex; flex-direction: column; gap: 6px; }
.sum-row { display: flex; justify-content: space-between; }
.sl { font-size: 12px; color: #6b6b80; }
.sv { font-size: 12px; font-weight: 600; color: #c0c0d4; }
.sv.red { color: #f0727a; }
.sdiv { height: 1px; background: #2a2a35; margin: 10px 0; }
.total-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
.tl { font-size: 14px; font-weight: 700; color: #f0f0f5; }
.tv { font-size: 20px; font-weight: 700; color: #3ec99a; }
.submit-btn { width: 100%; background: #7C6AF5; border: none; border-radius: 9px; color: #fff; font-size: 13px; font-weight: 700; padding: 13px; cursor: pointer; font-family: inherit; transition: background .2s, transform .1s, opacity .2s; }
.submit-btn:hover:not(:disabled) { background: #6a58e0; }
.submit-btn:active:not(:disabled) { transform: scale(.98); }
.submit-btn:disabled { opacity: .3; cursor: not-allowed; }

.fade-in { animation: fi .2s ease; }
@keyframes fi { from { opacity:0; } to { opacity:1; } }
.spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,.3); border-top-color: #fff; border-radius: 50%; animation: sp .7s linear infinite; }
@keyframes sp { to { transform: rotate(360deg); } }

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; height: auto; }
  .panel-left { height: 60vh; }
  .items-grid { grid-template-columns: repeat(3, 1fr); }
}
</style>