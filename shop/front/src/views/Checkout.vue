<template>
  <div class="checkout-page">
    <div class="checkout-container">
      <!-- Main Form -->
      <div class="checkout-main">
        <div class="checkout-header">
          <h1>Оформление заказа</h1>
          <p>Заполните информацию для доставки</p>
        </div>

        <form class="checkout-form" @submit.prevent="submitOrder">
          <div class="form-grid">
            <div class="form-group">
              <label for="client_name">Ваше имя *</label>
              <input 
                type="text" 
                id="client_name"
                v-model="formData.client_name"
                class="form-input"
                required
              >
              <span v-if="errors.client_name" class="error-message">{{ errors.client_name }}</span>
            </div>

            <div class="form-group">
              <label for="client_phone">Телефон *</label>
              <input 
                type="tel" 
                id="client_phone"
                v-model="formData.client_phone"
                class="form-input"
                placeholder="+7 (999) 000-00-00"
                required
              >
              <span v-if="errors.client_phone" class="error-message">{{ errors.client_phone }}</span>
            </div>

            <div class="form-group full-width">
              <label for="delivery_address">Адрес доставки *</label>
              <input 
                type="text" 
                id="delivery_address"
                v-model="formData.delivery_address"
                class="form-input"
                placeholder="Улица, дом, квартира"
                required
              >
              <span v-if="errors.delivery_address" class="error-message">{{ errors.delivery_address }}</span>
            </div>

            <div class="form-group">
              <label for="delivery_date">Дата доставки *</label>
              <input 
                type="date" 
                id="delivery_date"
                v-model="formData.delivery_date"
                :min="today"
                class="form-input"
                required
              >
              <span v-if="errors.delivery_date" class="error-message">{{ errors.delivery_date }}</span>
            </div>

            <div class="form-group">
              <label for="delivery_time">Время доставки *</label>
              <select 
                id="delivery_time"
                v-model="formData.delivery_time"
                class="form-select"
                required
              >
                <option value="">Выберите время</option>
                <option v-for="slot in timeSlots" :key="slot.value" :value="slot.value">
                  {{ slot.title }}
                </option>
              </select>
              <span v-if="errors.delivery_time" class="error-message">{{ errors.delivery_time }}</span>
            </div>

            <div class="form-group">
              <label for="payment_method">Способ оплаты</label>
              <select 
                id="payment_method"
                v-model="formData.payment_method"
                class="form-select"
              >
                <option v-for="method in paymentMethods" :key="method.value" :value="method.value">
                  {{ method.title }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label for="bonus_code">Промокод</label>
              <input 
                type="text" 
                id="bonus_code"
                v-model="bonusCode"
                class="form-input"
                placeholder="Введите промокод"
              >
            </div>
          </div>

          <!-- Client Info Alert -->
          <div v-if="clientInfo.exists" class="client-info-alert">
            <div class="client-info-content">
              <div class="client-info-row">
                <strong>Клиент найден:</strong> {{ clientInfo.name }}
              </div>
              <div class="client-info-row">
                <strong>Бонусы:</strong> {{ clientInfo.bonuses }} ₽
              </div>
            </div>
          </div>

          <!-- Bonus Usage -->
          <div v-if="clientInfo.exists && clientInfo.bonuses > 0" class="bonus-section">
            <label class="bonus-checkbox">
              <input 
                type="checkbox" 
                v-model="useBonuses"
              >
              <span class="bonus-text">
                Использовать бонусы (доступно: {{ clientInfo.bonuses }} ₽, максимум: {{ maxBonus }} ₽)
              </span>
            </label>
          </div>

          <!-- Submit Button -->
          <div class="form-actions">
            <button 
              type="submit"
              class="btn btn-primary btn-large"
              :disabled="!isValid || cart.items.length === 0 || loading"
            >
              <span v-if="loading">Оформление...</span>
              <span v-else>Подтвердить заказ</span>
            </button>
            
            <button 
              type="button"
              class="btn btn-outline btn-large"
              @click="$router.push('/cart')"
            >
              Вернуться в корзину
            </button>
          </div>
        </form>
      </div>

      <!-- Order Summary -->
      <aside class="order-summary">
        <div class="summary-card">
          <h3>Ваш заказ</h3>
          
          <div class="summary-items">
            <div 
              v-for="item in cart.items" 
              :key="item.product_id"
              class="summary-item"
            >
              <span class="item-name">{{ item.name }}</span>
              <span class="item-qty">{{ item.quantity }} × {{ formatPrice(item.price) }}</span>
            </div>
          </div>

          <div class="summary-details">
            <div class="summary-row">
              <span>Товары:</span>
              <span>{{ formatPrice(cart.totalPrice) }}</span>
            </div>
            <div class="summary-row">
              <span>Доставка:</span>
              <span>{{ formatPrice(deliveryCost) }}</span>
            </div>
            
            <div v-if="useBonuses && bonusToUse > 0" class="summary-row bonus-row">
              <span>Списано бонусов:</span>
              <span>-{{ formatPrice(bonusToUse) }}</span>
            </div>

            <div class="divider"></div>
            <div class="summary-row total-row">
              <span>Итого:</span>
              <span class="total-amount">{{ formatPrice(totalWithDelivery) }}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useShopStore } from '../stores/shop'
