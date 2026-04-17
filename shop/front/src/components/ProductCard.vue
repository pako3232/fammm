<template>
  <div class="product-card">
    <div class="product-image">
      <img :src="getImageUrl(product.image_path)" :alt="product.name">
    </div>
    
    <div class="product-info">
      <h4 class="product-name">{{ product.name }}</h4>
      
      <span class="category-chip">{{ product.category_name || 'Разное' }}</span>
      
      <div class="product-footer">
        <span class="price-tag">{{ formatPrice(product.price) }}</span>
        <span v-if="product.quantity !== undefined" class="stock-info">
          В наличии: {{ product.quantity }} шт.
        </span>
      </div>
      
      <div class="product-actions">
        <button class="btn btn-primary" @click="addToCart">
          В корзину
        </button>
        <button class="btn btn-text" @click="$router.push(`/product/${product.id}?type=${product.product_type || 'flower'}`)">
          Подробнее
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { useCartStore } from '../stores/cart'

export default {
  name: 'ProductCard',
  props: {
    product: {
      type: Object,
      required: true
    },
    imageHeight: {
      type: [Number, String],
      default: 200
    }
  },
  setup(props) {
    const cart = useCartStore()

    const getImageUrl = (imagePath) => {
      if (!imagePath) {
        return 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22%3E%3Crect fill=%22%23333%22 width=%221%22 height=%221%22/%3E%3C/svg%3E'
      }
      return `/uploads/${imagePath}`
    }

    const formatPrice = (price) => {
      return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB'
      }).format(price)
    }

    const addToCart = () => {
      cart.addItem(props.product)
    }

    return {
      getImageUrl,
      formatPrice,
      addToCart
    }
  }
}
</script>

<style scoped>
.product-card {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.2s;
}

.product-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.product-image {
  width: 100%;
  height: v-bind('typeof imageHeight === "number" ? imageHeight + "px" : imageHeight');
  overflow: hidden;
  background: #f5f5f5;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 16px;
}

.product-name {
  margin: 0 0 8px 0;
  font-size: 1rem;
  color: #333;
  font-weight: 600;
  line-height: 1.3;
}

.category-chip {
  display: inline-block;
  padding: 4px 8px;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 4px;
  font-size: 0.8rem;
  margin-bottom: 12px;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.price-tag {
  font-size: 1.1rem;
  font-weight: bold;
  color: #333;
}

.stock-info {
  font-size: 0.8rem;
  color: #666;
}

.product-actions {
  display: flex;
  gap: 8px;
}

.btn {
  flex: 1;
  padding: 10px 8px;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: #1976d2;
  color: white;
}

.btn-primary:hover {
  background: #1565c0;
}

.btn-text {
  background: none;
  border: none;
  color: #1976d2;
  padding: 10px 8px;
}

.btn-text:hover {
  text-decoration: underline;
}
</style>