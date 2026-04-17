<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <router-link to="/catalog" class="logo-link">
          <span class="logo-text">FAM</span>
        </router-link>
        <h1>Вход</h1>
        <p>Войдите в личный кабинет для отслеживания заказов</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="phone">Телефон</label>
          <input 
            type="tel" 
            id="phone"
            v-model="phone"
            placeholder="+7 (999) 000-00-00"
            class="form-input"
            required
          >
        </div>

        <div v-if="error" class="error-message">{{ error }}</div>

        <button type="submit" class="submit-btn" :disabled="loading">
          <span v-if="loading">Вход...</span>
          <span v-else>Войти</span>
        </button>
      </form>

      <div class="login-footer">
        <p>Нет аккаунта? <router-link to="/register">Зарегистрироваться</router-link></p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

export default {
  name: 'LoginPage',
  setup() {
    const router = useRouter()
    const phone = ref('')
    const loading = ref(false)
    const error = ref('')

    const handleLogin = async () => {
      if (!phone.value) {
        error.value = 'Введите телефон'
        return
      }
      
      loading.value = true
      error.value = ''
      
      try {
        const res = await axios.post('/api/shop/login-client', { phone: phone.value })
        
        if (res.data.success) {
          localStorage.setItem('client', JSON.stringify(res.data.client))
          router.push('/account')
        }
      } catch (err) {
        error.value = err.response?.data?.error || 'Ошибка входа'
      } finally {
        loading.value = false
      }
    }

    return { phone, loading, error, handleLogin }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: var(--bg);
}

.login-card {
  width: 100%;
  max-width: 400px;
  background: var(--bg2);
  border-radius: 24px;
  padding: 40px;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo-link {
  display: inline-flex;
  text-decoration: none;
  margin-bottom: 24px;
}

.logo-text {
  font-family: 'Playfair Display', serif;
  font-size: 2rem;
  font-weight: 700;
  color: var(--accent);
}

.login-header h1 {
  font-family: 'Playfair Display', serif;
  font-size: 1.8rem;
  font-weight: 400;
  color: var(--txt);
  margin: 0 0 8px;
}

.login-header p {
  font-size: 0.85rem;
  color: var(--txt3);
  margin: 0;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--txt3);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 14px 16px;
  font-size: 1rem;
  color: var(--txt);
}

.form-input:focus {
  outline: none;
  border-color: var(--accent);
}

.error-message {
  background: rgba(200, 80, 80, 0.1);
  color: #c06060;
  padding: 12px;
  border-radius: 10px;
  font-size: 0.85rem;
  margin-bottom: 16px;
}

.submit-btn {
  width: 100%;
  background: var(--accent);
  border: none;
  border-radius: 12px;
  padding: 16px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  transition: opacity .2s;
}

.submit-btn:disabled {
  opacity: .6;
  cursor: not-allowed;
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}

.login-footer p {
  font-size: 0.85rem;
  color: var(--txt3);
  margin: 0;
}

.login-footer a {
  color: var(--accent);
  text-decoration: none;
}
</style>