import axios from 'axios'

export default {
  name: 'Checkout',
  setup() {
    const router = useRouter()
    const cart = useCartStore()
    const shopStore = useShopStore()
    
    const loading = ref(false)
    const useBonuses = ref(false)
    const bonusCode = ref('')
    
    const formData = ref({
      client_name: '',
      client_phone: '',
      delivery_address: '',
      delivery_date: new Date().toISOString().split('T')[0],
      delivery_time: '',
      payment_method: 'cash'
    })

    const errors = ref({})

    const clientInfo = ref({
      exists: false,
      name: '',
      bonuses: 0
    })

    const rules = {
      required: value => !!value || 'Обязательное поле',
      phone: value => {
        const phoneRegex = /^[\d\+\-\(\) ]{10,}$/
        return phoneRegex.test(value) || 'Введите корректный номер телефона'
      }
    }

    const today = computed(() => {
      return new Date().toISOString().split('T')[0]
    })

    const timeSlots = [
      { title: '09:00 - 12:00', value: '09:00-12:00' },
      { title: '12:00 - 15:00', value: '12:00-15:00' },
      { title: '15:00 - 18:00', value: '15:00-18:00' },
      { title: '18:00 - 21:00', value: '18:00-21:00' }
    ]

    const paymentMethods = [
      { title: 'Наличными', value: 'cash' },
      { title: 'Картой онлайн', value: 'online' },
      { title: 'Картой при получении', value: 'card_on_delivery' }
    ]

    const deliveryCost = computed(() => shopStore.settings.delivery_cost || 300)

    const maxBonus = computed(() => {
      return Math.floor(cart.totalPrice * 0.3)
    })

    const bonusToUse = computed(() => {
      if (!useBonuses.value || !clientInfo.value.exists) return 0
      return Math.min(
        clientInfo.value.bonuses,
        maxBonus.value,
        cart.totalPrice
      )
    })

    const totalWithDelivery = computed(() => {
      return cart.totalPrice + deliveryCost.value - bonusToUse.value
    })

    const isValid = computed(() => {
      return !errors.value.client_name && 
             !errors.value.client_phone && 
             !errors.value.delivery_address && 
             !errors.value.delivery_date && 
             !errors.value.delivery_time &&
             formData.value.client_name &&
             formData.value.client_phone &&
             formData.value.delivery_address &&
             formData.value.delivery_date &&
             formData.value.delivery_time
    })

    const checkClient = async () => {
      const phone = formData.value.client_phone
      if (!phone || phone.length < 10) {
        clientInfo.value = { exists: false, name: '', bonuses: 0 }
        return
      }

      try {
        const response = await axios.post('/api/shop/check-bonus', { phone })
        clientInfo.value = response.data
      } catch (error) {
        console.error('Ошибка проверки клиента:', error)
      }
    }

    const validateField = (field, value) => {
      if (!value) {
        errors.value[field] = 'Обязательное поле'
        return false
      }
      
      if (field === 'client_phone') {
        const phoneRegex = /^[\d\+\-\(\) ]{10,}$/
        if (!phoneRegex.test(value)) {
          errors.value[field] = 'Введите корректный номер телефона'
          return false
        }
      }
      
      errors.value[field] = null
      return true
    }

    const submitOrder = async () => {
      // Validate all fields
      let isValidForm = true
      Object.keys(formData.value).forEach(key => {
        if (!validateField(key, formData.value[key])) {
          isValidForm = false
        }
      })

      if (!isValidForm || cart.items.length === 0) return

      loading.value = true

      try {
        const orderData = {
          client_name: formData.value.client_name,
          client_phone: formData.value.client_phone,
          delivery_address: formData.value.delivery_address,
          delivery_date: formData.value.delivery_date,
          delivery_time: formData.value.delivery_time,
          payment_method: formData.value.payment_method,
          items: cart.items.map(item => ({
            product_type: item.product_type,
            product_id: item.product_id,
            quantity: item.quantity
          })),
          bonus_used: bonusToUse.value
        }

        const response = await axios.post('/api/shop/order', orderData)
        
        if (response.data.success) {
          cart.clearCart()
          router.push(`/order-success/${response.data.orderId}`)
        }
      } catch (error) {
        console.error('Ошибка оформления заказа:', error)
        alert(error.response?.data?.error || 'Ошибка оформления заказа')
      } finally {
        loading.value = false
      }
    }

    watch(() => formData.value.client_phone, () => {
      checkClient()
    })

    onMounted(() => {
      shopStore.loadSettings()
    })

    return {
      loading,
      useBonuses,
      bonusCode,
      formData,
      errors,
      clientInfo,
      rules,
      today,
      timeSlots,
      paymentMethods,
      cart,
      deliveryCost,
      maxBonus,
      bonusToUse,
      totalWithDelivery,
      isValid,
      submitOrder,
      validateField,
      formatPrice: (price) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' }).format(price)
    }
  }
}
</script>

