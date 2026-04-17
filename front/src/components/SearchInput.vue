<template>
  <div class="search-wrap" :class="{ 'search-focused': isFocused }">
    <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="8"/>
      <path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
    </svg>
    <input 
      v-model="internalValue"
      type="text"
      class="search-input"
      :placeholder="placeholder"
      @focus="isFocused = true"
      @blur="isFocused = false"
    />
    <button 
      v-if="internalValue" 
      class="search-clear" 
      @click="clear"
      type="button"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/>
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: 'Поиск...'
  }
})

const emit = defineEmits(['update:modelValue', 'clear'])

const isFocused = ref(false)

const internalValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

function clear() {
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<style scoped>
.search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  background: #18181f;
  border: 1px solid #2a2a35;
  border-radius: 10px;
  padding: 0 12px;
  gap: 8px;
  color: #5a5a70;
  transition: border-color 0.2s, color 0.2s;
}

.search-wrap:focus-within,
.search-focused {
  border-color: #7C6AF5;
  color: #9b8af8;
}

.search-icon {
  flex-shrink: 0;
  pointer-events: none;
}

.search-input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: #d0d0de;
  font-size: 13px;
  padding: 9px 0;
  min-width: 0;
  font-family: inherit;
}

.search-input::placeholder {
  color: #5a5a70;
}

.search-clear {
  background: none;
  border: none;
  cursor: pointer;
  color: #5a5a70;
  padding: 2px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  transition: color 0.2s;
}

.search-clear:hover {
  color: #f0727a;
}
</style>