<template>
  <div class="catalog">

    <!-- Top bar: search + filters -->
    <div class="topbar">
      <div class="topbar-inner">
        <div class="search-wrap">
          <input
            v-model="q"
            type="text"
            placeholder="Поиск..."
            class="search"
          />
          <button v-if="q" class="search-clear" @click="q = ''">✕</button>
        </div>
        <div class="cats">
          <button
            :class="['cat-btn', { active: !activeCat }]"
            @click="activeCat = null"
          >Все</button>
          <button
            :class="['cat-btn', { active: activeCat === 'bouquet' }]"
            @click="activeCat = activeCat === 'bouquet' ? null : 'bouquet'"
          >Букеты</button>
          <button
            v-for="c in categories"
            :key="c.id"
            :class="['cat-btn', { active: activeCat === c.id }]"
            @click="activeCat = activeCat === c.id ? null : c.id"
          >{{ c.name }}</button>
        </div>
        <span class="count">{{ filtered.length }}</span>
      </div>
    </div>

    <!-- Mosaic grid -->
    <div v-if="loading" class="mosaic">
      <div v-for="i in 8" :key="i" :class="['tile', tileClass(i-1)]">
        <div class="tile-skeleton"></div>
      </div>
    </div>

    <div v-else-if="filtered.length === 0" class="empty">
      <p>Ничего не найдено</p>
      <button @click="reset">Сбросить</button>
    </div>

    <div v-else class="mosaic">
      <div
        v-for="(item, i) in filtered"
        :key="item.id + '_' + item.ptype"
        :class="['tile', tileClass(i)]"
        @click="open(item)"
      >
        <div class="tile-img">
          <img
            :src="imgUrl(item.image_path)"
            :alt="item.name"
            @error="imgErr"
          />
        </div>
        <div class="tile-overlay">
          <div class="tile-info">
            <span class="tile-name">{{ item.name }}</span>
            <span class="tile-price">{{ fmt(item.price) }}</span>
          </div>
          <button class="tile-add" @click.stop="add(item)">+ В корзину</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import { ref, computed, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import axios from 'axios'

export default {
  name: 'Catalog',
  setup() {
    const router = useRouter()
    const cart = useCartStore()
    const showSnackbar = inject('showSnackbar', () => {})

    const all = ref([])
    const categories = ref([])
    const q = ref('')
    const activeCat = ref(null)
    const loading = ref(true)

    onMounted(async () => {
      try {
        const [fr, br, cr] = await Promise.all([
          axios.get('/api/shop/products'),
          axios.get('/api/shop/bouquets'),
          axios.get('/api/shop/categories'),
        ])
        const flowers = (Array.isArray(fr.data) ? fr.data : fr.data.info || [])
          .map(f => ({ ...f, ptype: 'flower' }))
        const bouquets = (Array.isArray(br.data) ? br.data : br.data.info || [])
          .map(b => ({ ...b, ptype: 'bouquet' }))
        all.value = [...flowers, ...bouquets]
        categories.value = (Array.isArray(cr.data) ? cr.data : cr.data.info || [])
          .sort((a, b) => a.sort - b.sort)
      } catch (e) {
        console.error(e)
      } finally {
        loading.value = false
      }
    })

    const filtered = computed(() => {
      let r = all.value
      if (q.value) {
        const s = q.value.toLowerCase()
        r = r.filter(x => x.name.toLowerCase().includes(s))
      }
      if (activeCat.value === 'bouquet') r = r.filter(x => x.ptype === 'bouquet')
      else if (activeCat.value) r = r.filter(x => x.category_id === activeCat.value)
      return r
    })

    // Mosaic pattern: tall, wide, normal cycling
    const pattern = ['tall', 'wide', 'norm', 'norm', 'wide', 'tall', 'norm', 'norm']
    const tileClass = (i) => pattern[i % pattern.length]

    const reset = () => { q.value = ''; activeCat.value = null }
    const open = (item) => router.push(`/product/${item.id}?type=${item.ptype}`)
    const add = (item) => {
      cart.addItem({ ...item, product_type: item.ptype })
      showSnackbar(`${item.name} — в корзине`)
    }

    const imgUrl = (p) => {
      if (!p) return 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E'
      if (p.startsWith('http')) return p
      return `/uploads/${p}`
    }
    const imgErr = (e) => {
      e.target.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E'
    }
    const fmt = (p) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(p)

    return { all, categories, q, activeCat, loading, filtered, tileClass, reset, open, add, imgUrl, imgErr, fmt }
  }
}
</script>

<style scoped>
.catalog { min-height: 100vh; }

/* Top bar */
.topbar {
  position: sticky; top: 64px; z-index: 50;
  background: rgba(10,10,10,0.9); backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);
}
.topbar-inner {
  max-width: 1400px; margin: 0 auto; padding: 16px 40px;
  display: flex; align-items: center; gap: 20px; flex-wrap: wrap;
}

