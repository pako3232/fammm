<template>
   <div class="reports-wrap">
 
     <!-- Sidebar -->
     <aside class="sidebar">
       <div class="sidebar-brand">
         <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
           <circle cx="16" cy="16" r="15" stroke="#7C6AF5" stroke-width="1.5"/>
           <path d="M10 20c2-4 4-6.5 6-8M16 12c2.5 2 5 4.5 6 8" stroke="#7C6AF5" stroke-width="1.5" stroke-linecap="round"/>
           <circle cx="16" cy="11.5" r="1.8" fill="#7C6AF5"/>
         </svg>
         <span class="brand-name">FAM CRM</span>
       </div>
       <router-link to="/florist" class="back-link">
         <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
           <path d="M19 12H5M12 5l-7 7 7 7" stroke-linecap="round"/>
         </svg>
         Назад
       </router-link>
 
       <!-- Навигация по разделам -->
       <nav class="side-nav">
         <button v-for="s in sections" :key="s.id"
           class="side-nav-btn" :class="{active: activeSection===s.id}"
           @click="activeSection=s.id">
           <span v-html="s.icon" class="snb-icon"></span>
           {{ s.label }}
         </button>
       </nav>
     </aside>
 
     <main class="main" v-if="!loading">
 
       <!-- ══════ ШАПКА с периодом ══════ -->
       <div class="top-bar">
         <div>
           <h1 class="page-title">{{ sectionTitle }}</h1>
           <p class="page-sub">{{ periodLabel }}</p>
         </div>
         <div class="period-tabs">
           <button v-for="p in periods" :key="p.key"
             class="period-tab" :class="{active: period===p.key}"
             @click="period=p.key">
             {{ p.label }}
           </button>
         </div>
       </div>
 
       <!-- ══════════════════════════════════════
            РАЗДЕЛ: ОБЗОР
       ══════════════════════════════════════ -->
       <template v-if="activeSection==='overview'">
 
         <!-- KPI-карточки -->
         <div class="kpi-grid">
           <div class="kpi-card" v-for="k in kpiCards" :key="k.label">
             <div class="kpi-icon" :style="{'background': k.iconBg}" v-html="k.icon"></div>
             <div class="kpi-body">
               <p class="kpi-label">{{ k.label }}</p>
               <p class="kpi-value">{{ k.value }}</p>
               <p class="kpi-delta" :class="k.delta >= 0 ? 'pos' : 'neg'">
                 {{ k.delta >= 0 ? '↑' : '↓' }} {{ Math.abs(k.delta) }}% к прошлому периоду
               </p>
             </div>
           </div>
         </div>
 
         <!-- Два графика в ряд -->
         <div class="charts-row">
           <!-- График выручки -->
           <div class="chart-card wide">
             <div class="chart-header">
               <span class="chart-title">Выручка по дням</span>
               <div class="chart-legend">
                 <span class="legend-dot" style="background:#7C6AF5"></span> Выручка
                 <span class="legend-dot" style="background:#3ec99a; margin-left:12px"></span> Продажи
               </div>
             </div>
             <div class="chart-area">
               <svg :viewBox="`0 0 ${revenueChart.w} ${revenueChart.h}`" class="chart-svg" preserveAspectRatio="none">
                 <!-- Сетка -->
                 <line v-for="(y, i) in revenueChart.yLines" :key="'yl'+i"
                   :x1="revenueChart.padL" :y1="y" :x2="revenueChart.w - revenueChart.padR" :y2="y"
                   stroke="#2a2a35" stroke-width="1"/>
                 <!-- Подписи оси Y -->
                 <text v-for="(lab, i) in revenueChart.yLabels" :key="'yt'+i"
                   :x="revenueChart.padL - 6" :y="revenueChart.yLines[i] + 4"
                   fill="#5a5a70" font-size="10" text-anchor="end">{{ lab }}</text>
                 <!-- Градиент-заливка -->
                 <defs>
                   <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stop-color="#7C6AF5" stop-opacity="0.3"/>
                     <stop offset="100%" stop-color="#7C6AF5" stop-opacity="0"/>
                   </linearGradient>
                 </defs>
                 <polygon :points="revenueChart.fillPoints" fill="url(#revGrad)"/>
                 <!-- Линия выручки -->
                 <polyline :points="revenueChart.points" fill="none" stroke="#7C6AF5" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
                 <!-- Точки -->
                 <circle v-for="(pt, i) in revenueChart.dots" :key="'rd'+i"
                   :cx="pt.x" :cy="pt.y" r="3" fill="#7C6AF5" stroke="#0f0f13" stroke-width="1.5"/>
                 <!-- Подписи оси X -->
                 <text v-for="(lab, i) in revenueChart.xLabels" :key="'xl'+i"
                   :x="revenueChart.xLabelPos[i]" :y="revenueChart.h - 4"
                   fill="#5a5a70" font-size="10" text-anchor="middle">{{ lab }}</text>
               </svg>
             </div>
           </div>
 
           <!-- Дни недели -->
           <div class="chart-card">
             <div class="chart-header"><span class="chart-title">По дням недели</span></div>
             <div class="weekday-bars">
               <div v-for="(d, i) in weekdayData" :key="i" class="wday-item">
                 <div class="wday-bar-wrap">
                   <div class="wday-bar" :style="{height: d.pct + '%', background: d.color}"></div>
                 </div>
                 <span class="wday-label">{{ d.name }}</span>
                 <span class="wday-val">{{ d.val.toLocaleString('ru-RU') }}</span>
               </div>
             </div>
           </div>
         </div>
 
         <!-- Почасовая активность -->
         <div class="chart-card" style="margin-bottom:0">
           <div class="chart-header"><span class="chart-title">Активность по часам</span></div>
           <div class="hour-grid">
             <div v-for="h in hourData" :key="h.hour" class="hour-cell"
               :style="{background: `rgba(124,106,245,${h.intensity})`}"
               :title="`${h.hour}:00 — ${h.count} продаж`">
             </div>
           </div>
           <div class="hour-labels">
             <span v-for="h in [0,3,6,9,12,15,18,21]" :key="h" class="hlabel">{{ h }}:00</span>
           </div>
         </div>
 
       </template>
 
       <!-- ══════════════════════════════════════
            РАЗДЕЛ: ТОВАРЫ
       ══════════════════════════════════════ -->
       <template v-else-if="activeSection==='products'">
         <div class="two-col">
 
           <!-- Топ товаров -->
           <div class="chart-card">
             <div class="chart-header"><span class="chart-title">Топ-10 товаров по выручке</span></div>
             <div class="top-list">
               <div v-for="(item, i) in topProducts" :key="item.name" class="top-item">
                 <span class="top-rank" :class="'rank-'+Math.min(i+1,4)">{{ i+1 }}</span>
                 <div class="top-info">
                   <span class="top-name">{{ item.name }}</span>
                   <div class="top-bar-wrap">
                     <div class="top-bar" :style="{width: item.pct+'%', background: topBarColor(i)}"></div>
                   </div>
                 </div>
                 <div class="top-stats">
                   <span class="top-rev">{{ item.revenue.toLocaleString('ru-RU') }} ₽</span>
                   <span class="top-qty">{{ item.qty }} шт</span>
                 </div>
               </div>
             </div>
           </div>
 
           <!-- Категории -->
           <div class="chart-card">
             <div class="chart-header"><span class="chart-title">Выручка по категориям</span></div>
             <div class="donut-wrap">
               <svg viewBox="0 0 200 200" class="donut-svg">
                 <circle v-for="(seg, i) in donutSegments" :key="i"
                   cx="100" cy="100" r="70" fill="none"
                   :stroke="seg.color" stroke-width="28"
                   :stroke-dasharray="`${seg.len} ${donutCirc}`"
                   :stroke-dashoffset="seg.offset"
                   stroke-linecap="butt"/>
                 <text x="100" y="96" text-anchor="middle" fill="#e2e2e8" font-size="18" font-weight="700">{{ catTotalFmt }}</text>
                 <text x="100" y="112" text-anchor="middle" fill="#5a5a70" font-size="10">общая выручка</text>
               </svg>
               <div class="donut-legend">
                 <div v-for="seg in donutSegments" :key="seg.label" class="donut-leg-item">
                   <span class="donut-dot" :style="{background: seg.color}"></span>
                   <span class="donut-leg-name">{{ seg.label }}</span>
                   <span class="donut-leg-val">{{ seg.pct }}%</span>
                 </div>
               </div>
             </div>
           </div>
         </div>
 
         <!-- Таблица: все товары -->
         <div class="chart-card" style="margin-bottom:0">
           <div class="chart-header">
             <span class="chart-title">Все товары за период</span>
             <input v-model="productSearch" class="table-search" placeholder="Поиск..."/>
           </div>
           <div class="table-wrap">
             <table class="data-table">
               <thead>
                 <tr>
                   <th @click="sortBy('name')" class="sortable">Товар <span class="sort-ico">{{ sortIcon('name') }}</span></th>
                   <th @click="sortBy('qty')" class="sortable">Продано <span class="sort-ico">{{ sortIcon('qty') }}</span></th>
                   <th @click="sortBy('revenue')" class="sortable">Выручка <span class="sort-ico">{{ sortIcon('revenue') }}</span></th>
                   <th @click="sortBy('avg')" class="sortable">Ср. цена <span class="sort-ico">{{ sortIcon('avg') }}</span></th>
                   <th>Доля</th>
                 </tr>
               </thead>
               <tbody>
                 <tr v-for="item in sortedProductTable" :key="item.name">
                   <td class="td-name">{{ item.name }}</td>
                   <td>{{ item.qty }}</td>
                   <td class="td-rev">{{ item.revenue.toLocaleString('ru-RU') }} ₽</td>
                   <td>{{ item.avg.toLocaleString('ru-RU') }} ₽</td>
                   <td>
                     <div class="share-bar-wrap">
                       <div class="share-bar" :style="{width: item.pct+'%'}"></div>
                       <span>{{ item.pct }}%</span>
                     </div>
                   </td>
                 </tr>
               </tbody>
             </table>
           </div>
         </div>
       </template>
 
       <!-- ══════════════════════════════════════
            РАЗДЕЛ: ПРОДАЖИ
       ══════════════════════════════════════ -->
       <template v-else-if="activeSection==='sales'">
 
         <div class="kpi-grid small">
           <div class="kpi-card" v-for="k in salesKpi" :key="k.label">
             <div class="kpi-icon" :style="{background: k.iconBg}" v-html="k.icon"></div>
             <div class="kpi-body">
               <p class="kpi-label">{{ k.label }}</p>
               <p class="kpi-value">{{ k.value }}</p>
             </div>
           </div>
         </div>
 
         <!-- Таблица продаж -->
         <div class="chart-card" style="margin-bottom:0">
           <div class="chart-header">
             <span class="chart-title">История продаж</span>
             <input v-model="salesSearch" class="table-search" placeholder="Поиск по клиенту, флористу..."/>
           </div>
           <div class="table-wrap">
             <table class="data-table">
               <thead>
                 <tr>
                   <th>№</th>
                   <th>Дата</th>
                   <th>Флорист</th>
                   <th>Клиент</th>
                   <th>Состав</th>
                   <th>Сумма</th>
                   <th>Скидка</th>
                 </tr>
               </thead>
               <tbody>
                 <tr v-for="s in filteredSales" :key="s.id" @click="expandedSale=expandedSale===s.id?null:s.id" style="cursor:pointer">
                   <td class="td-num">#{{ s.id }}</td>
                   <td class="td-date">{{ s.date }}</td>
                   <td>{{ s.florist }}</td>
                   <td>{{ s.clientName || '—' }}</td>
                   <td class="td-comp">
                     <span v-for="(f,i) in (s.flowers||[]).slice(0,2)" :key="i" class="comp-chip">{{ f.name }}</span>
                     <span v-if="(s.flowers||[]).length > 2" class="comp-chip muted">+{{ s.flowers.length-2 }}</span>
                   </td>
                   <td class="td-sum-green">{{ (s.discountedPrice||0).toLocaleString('ru-RU') }} ₽</td>
                   <td>
                     <span v-if="s.discount" class="disc-badge">−{{ s.discount }}₽</span>
                     <span v-else class="no-disc">—</span>
                   </td>
                 </tr>
               </tbody>
             </table>
           </div>
         </div>
       </template>
 
       <!-- ══════════════════════════════════════
            РАЗДЕЛ: КЛИЕНТЫ
       ══════════════════════════════════════ -->
       <template v-else-if="activeSection==='clients'">
         <div class="two-col">
           <div class="chart-card">
             <div class="chart-header"><span class="chart-title">Топ клиентов</span></div>
             <div class="top-list">
               <div v-for="(c, i) in topClients" :key="c.name" class="top-item">
                 <span class="top-rank" :class="'rank-'+Math.min(i+1,4)">{{ i+1 }}</span>
                 <div class="top-info">
                   <span class="top-name">{{ c.name }}</span>
                   <span class="top-sub">{{ c.visits }} визитов · бонусы: {{ c.bonuses }} ₽</span>
                 </div>
                 <span class="top-rev">{{ c.total.toLocaleString('ru-RU') }} ₽</span>
               </div>
             </div>
           </div>
 
           <div class="chart-card">
             <div class="chart-header"><span class="chart-title">Повторные покупки</span></div>
             <div class="retention-block">
               <div class="retention-big">
                 <span class="ret-num">{{ retentionRate }}%</span>
                 <span class="ret-label">клиентов вернулись</span>
               </div>
               <div class="retention-bars">
                 <div v-for="r in retentionBars" :key="r.label" class="ret-bar-row">
                   <span class="ret-bar-label">{{ r.label }}</span>
                   <div class="ret-bar-track">
                     <div class="ret-bar-fill" :style="{width: r.pct+'%', background: r.color}"></div>
                   </div>
                   <span class="ret-bar-val">{{ r.val }}</span>
                 </div>
               </div>
             </div>
           </div>
         </div>
 
         <div class="chart-card" style="margin-bottom:0">
           <div class="chart-header"><span class="chart-title">Бонусная программа</span></div>
           <div class="bonus-stats">
             <div class="bonus-stat-item">
               <p class="bs-label">Начислено за период</p>
               <p class="bs-val green">+{{ bonusIssued.toLocaleString('ru-RU') }} ₽</p>
             </div>
             <div class="bonus-stat-item">
               <p class="bs-label">Списано за период</p>
               <p class="bs-val red">−{{ bonusSpent.toLocaleString('ru-RU') }} ₽</p>
             </div>
             <div class="bonus-stat-item">
               <p class="bs-label">Средний баланс</p>
               <p class="bs-val">{{ avgBonus.toLocaleString('ru-RU') }} ₽</p>
             </div>
             <div class="bonus-stat-item">
               <p class="bs-label">Участников программы</p>
               <p class="bs-val">{{ bonusMembers }}</p>
             </div>
           </div>
         </div>
       </template>
 
     </main>
 
     <main v-else class="main loading-main">
       <div class="big-spinner"></div>
       <p>Загружаем данные...</p>
     </main>
 
   </div>
 </template>
 
 <script>
 import axios from 'axios'
 
 // ─── Генератор мок-данных ──────────────────────────────────────
 function generateMockSales() {
   const florists = ['Анна Белова', 'Мария Соколова', 'Ольга Иванова']
   const clients  = ['Екатерина Смирнова', 'Наталья Попова', 'Иван Козлов', 'Светлана Новикова', 'Алексей Морозов', null, null, null]
   const products = [
     { id:1, name:'Роза красная',    price:180, category:'Срезанные' },
     { id:2, name:'Роза белая',      price:170, category:'Срезанные' },
     { id:3, name:'Пион',            price:320, category:'Срезанные' },
     { id:4, name:'Тюльпан',         price:90,  category:'Срезанные' },
     { id:5, name:'Хризантема',      price:140, category:'Срезанные' },
     { id:6, name:'Лилия',           price:260, category:'Срезанные' },
     { id:7, name:'Гербера',         price:120, category:'Срезанные' },
     { id:8, name:'Лаванда сухая',   price:350, category:'Сухоцветы' },
     { id:9, name:'Эвкалипт',        price:210, category:'Сухоцветы' },
     { id:10,name:'Ваза стеклянная', price:890, category:'Вазы' },
     { id:11,name:'Ваза керамика',   price:1200,category:'Вазы' },
     { id:12,name:'Упаковка крафт',  price:150, category:'Упаковка' },
     { id:13,name:'Коробка чёрная',  price:280, category:'Упаковка' },
     { id:14,name:'Мягкая игрушка',  price:650, category:'Игрушки' },
   ]
   // Веса продаж (розы продаются чаще)
   const weights = [30,20,12,25,15,10,18,8,7,4,3,20,15,6]
 
   const sales = []
   const now = new Date()
   let id = 1000
 
   for (let daysAgo = 89; daysAgo >= 0; daysAgo--) {
     const date = new Date(now)
     date.setDate(date.getDate() - daysAgo)
     const dow = date.getDay() // 0=вс
     // Выходные и пятница продают больше
     const salesCount = dow === 0 || dow === 6 ? rnd(6,14) : dow === 5 ? rnd(4,10) : rnd(2,7)
 
     for (let s = 0; s < salesCount; s++) {
       const hour = rnd(9, 20)
       const d2 = new Date(date)
       d2.setHours(hour, rnd(0,59), rnd(0,59))
 
       // Состав букета
       const itemCount = rnd(1, 5)
       const flowers = []
       for (let i = 0; i < itemCount; i++) {
         const prod = weightedPick(products, weights)
         const existing = flowers.find(f => f.id === prod.id)
         if (existing) { existing.quantity += rnd(1,3) }
         else flowers.push({ flowerID: prod.id, name: prod.name, price: prod.price, quantity: rnd(1,5), category: prod.category })
       }
 
       const basePrice = flowers.reduce((s, f) => s + f.price * f.quantity, 0)
       const hasDiscount = Math.random() < 0.15
       const discount = hasDiscount ? Math.round(basePrice * 0.1 / 10) * 10 : 0
       const hasDelivery = Math.random() < 0.2
       const deliveryPrice = hasDelivery ? 300 : 0
       const fullPrice = basePrice + deliveryPrice
       const discountedPrice = fullPrice - discount
 
       const clientName = clients[rnd(0, clients.length - 1)]
 
       sales.push({
         id: id++,
         date: d2.toLocaleString('ru-RU', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' }),
         _rawDate: d2,
         florist: florists[rnd(0, 2)],
         clientName,
         flowers,
         price: basePrice,
         discountedPrice,
         discount: discount || null,
         deliveryPrice: deliveryPrice || null,
       })
     }
   }
   return sales.sort((a, b) => b._rawDate - a._rawDate)
 }
 
 function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
 function weightedPick(arr, weights) {
   const total = weights.reduce((a, b) => a + b, 0)
   let r = Math.random() * total
   for (let i = 0; i < arr.length; i++) { r -= weights[i]; if (r <= 0) return arr[i] }
   return arr[0]
 }
 // ─────────────────────────────────────────────────────────────
 
 export default {
   data() {
     return {
       loading: true,
       allSales: [],
       period: '30d',
       activeSection: 'overview',
       productSearch: '',
       salesSearch: '',
       expandedSale: null,
       sortField: 'revenue',
       sortDir: 'desc',
 
       sections: [
         { id:'overview',  label:'Обзор',    icon:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>' },
         { id:'products',  label:'Товары',   icon:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14h-3v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z" stroke-linecap="round"/><path d="M9 14h6v6H9z" stroke-linecap="round"/></svg>' },
         { id:'sales',     label:'Продажи',  icon:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4" stroke-linecap="round"/></svg>' },
         { id:'clients',   label:'Клиенты',  icon:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8z" stroke-linecap="round"/></svg>' },
       ],
 
       periods: [
         { key:'7d',   label:'7 дней' },
         { key:'30d',  label:'30 дней' },
         { key:'90d',  label:'90 дней' },
       ],
     }
   },
 
   mounted() {
     // Пробуем загрузить реальные данные, fallback на мок
     axios.get('http://localhost:3000/getAll')
       .then(r => {
         const real = r.data.sales || []
         this.allSales = real.length >= 5 ? real.map(s => ({ ...s, _rawDate: new Date(s.date) })) : generateMockSales()
       })
       .catch(() => { this.allSales = generateMockSales() })
       .finally(() => { this.loading = false })
   },
 
   computed: {
     // ── Фильтрация по периоду ──────────────────────────────
     periodDays() { return { '7d': 7, '30d': 30, '90d': 90 }[this.period] },
 
     periodLabel() {
       const d = new Date(); d.setDate(d.getDate() - this.periodDays)
       return `${d.toLocaleDateString('ru-RU', {day:'numeric', month:'long'})} — сегодня`
     },
 
     sectionTitle() {
       return { overview:'Обзор', products:'Аналитика товаров', sales:'Все продажи', clients:'Клиенты' }[this.activeSection]
     },
 
     filteredSales() {
       const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - this.periodDays)
       let s = this.allSales.filter(s => {
         const d = s._rawDate instanceof Date ? s._rawDate : new Date(s._rawDate)
         return d >= cutoff
       })
       if (this.salesSearch) {
         const q = this.salesSearch.toLowerCase()
         s = s.filter(x => (x.clientName||'').toLowerCase().includes(q) || (x.florist||'').toLowerCase().includes(q))
       }
       return s
     },
 
     prevSales() {
       const cutoff  = new Date(); cutoff.setDate(cutoff.getDate() - this.periodDays)
       const cutoff2 = new Date(); cutoff2.setDate(cutoff2.getDate() - this.periodDays * 2)
       return this.allSales.filter(s => {
         const d = s._rawDate instanceof Date ? s._rawDate : new Date(s._rawDate)
         return d >= cutoff2 && d < cutoff
       })
     },
 
     totalRevenue()  { return this.filteredSales.reduce((s, x) => s + (x.discountedPrice||0), 0) },
     prevRevenue()   { return this.prevSales.reduce((s, x) => s + (x.discountedPrice||0), 0) },
     avgCheck()      { return this.filteredSales.length ? Math.round(this.totalRevenue / this.filteredSales.length) : 0 },
     prevAvgCheck()  { return this.prevSales.length ? Math.round(this.prevRevenue / this.prevSales.length) : 0 },
     discountSales() { return this.filteredSales.filter(x => x.discount).length },
     totalItems()    { return this.filteredSales.reduce((s, x) => s + (x.flowers||[]).reduce((a,f) => a+f.quantity, 0), 0) },
 
     delta() {
       const rev = this.prevRevenue ? Math.round((this.totalRevenue - this.prevRevenue) / this.prevRevenue * 100) : 0
       const cnt = this.prevSales.length ? Math.round((this.filteredSales.length - this.prevSales.length) / this.prevSales.length * 100) : 0
       const avg = this.prevAvgCheck ? Math.round((this.avgCheck - this.prevAvgCheck) / this.prevAvgCheck * 100) : 0
       return { rev, cnt, avg }
     },
 
     kpiCards() {
       return [
         { label:'Выручка',     value: this.totalRevenue.toLocaleString('ru-RU') + ' ₽', delta: this.delta.rev, iconBg:'rgba(124,106,245,.15)', icon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9b8af8" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke-linecap="round"/></svg>' },
         { label:'Продаж',      value: this.filteredSales.length.toString(),             delta: this.delta.cnt, iconBg:'rgba(62,201,154,.15)',  icon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3ec99a" stroke-width="2"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M9 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z" stroke-linecap="round"/></svg>' },
         { label:'Средний чек', value: this.avgCheck.toLocaleString('ru-RU') + ' ₽',    delta: this.delta.avg, iconBg:'rgba(239,176,66,.15)',  icon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#efb042" stroke-width="2"><path d="M9 17v-5m3 5v-3m3 3v-7M3 21h18" stroke-linecap="round"/></svg>' },
         { label:'Позиций продано', value: this.totalItems.toString(),                   delta: 0,              iconBg:'rgba(90,168,240,.15)',  icon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5aa8f0" stroke-width="2"><path d="M12 2a5 5 0 015 5c0 2.5-1.5 4.5-3.5 5.5V14h-3v-1.5C8.5 11.5 7 9.5 7 7a5 5 0 015-5z" stroke-linecap="round"/><path d="M9 14h6v6H9z" stroke-linecap="round"/></svg>' },
       ]
     },
 
     // ── График выручки ─────────────────────────────────────
     revenueChart() {
       const w = 600, h = 160, padL = 46, padR = 12, padT = 14, padB = 22
       const sales = this.filteredSales
       const days  = this.periodDays
 
       // Группируем по дням
       const map = {}
       sales.forEach(s => {
         const d = (s._rawDate instanceof Date ? s._rawDate : new Date(s._rawDate))
         const key = d.toISOString().slice(0,10)
         map[key] = (map[key] || 0) + (s.discountedPrice || 0)
       })
       const keys = []
       for (let i = days - 1; i >= 0; i--) {
         const d = new Date(); d.setDate(d.getDate() - i)
         keys.push(d.toISOString().slice(0,10))
       }
       const vals = keys.map(k => map[k] || 0)
       const maxV = Math.max(...vals, 1)
 
       const step = (w - padL - padR) / Math.max(vals.length - 1, 1)
       const dots = vals.map((v, i) => ({
         x: padL + i * step,
         y: padT + (h - padT - padB) * (1 - v / maxV)
       }))
 
       const points    = dots.map(d => `${d.x},${d.y}`).join(' ')
       const fillPoints = [
         `${padL},${h - padB}`,
         ...dots.map(d => `${d.x},${d.y}`),
         `${padL + (vals.length-1)*step},${h - padB}`
       ].join(' ')
 
       // Метки X (показываем ~6 равномерно)
       const xStep  = Math.ceil(keys.length / 6)
       const xLabels = []; const xLabelPos = []
       keys.forEach((k, i) => {
         if (i % xStep === 0 || i === keys.length - 1) {
           const d = new Date(k + 'T00:00:00')
           xLabels.push(`${d.getDate()}.${String(d.getMonth()+1).padStart(2,'0')}`)
           xLabelPos.push(padL + i * step)
         }
       })
 
       // Метки Y
       const yCount  = 4
       const yLines  = []; const yLabels = []
       for (let i = 0; i < yCount; i++) {
         const y = padT + (h - padT - padB) * i / (yCount - 1)
         const v = Math.round(maxV * (1 - i / (yCount - 1)))
         yLines.push(y)
         yLabels.push(v >= 1000 ? Math.round(v/1000)+'к' : v)
       }
 
       return { w, h, padL, padR, dots, points, fillPoints, xLabels, xLabelPos, yLines, yLabels }
     },
 
     weekdayData() {
       const names  = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
       const colors = ['#7C6AF5','#7C6AF5','#7C6AF5','#7C6AF5','#9b8af8','#3ec99a','#3ec99a']
       const totals = [0,0,0,0,0,0,0]
       this.filteredSales.forEach(s => {
         const d = s._rawDate instanceof Date ? s._rawDate : new Date(s._rawDate)
         const dow = (d.getDay() + 6) % 7  // 0=пн
         totals[dow] += s.discountedPrice || 0
       })
       const maxV = Math.max(...totals, 1)
       return totals.map((v, i) => ({ name: names[i], val: v, pct: Math.round(v / maxV * 100), color: colors[i] }))
     },
 
     hourData() {
       const counts = new Array(24).fill(0)
       this.filteredSales.forEach(s => {
         const d = s._rawDate instanceof Date ? s._rawDate : new Date(s._rawDate)
         counts[d.getHours()]++
       })
       const maxC = Math.max(...counts, 1)
       return counts.map((c, h) => ({ hour: h, count: c, intensity: c / maxC * 0.75 + (c > 0 ? 0.05 : 0) }))
     },
 
     // ── Топ товаров ────────────────────────────────────────
     productMap() {
       const map = {}
       this.filteredSales.forEach(s => {
         ;(s.flowers || []).forEach(f => {
           if (!map[f.name]) map[f.name] = { name: f.name, qty: 0, revenue: 0, category: f.category || 'Прочее' }
           map[f.name].qty     += f.quantity
           map[f.name].revenue += f.price * f.quantity
         })
       })
       return Object.values(map)
     },
 
     topProducts() {
       const sorted = [...this.productMap].sort((a,b) => b.revenue - a.revenue).slice(0,10)
       const maxRev = sorted[0]?.revenue || 1
       return sorted.map(p => ({ ...p, pct: Math.round(p.revenue / maxRev * 100), avg: Math.round(p.revenue / p.qty) }))
     },
 
     // Таблица товаров
     sortedProductTable() {
       let list = [...this.productMap]
       const totalRev = list.reduce((s, p) => s + p.revenue, 0) || 1
       list = list.map(p => ({ ...p, avg: Math.round(p.revenue / p.qty), pct: Math.round(p.revenue / totalRev * 100) }))
       if (this.productSearch) {
         const q = this.productSearch.toLowerCase()
         list = list.filter(p => p.name.toLowerCase().includes(q))
       }
       list.sort((a,b) => this.sortDir === 'asc' ? a[this.sortField] > b[this.sortField] ? 1 : -1 : a[this.sortField] < b[this.sortField] ? 1 : -1)
       return list
     },
 
     // Donut по категориям
     donutSegments() {
       const catMap = {}
       this.filteredSales.forEach(s => {
         ;(s.flowers || []).forEach(f => {
           const cat = f.category || 'Прочее'
           catMap[cat] = (catMap[cat] || 0) + f.price * f.quantity
         })
       })
       const total = Object.values(catMap).reduce((a,b) => a+b, 0) || 1
       const colors = ['#7C6AF5','#3ec99a','#efb042','#5aa8f0','#f0727a','#8a8a9a']
       const entries = Object.entries(catMap).sort((a,b) => b[1]-a[1])
       const circ = 2 * Math.PI * 70
       let offset = 0
       return entries.map(([label, val], i) => {
         const pct = Math.round(val / total * 100)
         const len = circ * val / total
         const seg = { label, pct, len, color: colors[i % colors.length], offset: -offset + circ / 4 }
         offset += len
         return seg
       })
     },
 
     donutCirc()    { return 2 * Math.PI * 70 },
     catTotalFmt()  { return (this.totalRevenue / 1000).toFixed(0) + 'к' },
 
     // ── Продажи KPI ────────────────────────────────────────
     salesKpi() {
       const withBonus   = this.filteredSales.filter(s => s.clientName).length
       const withDisc    = this.filteredSales.filter(s => s.discount).length
       const withDeliv   = this.filteredSales.filter(s => s.deliveryPrice).length
       const floristMap  = {}
       this.filteredSales.forEach(s => { floristMap[s.florist] = (floristMap[s.florist]||0) + (s.discountedPrice||0) })
       const topFlorist  = Object.entries(floristMap).sort((a,b) => b[1]-a[1])[0]
       return [
         { label:'С клиентами', value: `${withBonus} (${Math.round(withBonus/Math.max(this.filteredSales.length,1)*100)}%)`, iconBg:'rgba(124,106,245,.15)', icon:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9b8af8" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8z" stroke-linecap="round"/></svg>' },
         { label:'Со скидкой',  value: `${withDisc} (${Math.round(withDisc/Math.max(this.filteredSales.length,1)*100)}%)`,  iconBg:'rgba(240,114,122,.15)', icon:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f0727a" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7" stroke-linecap="round"/></svg>' },
         { label:'С доставкой', value: `${withDeliv} (${Math.round(withDeliv/Math.max(this.filteredSales.length,1)*100)}%)`, iconBg:'rgba(90,168,240,.15)',  icon:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5aa8f0" stroke-width="2"><path d="M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h11a2 2 0 012 2v3M9 17h6m6 0a2 2 0 11-4 0 2 2 0 014 0zM11 17a2 2 0 11-4 0 2 2 0 014 0z" stroke-linecap="round"/></svg>' },
         { label:'Лучший флорист', value: topFlorist ? topFlorist[0].split(' ')[0] : '—', iconBg:'rgba(62,201,154,.15)', icon:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3ec99a" stroke-width="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>' },
       ]
     },
 
     // ── Клиенты ────────────────────────────────────────────
     topClients() {
       const map = {}
       this.filteredSales.forEach(s => {
         if (!s.clientName) return
         if (!map[s.clientName]) map[s.clientName] = { name: s.clientName, total: 0, visits: 0, bonuses: 0 }
         map[s.clientName].total  += s.discountedPrice || 0
         map[s.clientName].visits++
         map[s.clientName].bonuses += Math.round((s.discountedPrice || 0) / 10)
       })
       return Object.values(map).sort((a,b) => b.total - a.total).slice(0,8)
     },
 
     retentionRate() {
       const clients = {}
       this.filteredSales.forEach(s => { if (s.clientName) clients[s.clientName] = (clients[s.clientName]||0) + 1 })
       const total   = Object.keys(clients).length || 1
       const repeat  = Object.values(clients).filter(v => v > 1).length
       return Math.round(repeat / total * 100)
     },
 
     retentionBars() {
       const clients = {}
       this.filteredSales.forEach(s => { if (s.clientName) clients[s.clientName] = (clients[s.clientName]||0) + 1 })
       const vals = Object.values(clients)
       const once   = vals.filter(v => v === 1).length
       const twice  = vals.filter(v => v === 2).length
       const more   = vals.filter(v => v >= 3).length
       const max    = Math.max(once, twice, more, 1)
       return [
         { label:'1 визит',   val: once,  pct: Math.round(once/max*100),  color:'#5a5a70' },
         { label:'2 визита',  val: twice, pct: Math.round(twice/max*100), color:'#7C6AF5' },
         { label:'3+ визита', val: more,  pct: Math.round(more/max*100),  color:'#3ec99a' },
       ]
     },
 
     bonusIssued() { return this.filteredSales.reduce((s, x) => s + Math.round((x.discountedPrice||0)/10), 0) },
     bonusSpent()  { return this.filteredSales.reduce((s, x) => s + (x.discount||0), 0) },
     avgBonus()    { return this.topClients.length ? Math.round(this.topClients.reduce((s,c) => s+c.bonuses, 0) / this.topClients.length) : 0 },
     bonusMembers(){ return new Set(this.filteredSales.filter(s => s.clientName).map(s => s.clientName)).size },
   },
 
   methods: {
     topBarColor(i) {
       const c = ['#7C6AF5','#9b8af8','#3ec99a','#5aa8f0','#efb042']
       return c[i % c.length]
     },
     sortBy(field) {
       if (this.sortField === field) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'
       else { this.sortField = field; this.sortDir = 'desc' }
     },
     sortIcon(field) {
       if (this.sortField !== field) return '↕'
       return this.sortDir === 'asc' ? '↑' : '↓'
     },
   },
 }
 </script>
 
 <style scoped>
 .reports-wrap { min-height: 100vh; background: #0f0f13; display: grid; grid-template-columns: 190px 1fr; }
 
 /* Sidebar */
 .sidebar { background: #18181f; border-right: 1px solid #2a2a35; padding: 22px 14px; display: flex; flex-direction: column; gap: 16px; position: sticky; top: 0; height: 100vh; overflow-y: auto; }
 .sidebar-brand { display: flex; align-items: center; gap: 9px; padding: 2px 6px; flex-shrink: 0; }
 .brand-name { font-size: 14px; font-weight: 700; color: #e2e2e8; }
 .back-link { display: flex; align-items: center; gap: 7px; padding: 9px 10px; background: rgba(255,255,255,.04); border-radius: 8px; text-decoration: none; color: #8888a0; font-size: 12px; font-weight: 500; transition: color .2s, background .2s; flex-shrink: 0; }
 .back-link:hover { color: #d0d0de; background: rgba(255,255,255,.07); }
 
 .side-nav { display: flex; flex-direction: column; gap: 3px; }
 .side-nav-btn { display: flex; align-items: center; gap: 9px; padding: 10px 10px; border: none; background: none; color: #6b6b80; font-size: 13px; font-weight: 500; cursor: pointer; font-family: inherit; border-radius: 9px; text-align: left; transition: all .2s; width: 100%; }
 .side-nav-btn:hover { background: rgba(255,255,255,.04); color: #c0c0d4; }
 .side-nav-btn.active { background: rgba(124,106,245,.12); color: #d0ccff; }
 .snb-icon { display: flex; align-items: center; flex-shrink: 0; }
 
 /* Main */
 .main { padding: 24px 28px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; }
 .loading-main { align-items: center; justify-content: center; gap: 16px; color: #5a5a70; font-size: 14px; }
 .big-spinner { width: 36px; height: 36px; border: 3px solid #2a2a35; border-top-color: #7C6AF5; border-radius: 50%; animation: rot .8s linear infinite; }
 
 /* Top bar */
 .top-bar { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
 .page-title { font-size: 22px; font-weight: 700; color: #f0f0f5; margin: 0 0 3px; }
 .page-sub { font-size: 12px; color: #5a5a70; margin: 0; }
 
 .period-tabs { display: flex; background: #18181f; border: 1px solid #2a2a35; border-radius: 9px; padding: 3px; gap: 3px; flex-shrink: 0; }
 .period-tab { padding: 6px 14px; border-radius: 6px; border: none; background: none; color: #6b6b80; font-size: 12px; font-weight: 600; cursor: pointer; font-family: inherit; transition: all .2s; }
 .period-tab.active { background: #0f0f13; color: #d0d0de; box-shadow: 0 1px 3px rgba(0,0,0,.3); }
 
 /* KPI */
 .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
 .kpi-grid.small .kpi-value { font-size: 17px; }
 .kpi-card { background: #18181f; border: 1px solid #2a2a35; border-radius: 14px; padding: 14px 16px; display: flex; align-items: flex-start; gap: 12px; }
 .kpi-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
 .kpi-body { flex: 1; min-width: 0; }
 .kpi-label { font-size: 11px; font-weight: 600; color: #5a5a70; text-transform: uppercase; letter-spacing: .05em; margin: 0 0 4px; }
 .kpi-value { font-size: 20px; font-weight: 700; color: #f0f0f5; margin: 0 0 4px; }
 .kpi-delta { font-size: 11px; margin: 0; }
 .kpi-delta.pos { color: #3ec99a; }
 .kpi-delta.neg { color: #f0727a; }
 
 /* Chart card */
 .chart-card { background: #18181f; border: 1px solid #2a2a35; border-radius: 14px; padding: 16px 18px; }
 .chart-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
 .chart-title { font-size: 13px; font-weight: 700; color: #d0d0de; }
 .chart-legend { display: flex; align-items: center; font-size: 11px; color: #6b6b80; }
 .legend-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; }
 
 .charts-row { display: grid; grid-template-columns: 1fr 260px; gap: 14px; }
 .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
 
 /* Линейный график */
 .chart-area { overflow: hidden; border-radius: 6px; }
 .chart-svg { width: 100%; height: 160px; display: block; }
 
 /* Дни недели */
 .weekday-bars { display: flex; align-items: flex-end; justify-content: space-between; gap: 6px; height: 120px; padding-top: 8px; }
 .wday-item { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1; }
 .wday-bar-wrap { flex: 1; width: 100%; display: flex; align-items: flex-end; }
 .wday-bar { width: 100%; border-radius: 4px 4px 0 0; min-height: 4px; transition: height .3s; }
 .wday-label { font-size: 10px; color: #6b6b80; }
 .wday-val { font-size: 9px; color: #4a4a60; }
 
 /* Тепловая карта часов */
 .hour-grid { display: grid; grid-template-columns: repeat(24, 1fr); gap: 3px; }
 .hour-cell { height: 28px; border-radius: 3px; background: #2a2a35; transition: background .2s; cursor: default; }
 .hour-labels { display: flex; justify-content: space-between; margin-top: 6px; }
 .hlabel { font-size: 10px; color: #4a4a60; }
 
 /* Топ список */
 .top-list { display: flex; flex-direction: column; gap: 10px; }
 .top-item { display: flex; align-items: center; gap: 10px; }
 .top-rank { width: 22px; height: 22px; border-radius: 6px; background: #0f0f13; color: #5a5a70; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
 .rank-1 { background: rgba(239,176,66,.15); color: #efb042; }
 .rank-2 { background: rgba(200,200,200,.1); color: #c0c0d4; }
 .rank-3 { background: rgba(180,100,50,.1); color: #cd7f4a; }
 .top-info { flex: 1; min-width: 0; }
 .top-name { display: block; font-size: 12px; font-weight: 600; color: #d0d0de; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 4px; }
 .top-sub { font-size: 11px; color: #5a5a70; display: block; margin-top: 2px; }
 .top-bar-wrap { height: 4px; background: #2a2a35; border-radius: 2px; overflow: hidden; }
 .top-bar { height: 100%; border-radius: 2px; transition: width .4s; }
 .top-stats { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex-shrink: 0; }
 .top-rev { font-size: 12px; font-weight: 700; color: #9b8af8; }
 .top-qty { font-size: 10px; color: #5a5a70; }
 
 /* Donut */
 .donut-wrap { display: flex; align-items: center; gap: 20px; }
 .donut-svg { width: 160px; height: 160px; flex-shrink: 0; }
 .donut-legend { display: flex; flex-direction: column; gap: 8px; flex: 1; }
 .donut-leg-item { display: flex; align-items: center; gap: 7px; }
 .donut-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
 .donut-leg-name { font-size: 12px; color: #c0c0d4; flex: 1; }
 .donut-leg-val { font-size: 12px; font-weight: 700; color: #9b8af8; }
 
 /* Таблица */
 .table-search { background: #0f0f13; border: 1px solid #2a2a35; border-radius: 7px; color: #d0d0de; font-size: 12px; padding: 6px 10px; outline: none; font-family: inherit; transition: border-color .2s; width: 160px; }
 .table-search:focus { border-color: #7C6AF5; }
 .table-search::placeholder { color: #3a3a4a; }
 .table-wrap { overflow-x: auto; }
 .data-table { width: 100%; border-collapse: collapse; font-size: 12px; }
 .data-table th { padding: 8px 10px; text-align: left; font-size: 10px; font-weight: 700; color: #5a5a70; text-transform: uppercase; letter-spacing: .05em; border-bottom: 1px solid #2a2a35; white-space: nowrap; }
 .data-table th.sortable { cursor: pointer; user-select: none; }
 .data-table th.sortable:hover { color: #9b8af8; }
 .data-table td { padding: 8px 10px; border-bottom: 1px solid rgba(255,255,255,.04); color: #c0c0d4; vertical-align: middle; }
 .data-table tr:hover td { background: rgba(255,255,255,.02); }
 .sort-ico { font-size: 10px; color: #4a4a60; }
 .td-name { font-weight: 600; color: #d0d0de; max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
 .td-rev, .td-sum-green { font-weight: 700; color: #3ec99a; }
 .td-num { color: #5a5a70; }
 .td-date { color: #6b6b80; white-space: nowrap; }
 .td-comp { max-width: 160px; }
 .share-bar-wrap { display: flex; align-items: center; gap: 7px; }
 .share-bar { height: 4px; background: #7C6AF5; border-radius: 2px; max-width: 80px; }
 .comp-chip { display: inline-block; background: rgba(124,106,245,.1); color: #9b8af8; border-radius: 4px; font-size: 10px; padding: 2px 5px; margin-right: 3px; }
 .comp-chip.muted { background: rgba(255,255,255,.05); color: #5a5a70; }
 .disc-badge { background: rgba(240,114,122,.1); color: #f0727a; border-radius: 5px; font-size: 11px; font-weight: 600; padding: 2px 7px; }
 .no-disc { color: #3a3a50; }
 
 /* Клиенты */
 .retention-block { display: flex; flex-direction: column; gap: 16px; }
 .retention-big { display: flex; flex-direction: column; align-items: center; padding: 20px 0 10px; }
 .ret-num { font-size: 48px; font-weight: 700; color: #7C6AF5; line-height: 1; }
 .ret-label { font-size: 12px; color: #5a5a70; margin-top: 4px; }
 .retention-bars { display: flex; flex-direction: column; gap: 10px; }
 .ret-bar-row { display: flex; align-items: center; gap: 10px; }
 .ret-bar-label { font-size: 12px; color: #8888a0; width: 64px; flex-shrink: 0; }
 .ret-bar-track { flex: 1; height: 6px; background: #2a2a35; border-radius: 3px; overflow: hidden; }
 .ret-bar-fill { height: 100%; border-radius: 3px; transition: width .4s; }
 .ret-bar-val { font-size: 12px; font-weight: 600; color: #c0c0d4; width: 28px; text-align: right; flex-shrink: 0; }
 
 .bonus-stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
 .bonus-stat-item { background: #0f0f13; border: 1px solid #2a2a35; border-radius: 10px; padding: 14px; }
 .bs-label { font-size: 11px; color: #5a5a70; margin: 0 0 6px; }
 .bs-val { font-size: 20px; font-weight: 700; color: #e2e2e8; margin: 0; }
 .bs-val.green { color: #3ec99a; }
 .bs-val.red { color: #f0727a; }
 
 @keyframes rot { to { transform: rotate(360deg); } }
 
 @media (max-width: 1100px) {
   .kpi-grid { grid-template-columns: repeat(2, 1fr); }
   .charts-row { grid-template-columns: 1fr; }
   .two-col { grid-template-columns: 1fr; }
 }
 @media (max-width: 860px) {
   .reports-wrap { grid-template-columns: 1fr; }
   .sidebar { display: none; }
 }
 </style>