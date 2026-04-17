<template>
  <div class="pd">
    <div v-if="loading" class="pd-layout">
      <div class="pd-img sk"></div>
      <div class="pd-info" style="padding-top:40px;">
        <div class="sk sk-line" style="width:60%;height:48px;margin-bottom:20px;"></div>
        <div class="sk sk-line" style="width:30%;height:24px;margin-bottom:40px;"></div>
        <div class="sk sk-line" style="width:50%;height:14px;margin-bottom:8px;"></div>
        <div class="sk sk-line" style="width:40%;height:14px;"></div>
      </div>
    </div>

    <div v-else-if="!product" class="not-found">
      <h2>Не найдено</h2>
      <router-link to="/catalog">← Каталог</router-link>
    </div>

    <div v-else class="pd-layout">
      <!-- Image -->
      <div class="pd-img-wrap">
        <img :src="imgUrl(product.image_path)" :alt="product.name" class="pd-img" @error="imgErr($event)" />
        <div class="pd-badge">{{ ptype === 'bouquet' ? 'Букет' : 'Цветок' }}</div>
      </div>

      <!-- Info -->
      <div class="pd-info">
        <router-link to="/catalog" class="back">← Каталог</router-link>
        <h1 class="pd-name">{{ product.name }}</h1>
        <p class="pd-price">{{ fmt(product.price * qty) }}</p>

        <div v-if="ptype === 'bouquet' && comp.length" class="comp">
          <p class="comp-lbl">Состав</p>
          <div v-for="c in comp" :key="c.flowerID" class="comp-row">
            <span>{{ c.name }}</span><span>× {{ c.quantity }}</span>
          </div>
        </div>

        <div v-if="product.quantity > 0" class="stock">В наличии: {{ product.quantity }} шт.</div>

        <div class="qty-row">
          <button class="qty-btn" @click="qty > 1 && qty--">−</button>
          <span class="qty-val">{{ qty }}</span>
          <button class="qty-btn" @click="qty++">+</button>
        </div>

        <button class="add-btn" @click="addToCart">Добавить в корзину</button>

        <transition name="fade">
          <div v-if="added" class="added-bar">
            ✓ Добавлено &nbsp;·&nbsp; <router-link to="/cart">Перейти в корзину →</router-link>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, inject } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '../stores/cart'
import axios from 'axios'

export default {
  name: 'ProductDetail',
  setup() {
    const route = useRoute()
    const cart = useCartStore()
    const showSnackbar = inject('showSnackbar', () => {})
    const product = ref(null)
    const loading = ref(true)
    const qty = ref(1)
    const added = ref(false)
    const ptype = computed(() => route.query.type || 'flower')
    const comp = computed(() => {
      const c = product.value?.composition
      if (!c) return []
      if (typeof c === 'string') { try { return JSON.parse(c) } catch { return [] } }
      return Array.isArray(c) ? c : []
    })

    onMounted(async () => {
      const id = route.params.id
      const type = route.query.type || 'flower'
      try {
        const url = type === 'bouquet' ? '/api/shop/bouquets' : '/api/shop/products'
        const res = await axios.get(url)
        const items = Array.isArray(res.data) ? res.data : (res.data.info || [])
        product.value = items.find(p => String(p.id) === String(id)) || null
      } catch(e) { console.error(e) }
      finally { loading.value = false }
    })

    const addToCart = () => {
      if (!product.value) return
      for (let i = 0; i < qty.value; i++) cart.addItem({ ...product.value, product_type: ptype.value })
      added.value = true
      showSnackbar(`${product.value.name} — в корзине`)
      setTimeout(() => { added.value = false }, 4000)
    }
    const imgUrl = (p) => {
      if (!p) return 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E'
      if (p.startsWith('http')) return p
      return `/uploads/${p}`
    }
    const imgErr = (e) => { e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E' }
    const fmt = (p) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(p)

    return { product, loading, qty, added, ptype, comp, addToCart, imgUrl, imgErr, fmt }
  }
}
</script>

<style scoped>
.pd { min-height: 100vh; max-width: 1400px; margin: 0 auto; padding: 60px 40px; }

.pd-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: start; }

.pd-img-wrap { position: relative; aspect-ratio: 3/4; overflow: hidden; background: var(--bg2); }
.pd-img { width: 100%; height: 100%; object-fit: cover; }
.pd-badge {
  position: absolute; top: 20px; left: 20px;
  background: rgba(10,10,10,0.7); backdrop-filter: blur(8px);
  border: 1px solid var(--line2); border-radius: var(--radius);
  padding: 5px 12px; font-size: 0.68rem; letter-spacing: 0.14em;
  text-transform: uppercase; color: var(--accent);
}

.pd-info { display: flex; flex-direction: column; padding-top: 20px; }
.back { font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--txt3); margin-bottom: 28px; transition: color 0.2s; }
.back:hover { color: var(--accent); }

.pd-name { font-family: 'Playfair Display', serif; font-size: 3.2rem; font-weight: 400; color: var(--txt); margin-bottom: 16px; line-height: 1.05; }
.pd-price { font-size: 1.5rem; color: var(--accent); letter-spacing: 0.04em; margin-bottom: 32px; padding-bottom: 32px; border-bottom: 1px solid var(--line); }

.comp { margin-bottom: 24px; }
.comp-lbl { font-size: 0.68rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--txt3); margin-bottom: 10px; }
.comp-row { display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--txt2); padding: 6px 0; border-bottom: 1px solid var(--line); }

.stock { font-size: 0.78rem; color: var(--txt3); letter-spacing: 0.06em; margin-bottom: 24px; }

.qty-row { display: flex; align-items: center; gap: 0; margin-bottom: 20px; border: 1px solid var(--line2); border-radius: var(--radius); width: fit-content; }
.qty-btn { width: 44px; height: 44px; background: none; border: none; color: var(--txt2); font-size: 1.2rem; transition: color 0.2s; }
.qty-btn:hover { color: var(--txt); }
.qty-val { min-width: 52px; text-align: center; font-size: 0.95rem; color: var(--txt); border-left: 1px solid var(--line2); border-right: 1px solid var(--line2); padding: 12px 0; }

.add-btn {
  padding: 16px 32px; background: var(--accent); color: var(--bg);
  border: none; border-radius: var(--radius); font-size: 0.78rem;
  letter-spacing: 0.14em; text-transform: uppercase; font-weight: 500;
  transition: background 0.2s; margin-bottom: 16px;
}
.add-btn:hover { background: var(--accent2); }

.added-bar {
  background: var(--bg3); border: 1px solid var(--line2); border-radius: var(--radius);
  padding: 12px 16px; font-size: 0.82rem; color: var(--txt2);
}
.added-bar a { color: var(--accent); }

/* Skeleton */
.sk { background: var(--bg2); }
.sk-line { border-radius: var(--radius); animation: shimmer 1.4s infinite;
  background: linear-gradient(90deg, var(--bg2) 25%, var(--bg3) 50%, var(--bg2) 75%);
  background-size: 200% 100%;
}
@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

.not-found { padding: 120px 0; text-align: center; }
.not-found h2 { font-family: 'Playfair Display', serif; font-size: 2rem; color: var(--txt2); margin-bottom: 16px; }
.not-found a { color: var(--accent); font-size: 0.82rem; }

@media (max-width: 900px) {
  .pd { padding: 40px 20px; }
  .pd-layout { grid-template-columns: 1fr; gap: 32px; }
  .pd-name { font-size: 2.2rem; }
}
</style>
