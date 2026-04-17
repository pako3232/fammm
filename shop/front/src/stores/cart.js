import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])

  const totalItems = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const totalPrice = computed(() => {
    return items.value.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  })

  function addItem(product) {
    const existingItem = items.value.find(item => 
      item.product_id === product.product_id && 
      item.product_type === product.product_type
    )

    if (existingItem) {
      existingItem.quantity++
    } else {
      items.value.push({
        product_id: product.id || product.product_id,
        product_type: product.product_type || 'flower',
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.image_path || ''
      })
    }

    saveCart()
  }

  function removeItem(productId, productType) {
    items.value = items.value.filter(item => 
      !(item.product_id === productId && item.product_type === productType)
    )
    saveCart()
  }

  function updateQuantity(productId, productType, quantity) {
    const item = items.value.find(item => 
      item.product_id === productId && item.product_type === productType
    )

    if (item) {
      if (quantity <= 0) {
        removeItem(productId, productType)
      } else {
        item.quantity = quantity
        saveCart()
      }
    }
  }

  function clearCart() {
    items.value = []
    saveCart()
  }

  function saveCart() {
    localStorage.setItem('cart', JSON.stringify(items.value))
  }

  function loadCart() {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      items.value = JSON.parse(savedCart)
    }
  }

  return {
    items,
    totalItems,
    totalPrice,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    saveCart,
    loadCart
  }
})