<template>
  <div class="success-page">
    <div class="success-box">
      <div class="check">✓</div>
      <h1>Заказ принят</h1>
      <p class="order-num">№ {{ orderId }}</p>
      <p class="msg">Мы свяжемся с вами для подтверждения</p>
      <div class="actions">
        <router-link to="/catalog" class="btn-accent">Продолжить покупки</router-link>
        <router-link to="/orders" class="btn-ghost">Мои заказы</router-link>
      </div>
    </div>
  </div>
</template>
<script>
import { useRoute } from 'vue-router'
export default {
  name: 'OrderSuccess',
  setup() {
    const route = useRoute()
    return { orderId: route.params.id }
  }
}
</script>
<style scoped>
.success-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 40px 20px; }
.success-box { text-align: center; max-width: 400px; }
.check { font-size: 3rem; color: var(--accent); margin-bottom: 24px; }
h1 { font-family: 'Playfair Display', serif; font-size: 2.8rem; color: var(--txt); margin-bottom: 8px; }
.order-num { font-size: 0.85rem; color: var(--txt3); letter-spacing: 0.08em; margin-bottom: 16px; }
.msg { color: var(--txt2); font-size: 0.9rem; margin-bottom: 40px; }
.actions { display: flex; flex-direction: column; gap: 12px; }
.btn-accent { display: block; padding: 14px; background: var(--accent); color: var(--bg); border-radius: var(--radius); font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 500; transition: background 0.2s; }
.btn-accent:hover { background: var(--accent2); }
.btn-ghost { font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--txt3); transition: color 0.2s; }
.btn-ghost:hover { color: var(--txt); }
</style>
