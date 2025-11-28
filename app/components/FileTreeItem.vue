<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import IconFolder from './IconFolder.vue';
import IconFile from './IconFile.vue';

interface TreeItem {
  name: string;
  path: string;
  type: 'folder' | 'file';
  children?: TreeItem[];
}

const props = defineProps<{
  item: TreeItem;
  depth: number;
  openFolders: Record<string, boolean>;
  selectedFile?: string | null;
}>();

const emit = defineEmits<{
  (e: 'toggleFolder', path: string): void;
  (e: 'selectFile', path: string): void;
  (e: 'contextMenu', event: MouseEvent, item: TreeItem): void;
  (e: 'drop', event: DragEvent, targetPath: string): void;
}>();

const isFolderOpen = computed(() => !!props.openFolders[props.item.path]);
const isSelected = computed(() => props.item.type === 'file' && props.item.path === props.selectedFile);
const itemRef = ref<HTMLElement | null>(null);
const isDragging = ref(false);

function handleItemClick(event: MouseEvent) {
  event.stopPropagation();
  if (props.item.type === 'folder') {
    emit('toggleFolder', props.item.path);
  } else {
    emit('selectFile', props.item.path);
  }
}

function handleContextMenu(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
  emit('contextMenu', event, props.item);
}

function handleDragStart(event: DragEvent) {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', props.item.path);
    isDragging.value = true;
  }
}

function handleDragEnd() {
  isDragging.value = false;
}

function handleDragOver(event: DragEvent) {
  if (props.item.type === 'folder') {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }
}

function handleDrop(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  if (props.item.type === 'folder') {
    emit('drop', event, props.item.path);
  }
}

onMounted(() => {
  if (itemRef.value) {
    itemRef.value.setAttribute('draggable', 'true');
  }
});
</script>

<template>
  <div>
    <div
      ref="itemRef"
      class="tree-item"
      :class="{ 
        dragging: isDragging,
        selected: isSelected,
        'is-folder': item.type === 'folder'
      }"
      @click="handleItemClick"
      @contextmenu="handleContextMenu"
      @dragstart="handleDragStart"
      @dragend="handleDragEnd"
      @dragover="handleDragOver"
      @drop="handleDrop"
      :style="{ paddingLeft: depth * 12 + 8 + 'px' }"
    >
      <IconFolder v-if="item.type === 'folder'" :is-open="isFolderOpen" class="icon" />
      <IconFile v-else class="icon" />
      
      <span class="item-name">{{ item.name }}</span>
    </div>

    <div v-if="item.type === 'folder' && isFolderOpen && item.children">
      <FileTreeItem
        v-for="child in item.children"
        :key="child.path"
        :item="child"
        :depth="depth + 1"
        :open-folders="openFolders"
        :selected-file="selectedFile"
        @toggle-folder="(path) => emit('toggleFolder', path)"
        @select-file="(path) => emit('selectFile', path)"
        @context-menu="(e, item) => emit('contextMenu', e, item)"
        @drop="(e, path) => emit('drop', e, path)"
      />
    </div>
  </div>
</template>

<style scoped>
.tree-item {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  cursor: pointer;
  white-space: nowrap;
  color: #ccc;
  user-select: none;
  transition: background-color 0.15s;
}

.tree-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.tree-item.selected {
  background-color: rgba(85, 170, 153, 0.2);
  color: #5a9;
}

.tree-item.dragging {
  opacity: 0.5;
}

.tree-item[draggable="true"] {
  cursor: move;
}

.icon {
  width: 16px;
  height: 16px;
  margin-right: 6px;
  flex-shrink: 0;
  color: currentColor;
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>