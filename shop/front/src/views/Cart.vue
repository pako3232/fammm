<template>
  <div class="cart-page">
    <div class="cart-inner">
      <h1 class="cart-title">Корзина</h1>

      <div v-if="cart.items.length === 0" class="empty">
        <p>Корзина пуста</p>
        <router-link to="/catalog">Перейти в каталог →</router-link>
      </div>

      <div v-else class="cart-layout">
        <!-- Items -->
        <div class="items">
          <div v-for="item in cart.items" :key="item.product_id + item.product_type" class="item">
            <div class="item-img">
              <img :src="imgUrl(item.image)" :alt="item.name" @error="imgErr($event)" />
            </div>
            <div class="item-body">
              <div class="item-meta">{{ item.product_type === 'flower' ? 'Цветок' : 'Букет' }}</div>
              <div class="item-name">{{ item.name }}</div>
              <div class="item-unit">{{ fmt(item.price) }} / шт.</div>
            </div>
            <div class="item-right">
              <div class="qty-row">
                <button class="qb" @click="cart.updateQuantity(item.product_id, item.product_type, item.quantity - 1)" :disabled="item.quantity <= 1">−</button>
                <span>{{ item.quantity }}</span>
                <button class="qb" @click="cart.updateQuantity(item.product_id, item.product_type, item.quantity + 1)">+</button>
              </div>
              <div class="item-total">{{ fmt(item.price * item.quantity) }}</div>
              <button class="del" @click="cart.removeItem(item.product_id, item.product_type)">✕</button>
            </div>
          </div>

          <div class="cart-footer">
            <button class="ghost-btn" @click="cart.clearCart()">Очистить</button>
            <router-link to="/catalog" class="ghost-btn">← Продолжить</router-link>
          </div>
        </div>

        <!-- Summary -->
        <div class="summary">
          <div class="summary-inner">
            <div class="sum-row" v-for="item in cart.items" :key="item.product_id">
              <span>{{ item.name }} × {{ item.quantity }}</span>
              <span>{{ fmt(item.price * item.quantity) }}</span>
            </div>
            <div class="sum-divider"></div>
            <div class="sum-row">
              <span>Доставка</span>
              <span>{{ fmt(delivery) }}</span>
            </div>
            <div class="sum-total">
              <span>Итого</span>
              <span>{{ fmt(cart.totalPrice + delivery) }}</span>
            </div>
            <router-link to="/checkout" class="checkout-btn">Оформить заказ</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useCartStore } from '../stores/cart'
import axios from 'axios'
export default {
  name: 'Cart',
  setup() {
    const cart = useCartStore()
    const delivery = ref(300)
    onMounted(async () => {
      try { const r = await axios.get('/api/shop/settings'); delivery.value = r.data.delivery_cost ?? 300 } catch {}
    })
    const imgUrl = (p) => {
      if (!p) return 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E'
      if (p.startsWith('http')) return p
      return `/uploads/${p}`
    }
    const imgErr = (e) => { e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E' }
    const fmt = (p) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(p)
    return { cart, delivery, imgUrl, imgErr, fmt }
  }
}
</script>

<style scoped>
.cart-page { min-height: 100vh; }
.cart-inner { max-width: 1400px; margin: 0 auto; padding: 60px 40px; }
.cart-title { font-family: 'Playfair Display', serif; font-size: 3rem; font-weight: 400; color: var(--txt); margin-bottom: 48px; }

.empty { padding: 80px 0; }
.empty p { font-family: 'Playfair Display', serif; font-size: 1.6rem; color: var(--txt2); margin-bottom: 20px; }
.empty a { font-size: 0.82rem; color: var(--accent); letter-spacing: 0.06em; }

.cart-layout { display: grid; grid-template-columns: 1fr 360px; gap: 64px; align-items: start; }

/* Items */
.item {
  display: flex; gap: 20px; align-items: center;
  padding: 20px 0; border-bottom: 1px solid var(--line);
}
.item-img { width: 76px; height: 76px; flex-shrink: 0; overflow: hidden; background: var(--bg2); }
.item-img img { width: 100%; height: 100%; object-fit: cover; }
.item-body { flex: 1; min-width: 0; }
.item-meta { font-size: 0.65rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--txt3); margin-bottom: 4px; }
.item-name { font-family: 'Playfair Display', serif; font-size: 1.05rem; color: var(--txt); margin-bottom: 4px; }
.item-unit { font-size: 0.78rem; color: var(--txt3); }
.item-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }

.qty-row { display: flex; align-items: center; border: 1px solid var(--line2); border-radius: var(--radius); }
.qty-row span { min-width: 36px; text-align: center; font-size: 0.85rem; color: var(--txt); padding: 6px 0; border-left: 1px solid var(--line2); border-right: 1px solid var(--line2); }
.qb { width: 32px; height: 32px; background: none; border: none; color: var(--txt2); font-size: 1rem; transition: color 0.2s; }
.qb:hover:not(:disabled) { color: var(--txt); }
.qb:disabled { opacity: 0.25; }

.item-total { font-size: 0.9rem; color: var(--accent); }
.del { background: none; border: none; color: var(--txt3); font-size: 0.8rem; transition: color 0.2s; }
.del:hover { color: var(--txt); }

.cart-footer { display: flex; justify-content: space-between; padding-top: 20px; }
.ghost-btn { background: none; border: none; font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--txt3); transition: color 0.2s; }
.ghost-btn:hover { color: var(--txt); }

/* Summary */
.summary { position: sticky; top: 100px; }
.summary-inner { background: var(--bg2); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 28px; }
.sum-row { display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--txt2); padding: 6px 0; gap: 12px; }
.sum-row span:first-child { flex: 1; }
.sum-divider { border: none; border-top: 1px solid var(--line); margin: 12px 0; }
.sum-total { display: flex; justify-content: space-between; align-items: baseline; margin: 16px 0 24px; }
.sum-total span:first-child { font-size: 0.78rem; color: var(--txt3); text-transform: uppercase; letter-spacing: 0.1em; }
.sum-total span:last-child { font-family: 'Playfair Display', serif; font-size: 1.8rem; color: var(--txt); }

.checkout-btn {
  display: block; padding: 14px; background: var(--accent); color: var(--bg);
  border-radius: var(--radius); text-align: center;
  font-size: 0.75rem; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 500;
  transition: background 0.2s;
}
.checkout-btn:hover { background: var(--accent2); }

@media (max-width: 900px) {
  .cart-inner { padding: 40px 20px; }
  .cart-layout { grid-template-columns: 1fr; gap: 32px; }
  .summary { position: static; }
}
</style>
