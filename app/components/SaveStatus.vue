<script setup lang="ts">
defineProps<{
  error: string | null;
  success: boolean;
}>();
</script>

<template>
  <div v-if="error" class="save-error">{{ error }}</div>
  <div v-if="success" class="save-success">保存しました</div>
</template>

<style scoped>
.save-error {
  padding: 0.5rem 1rem;
  background-color: rgba(220, 53, 69, 0.1);
  color: #ff6b6b;
  font-size: 0.85rem;
  border-bottom: 1px solid rgba(220, 53, 69, 0.3);
}

.save-success {
  padding: 0.5rem 1rem;
  background-color: rgba(85, 170, 153, 0.1);
  color: #5a9;
  font-size: 0.85rem;
  border-bottom: 1px solid rgba(85, 170, 153, 0.3);
}
</style>


