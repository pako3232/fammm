<template>
  <div id="app">
    <header class="hdr" :class="{ solid: scrolled }">
      <div class="hdr-inner">
        <router-link to="/catalog" class="logo">FAM</router-link>
        <nav class="nav">
          <router-link to="/catalog">Каталог</router-link>
          <router-link to="/orders">Заказы</router-link>
        </nav>
        <div class="header-actions">
          <button class="account-btn" @click="goToAccount">
            <span v-if="isLoggedIn">Кабинет</span>
            <span v-else>Войти</span>
          </button>
          <button class="cart-btn" @click="$router.push('/cart')">
            <span class="cart-label">Корзина</span>
            <span v-if="n > 0" class="cart-n">{{ n }}</span>
          </button>
        </div>
      </div>
    </header>

    <main>
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <footer class="ftr">
      <span class="ftr-logo">FAM</span>
      <span class="ftr-copy">Ежедневно 9:00 — 21:00</span>
    </footer>

    <transition name="fade">
      <div v-if="toast.show" class="toast">{{ toast.msg }}</div>
    </transition>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, provide } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from './stores/cart'

export default {
  setup() {
    const router = useRouter()
    const cart = useCartStore()
    const n = computed(() => cart.totalItems)
    const scrolled = ref(false)
    const toast = ref({ show: false, msg: '' })
    const isLoggedIn = computed(() => !!localStorage.getItem('client'))
    
    const showSnackbar = (msg) => {
      toast.value = { show: true, msg }
      setTimeout(() => { toast.value.show = false }, 2500)
    }
    const onScroll = () => { scrolled.value = window.scrollY > 10 }
    const goToAccount = () => {
      if (isLoggedIn.value) router.push('/account')
      else router.push('/login')
    }
    
    provide('showSnackbar', showSnackbar)
    onMounted(() => { cart.loadCart(); window.addEventListener('scroll', onScroll) })
    onUnmounted(() => window.removeEventListener('scroll', onScroll))
    return { n, scrolled, toast, isLoggedIn, goToAccount }
  }
}
</script>

<style scoped>
#app { min-height: 100vh; display: flex; flex-direction: column; }

.hdr {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  transition: background 0.3s, border-color 0.3s;
  border-bottom: 1px solid transparent;
}
.hdr.solid {
  background: rgba(10,10,10,0.92);
  backdrop-filter: blur(16px);
  border-bottom-color: var(--line);
}
.hdr-inner {
  max-width: 1400px; margin: 0 auto; padding: 0 40px;
  height: 64px; display: flex; align-items: center; gap: 48px;
}

.logo {
  font-family: 'Playfair Display', serif;
  font-size: 1.4rem; letter-spacing: 0.18em;
  color: var(--txt); flex-shrink: 0;
}

.nav { display: flex; gap: 32px; margin-left: auto; }
.nav a {
  font-size: 0.72rem; letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--txt2); transition: color 0.2s;
}
.nav a:hover, .nav a.router-link-active { color: var(--txt); }

.header-actions { display: flex; align-items: center; gap: 12px; }

.account-btn {
  background: var(--accent); border: none;
  border-radius: 10px; padding: 8px 14px;
  color: #fff; font-size: 0.85rem; cursor: pointer;
}

.cart-btn {
  background: none; border: 1px solid var(--line); border-radius: 10px;
  padding: 8px 14px; color: var(--txt); cursor: pointer;
  position: relative; display: flex; align-items: center; gap: 6px;
}
.cart-btn:hover { border-color: var(--accent); color: var(--txt); }
.cart-n {
  background: var(--accent); color: var(--bg);
  font-size: 0.65rem; font-weight: 500;
  min-width: 18px; height: 18px; border-radius: 9px;
  display: flex; align-items: center; justify-content: center; padding: 0 4px;
}

main { flex: 1; padding-top: 64px; }

.ftr {
  border-top: 1px solid var(--line);
  padding: 32px 40px;
  display: flex; justify-content: space-between; align-items: center;
  max-width: 1400px; margin: 0 auto; width: 100%;
}
.ftr-logo { font-family: 'Playfair Display', serif; font-size: 1rem; letter-spacing: 0.18em; color: var(--txt3); }
.ftr-copy { font-size: 0.75rem; letter-spacing: 0.08em; color: var(--txt3); }

.toast {
  position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
  background: var(--bg3); border: 1px solid var(--line2);
  padding: 12px 24px; border-radius: var(--radius);
  font-size: 0.82rem; color: var(--txt); letter-spacing: 0.04em;
  white-space: nowrap; z-index: 500;
}

@media (max-width: 768px) {
  .hdr-inner { padding: 0 20px; gap: 24px; }
  .nav { display: none; }
  .cart-label { display: none; }
  .ftr { padding: 24px 20px; }
}
</style>