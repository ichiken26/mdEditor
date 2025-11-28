<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps<{
  x: number;
  y: number;
  isFile: boolean;
  isFolder: boolean;
}>();

const emit = defineEmits<{
  (e: 'new-file'): void;
  (e: 'new-folder'): void;
  (e: 'rename'): void;
  (e: 'delete'): void;
  (e: 'close'): void;
}>();

const menuRef = ref<HTMLElement | null>(null);

function handleClickOutside(event: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(event.target as Node)) {
    emit('close');
  }
}

function handleAction(action: string) {
  emit(action as any);
  emit('close');
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  document.addEventListener('contextmenu', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('contextmenu', handleClickOutside);
});
</script>

<template>
  <div
    ref="menuRef"
    class="context-menu"
    :style="{ left: `${props.x}px`, top: `${props.y}px` }"
    @click.stop
  >
    <div class="menu-item" @click="handleAction('new-file')">
      <span class="menu-icon">+</span>
      <span>新規ファイル</span>
      <span class="shortcut">Ctrl+N</span>
    </div>
    <div class="menu-item" @click="handleAction('new-folder')">
      <span class="menu-icon">📁</span>
      <span>新規フォルダ</span>
    </div>
    <div v-if="isFile || isFolder" class="menu-divider"></div>
    <div v-if="isFile || isFolder" class="menu-item" @click="handleAction('rename')">
      <span class="menu-icon">✏️</span>
      <span>名前の変更</span>
      <span class="shortcut">F2</span>
    </div>
    <div v-if="isFile || isFolder" class="menu-item danger" @click="handleAction('delete')">
      <span class="menu-icon">🗑️</span>
      <span>削除</span>
      <span class="shortcut">Del</span>
    </div>
  </div>
</template>

<style scoped>
.context-menu {
  position: fixed;
  background-color: #2d2d2d;
  border: 1px solid #444;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  padding: 4px 0;
  min-width: 200px;
  z-index: 1000;
  font-size: 13px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  cursor: pointer;
  color: #e0e0e0;
  transition: background-color 0.15s;
}

.menu-item:hover {
  background-color: #3a3a3a;
}

.menu-item.danger {
  color: #ff6b6b;
}

.menu-item.danger:hover {
  background-color: rgba(255, 107, 107, 0.1);
}

.menu-icon {
  margin-right: 8px;
  width: 20px;
  text-align: center;
}

.shortcut {
  margin-left: auto;
  color: #888;
  font-size: 11px;
}

.menu-divider {
  height: 1px;
  background-color: #444;
  margin: 4px 0;
}
</style>