.search-wrap { position: relative; }
.search {
  background: var(--bg3); border: 1px solid var(--line);
  border-radius: var(--radius); padding: 9px 36px 9px 14px;
  color: var(--txt); font-size: 0.82rem; outline: none; width: 200px;
  transition: border-color 0.2s;
}
.search:focus { border-color: var(--accent); }
.search::placeholder { color: var(--txt3); }
.search-clear {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  background: none; border: none; color: var(--txt3); font-size: 0.75rem;
}

.cats { display: flex; gap: 8px; flex-wrap: wrap; }
.cat-btn {
  background: none; border: 1px solid var(--line); border-radius: var(--radius);
  padding: 7px 14px; font-size: 0.72rem; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--txt2); transition: all 0.18s;
}
.cat-btn:hover { border-color: var(--line2); color: var(--txt); }
.cat-btn.active { border-color: var(--accent); color: var(--accent); }

.count { margin-left: auto; font-size: 0.72rem; color: var(--txt3); letter-spacing: 0.08em; white-space: nowrap; }

/* Mosaic */
.mosaic {
  max-width: 1400px; margin: 0 auto; padding: 32px 40px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 220px;
  gap: 3px;
}

.tile {
  position: relative; overflow: hidden; cursor: pointer;
  background: var(--bg2);
}
.tile.tall { grid-row: span 2; }
.tile.wide { grid-column: span 2; }

.tile-img { position: absolute; inset: 0; }
.tile-img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
.tile:hover .tile-img img { transform: scale(1.06); }

.tile-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.1) 50%, transparent 100%);
  display: flex; flex-direction: column; justify-content: flex-end;
  padding: 20px;
  opacity: 0; transition: opacity 0.3s ease;
}
.tile:hover .tile-overlay { opacity: 1; }

/* Always show name/price even without hover on mobile */
.tile-info { margin-bottom: 10px; }
.tile-name {
  display: block; font-family: 'Playfair Display', serif;
  font-size: 1.05rem; color: #fff; margin-bottom: 4px;
}
.tile-price { font-size: 0.8rem; color: var(--accent); letter-spacing: 0.06em; }

.tile-add {
  align-self: flex-start;
  background: none; border: 1px solid rgba(255,255,255,0.5); border-radius: var(--radius);
  padding: 8px 16px; font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase;
  color: #fff; transition: all 0.2s;
}
.tile-add:hover { background: var(--accent); border-color: var(--accent); color: var(--bg); }

/* Skeleton */
.tile-skeleton {
  position: absolute; inset: 0;
  background: linear-gradient(90deg, var(--bg2) 25%, var(--bg3) 50%, var(--bg2) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

.empty {
  max-width: 1400px; margin: 0 auto; padding: 120px 40px;
  text-align: center;
}
.empty p { font-family: 'Playfair Display', serif; font-size: 1.5rem; color: var(--txt2); margin-bottom: 20px; }
.empty button {
  background: none; border: 1px solid var(--line2); border-radius: var(--radius);
  padding: 10px 24px; color: var(--txt2); font-size: 0.78rem;
  letter-spacing: 0.12em; text-transform: uppercase; transition: all 0.2s;
}
.empty button:hover { border-color: var(--accent); color: var(--accent); }

@media (max-width: 1024px) {
  .mosaic { grid-template-columns: repeat(3, 1fr); padding: 20px; }
}
@media (max-width: 768px) {
  .topbar-inner { padding: 12px 20px; }
  .mosaic { grid-template-columns: repeat(2, 1fr); grid-auto-rows: 180px; padding: 12px; gap: 2px; }
  .tile.wide { grid-column: span 1; }
  .tile-overlay { opacity: 1; }
}
@media (max-width: 480px) {
  .search { width: 150px; }
}
</style>