<style scoped>
.checkout-page { min-height: 100vh; }
.checkout-container { max-width: 1200px; margin: 0 auto; padding: 60px 40px; display: grid; grid-template-columns: 1fr 340px; gap: 64px; align-items: start; }

.checkout-header { margin-bottom: 40px; }
.checkout-header h1 { font-family: 'Playfair Display', serif; font-size: 3rem; font-weight: 400; color: var(--txt); margin-bottom: 6px; }
.checkout-header p { font-size: 0.82rem; color: var(--txt3); }

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label { font-size: 0.68rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--txt3); }
.form-input, .form-select, .form-textarea {
  background: var(--bg2); border: 1px solid var(--line); border-radius: var(--radius);
  padding: 11px 14px; color: var(--txt); font-size: 0.88rem; outline: none; transition: border-color 0.2s;
}
.form-input:focus, .form-select:focus, .form-textarea:focus { border-color: var(--accent); }
.form-input.error, .form-select.error { border-color: #c06060; }
.form-input::placeholder, .form-textarea::placeholder { color: var(--txt3); }
.form-select option { background: var(--bg2); }
.error-message { font-size: 0.72rem; color: #c06060; }

.section-title { font-family: 'Playfair Display', serif; font-size: 1.3rem; color: var(--txt); margin: 32px 0 16px; }

.payment-methods { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; }
.payment-method { flex: 1; min-width: 120px; }
.payment-method input { display: none; }
.payment-method label {
  display: block; padding: 12px 16px; background: var(--bg2); border: 1px solid var(--line);
  border-radius: var(--radius); font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase;
  color: var(--txt2); cursor: pointer; text-align: center; transition: all 0.2s;
}
.payment-method input:checked + label { border-color: var(--accent); color: var(--accent); }

.bonus-section { background: var(--bg2); border: 1px solid var(--line); border-radius: var(--radius); padding: 16px; margin-bottom: 24px; }
.bonus-info { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 0.82rem; }
.bonus-info span:first-child { color: var(--txt3); }
.bonus-value { color: var(--accent); font-weight: 500; }
.bonus-toggle { display: flex; align-items: center; gap: 8px; font-size: 0.78rem; color: var(--txt2); cursor: pointer; }
.bonus-toggle input { accent-color: var(--accent); }

/* Summary */
.order-summary { position: sticky; top: 100px; }
.summary-card { background: var(--bg2); border: 1px solid var(--line); border-radius: var(--radius-lg); padding: 28px; }
.summary-card h3 { font-family: 'Playfair Display', serif; font-size: 1.5rem; color: var(--txt); margin-bottom: 20px; }
.summary-items { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
.summary-item { display: flex; justify-content: space-between; gap: 12px; font-size: 0.82rem; }
.summary-item span:first-child { color: var(--txt2); flex: 1; }
.summary-item span:last-child { color: var(--txt); white-space: nowrap; }
.summary-divider { border: none; border-top: 1px solid var(--line); margin: 12px 0; }
.summary-row { display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--txt3); margin-bottom: 6px; }
.summary-total { display: flex; justify-content: space-between; align-items: baseline; margin: 16px 0 24px; }
.summary-total span:first-child { font-size: 0.75rem; color: var(--txt3); text-transform: uppercase; letter-spacing: 0.1em; }
.total-amount { font-family: 'Playfair Display', serif; font-size: 1.8rem; color: var(--txt); }

.submit-btn {
  width: 100%; padding: 15px; background: var(--accent); color: var(--bg);
  border: none; border-radius: var(--radius); font-size: 0.75rem;
  letter-spacing: 0.14em; text-transform: uppercase; font-weight: 500; transition: background 0.2s;
}
.submit-btn:hover:not(:disabled) { background: var(--accent2); }
.submit-btn:disabled { background: var(--bg4); color: var(--txt3); cursor: not-allowed; }
.submit-hint { font-size: 0.72rem; color: var(--txt3); text-align: center; margin-top: 10px; }

@media (max-width: 900px) {
  .checkout-container { grid-template-columns: 1fr; padding: 40px 20px; }
  .order-summary { position: static; }
  .form-grid { grid-template-columns: 1fr; }
}
</style>
