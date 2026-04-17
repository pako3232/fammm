<template>
  <div class="not-found-page">
    <div class="not-found-content">
      <div class="error-icon">⚠️</div>
      <h1 class="error-code">404</h1>
      <h2 class="error-title">Страница не найдена</h2>
      <p class="error-message">Извините, но страница, которую вы ищете, не существует.</p>
      
      <button class="btn btn-primary" @click="$router.push('/')">
        Вернуться на главную
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFound'
}
</script>

<style scoped>
.not-found-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 48px 16px;
}

.not-found-content {
  text-align: center;
  max-width: 500px;
}

.error-icon {
  font-size: 5rem;
  margin-bottom: 16px;
}

.error-code {
  margin: 0 0 8px 0;
  font-size: 5rem;
  font-weight: bold;
  color: #e0e0e0;
  line-height: 1;
}

.error-title {
  margin: 0 0 16px 0;
  font-size: 1.5rem;
  color: #333;
}

.error-message {
  margin: 0 0 32px 0;
  color: #666;
  font-size: 1rem;
  line-height: 1.5;
}

.btn {
  padding: 12px 32px;
  border-radius: 4px;
  font-size: 1rem;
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
</style>