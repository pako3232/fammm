<template>
  <div class="oh-page">
    <div class="oh-inner">
      <h1>Заказы</h1>
      <div v-if="loading" class="loading">Загрузка...</div>
      <div v-else-if="orders.length === 0" class="empty">
        <p>Заказов пока нет</p>
        <router-link to="/catalog">Перейти в каталог →</router-link>
      </div>
      <div v-else class="list">
        <div v-for="o in orders" :key="o.id" class="order-row">
          <div class="or-left">
            <span class="or-num">Заказ № {{ o.id }}</span>
            <span class="or-date">{{ fmtDate(o.created_at) }}</span>
          </div>
          <div class="or-right">
            <span :class="['status', stClass(o.status)]">{{ stText(o.status) }}</span>
            <span class="or-total">{{ fmt(o.total_amount) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { ref, onMounted } from 'vue'
import axios from 'axios'
export default {
  name: 'OrderHistory',
  setup() {
    const orders = ref([])
    const loading = ref(false)
    const stText = (s) => ({ pending: 'Новый', confirmed: 'Подтверждён', preparing: 'Готовится', ready: 'Готов', delivered: 'Доставлен', cancelled: 'Отменён' }[s] || s)
    const stClass = (s) => ({ pending: 'st-new', confirmed: 'st-ok', preparing: 'st-ok', ready: 'st-done', delivered: 'st-done', cancelled: 'st-bad' }[s] || '')
    const fmtDate = (d) => d ? new Date(d).toLocaleDateString('ru-RU') : ''
    const fmt = (p) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(p)
    return { orders, loading, stText, stClass, fmtDate, fmt }
  }
}
</script>
<style scoped>
.oh-page { min-height: 100vh; }
.oh-inner { max-width: 900px; margin: 0 auto; padding: 60px 40px; }
h1 { font-family: 'Playfair Display', serif; font-size: 3rem; font-weight: 400; color: var(--txt); margin-bottom: 48px; }
.empty p { font-family: 'Playfair Display', serif; font-size: 1.5rem; color: var(--txt2); margin-bottom: 16px; }
.empty a { font-size: 0.82rem; color: var(--accent); }
.loading { color: var(--txt3); }
.list { display: flex; flex-direction: column; }
.order-row { display: flex; justify-content: space-between; align-items: center; padding: 20px 0; border-bottom: 1px solid var(--line); gap: 16px; }
.or-left { display: flex; flex-direction: column; gap: 4px; }
.or-num { font-family: 'Playfair Display', serif; font-size: 1.05rem; color: var(--txt); }
.or-date { font-size: 0.75rem; color: var(--txt3); }
.or-right { display: flex; align-items: center; gap: 20px; }
.status { font-size: 0.68rem; letter-spacing: 0.12em; text-transform: uppercase; padding: 4px 12px; border-radius: var(--radius); }
.st-new { background: rgba(200,184,154,0.12); color: var(--accent); }
.st-ok { background: rgba(100,160,100,0.12); color: #7db87d; }
.st-done { background: rgba(100,160,100,0.2); color: #7db87d; }
.st-bad { background: rgba(200,80,80,0.12); color: #c06060; }
.or-total { font-family: 'Playfair Display', serif; font-size: 1.15rem; color: var(--txt); }
@media (max-width: 600px) { .oh-inner { padding: 40px 20px; } }
</style>
