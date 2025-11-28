<script setup lang="ts">
import { MESSAGES } from '~/constants/messages';

defineProps<{
  fileName: string;
  isSaving: boolean;
  canSave: boolean;
  canDelete: boolean;
}>();

defineEmits<{
  (e: 'new'): void;
  (e: 'save'): void;
  (e: 'delete'): void;
}>();
</script>

<template>
  <div class="editor-toolbar">
    <div class="toolbar-left">
      <span class="file-name">{{ fileName }}</span>
    </div>
    <div class="toolbar-right">
      <button 
        @click="$emit('new')" 
        class="toolbar-button new-button"
        title="新規ファイル (Ctrl+N)"
      >
        <span class="icon">+</span>
      </button>
      <button 
        @click="$emit('save')" 
        :disabled="!canSave"
        class="toolbar-button save-button"
        title="保存 (Ctrl+S)"
      >
        <span v-if="isSaving">{{ MESSAGES.toolbar.saving }}</span>
        <span v-else class="icon">💾</span>
      </button>
      <button 
        @click="$emit('delete')" 
        :disabled="!canDelete"
        class="toolbar-button delete-button"
        title="削除 (Del)"
      >
        <span class="icon">🗑️</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.editor-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: #252525;
  border-bottom: 1px solid #333;
}

.toolbar-left {
  flex: 1;
}

.file-name {
  color: #e0e0e0;
  font-size: 0.9rem;
  font-weight: 500;
}

.toolbar-right {
  display: flex;
  gap: 0.5rem;
}

.toolbar-button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.toolbar-button .icon {
  font-size: 1.1rem;
  line-height: 1;
}

.toolbar-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.new-button {
  background-color: #3a3d41;
  color: #ccc;
}

.new-button:hover:not(:disabled) {
  background-color: #4a4d51;
}

.save-button {
  background-color: #5a9;
  color: #fff;
}

.save-button:hover:not(:disabled) {
  background-color: #4a8;
}

.delete-button {
  background-color: #dc3545;
  color: #fff;
}

.delete-button:hover:not(:disabled) {
  background-color: #c82333;
}
</style>

