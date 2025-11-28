<script setup lang="ts">
import { MESSAGES } from '~/constants/messages';

defineEmits<{
  (e: 'create'): void;
}>();
</script>

<template>
  <div class="empty-state-content">
    <h2>{{ MESSAGES.emptyState.editor }}</h2>
    <button 
      @click="$emit('create')" 
      class="empty-state-button"
    >
      {{ MESSAGES.emptyState.createButton }}
    </button>
  </div>
</template>

<style scoped>
.empty-state-content {
  text-align: center;
  color: #999;
}

.empty-state-content h2 {
  font-size: 1.2rem;
  margin-bottom: 1.5rem;
  color: #ccc;
}

.empty-state-button {
  padding: 0.75rem 1.5rem;
  background-color: #5a9;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.empty-state-button:hover {
  background-color: #4a8;
}
</style>


