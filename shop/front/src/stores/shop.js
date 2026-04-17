import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

// Helper: server returns raw array OR { info: [] }
const extractArray = (data) => {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.info)) return data.info
  if (data && Array.isArray(data.data)) return data.data
  return []
}

export const useShopStore = defineStore('shop', () => {
  const settings = ref({})
  const categories = ref([])
  const products = ref([])
  const bouquets = ref([])

  const loadSettings = async () => {
    try {
      const response = await axios.get('/api/shop/settings')
      settings.value = response.data
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await axios.get('/api/shop/categories')
      categories.value = extractArray(response.data)
    } catch (error) {
      console.error('Ошибка загрузки категорий:', error)
    }
  }

  const loadProducts = async () => {
    try {
      const response = await axios.get('/api/shop/products')
      products.value = extractArray(response.data)
    } catch (error) {
      console.error('Ошибка загрузки продуктов:', error)
    }
  }

  const loadBouquets = async () => {
    try {
      const response = await axios.get('/api/shop/bouquets')
      bouquets.value = extractArray(response.data)
    } catch (error) {
      console.error('Ошибка загрузки букетов:', error)
    }
  }

  const loadAllData = async () => {
    await Promise.all([loadSettings(), loadCategories(), loadProducts(), loadBouquets()])
  }

  return { settings, categories, products, bouquets, loadSettings, loadCategories, loadProducts, loadBouquets, loadAllData }
})
