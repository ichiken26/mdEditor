<script setup lang="ts">
import { ref, watch, type Ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '~/composables/useAuth';
import { useFileManager } from '~/composables/useFileManager';
import { useKeyboardShortcuts } from '~/composables/useKeyboardShortcuts';
import { useFileUpload } from '~/composables/uploadFile';
import { API_ENDPOINTS } from '~/constants/api';
import { makeFileTree } from '~/composables/makeFileTree';
import ContextMenu from '~/components/ContextMenu.vue';
import FileTreeItem from '~/components/FileTreeItem.vue';

const props = defineProps<{
  userName: string;
  selectedFile?: string | null;
}>();

const emit = defineEmits<{
  (e: 'select', fileName: string): void;
}>();

const { data: md_path, pending, refresh: refreshFileList } = await useFetch<string[]>(API_ENDPOINTS.getFileList(props.userName));
const { fileTree } = makeFileTree(md_path as Ref<string[] | null>);

defineExpose({
  refresh: refreshFileList
});

const openFolders = ref<Record<string, boolean>>({});
const contextMenu = ref<{ x: number; y: number; item: any } | null>(null);
const selectedItem = ref<{ path: string; type: 'file' | 'folder' } | null>(null);

const fileManager = useFileManager(props.userName, refreshFileList);

function toggleFolder(path: string) {
  openFolders.value[path] = !openFolders.value[path];
}

function selectFile(fileName: string) {
  emit('select', fileName);
  selectedItem.value = { path: fileName, type: 'file' };
}

async function handleDrop(event: DragEvent, targetPath: string) {
  const draggedPath = event.dataTransfer?.getData('text/plain');
  if (!draggedPath || draggedPath === targetPath) {
    return;
  }

  const draggedItem = findItemByPath(fileTree.value, draggedPath);
  if (!draggedItem) {
    return;
  }

  const targetName = targetPath ? targetPath.split('/').pop() : 'ルート';
  
  if (confirm(`「${draggedItem.name}」を「${targetName}」に移動しますか？`)) {
    try {
      const { error } = await useFetch(API_ENDPOINTS.move(props.userName), {
        method: 'POST',
        body: {
          oldPath: draggedPath,
          newParentPath: targetPath || null,
          isFolder: draggedItem.type === 'folder',
        },
      });

      if (error.value) {
        alert(error.value.message || '移動に失敗しました');
        return;
      }

      refreshFileList();
      
      if (draggedPath === props.selectedFile) {
        const newPath = targetPath ? `${targetPath}/${draggedItem.name}` : draggedItem.name;
        emit('select', newPath);
      }
    } catch (err: any) {
      alert(err.message || '移動に失敗しました');
    }
  }
}

function findItemByPath(items: any[], path: string): any | null {
  for (const item of items) {
    if (item.path === path) {
      return item;
    }
    if (item.children) {
      const found = findItemByPath(item.children, path);
      if (found) return found;
    }
  }
  return null;
}

function handleContextMenu(event: MouseEvent, item: any) {
  event.preventDefault();
  contextMenu.value = {
    x: event.clientX,
    y: event.clientY,
    item,
  };
  selectedItem.value = { path: item.path, type: item.type };
}

function closeContextMenu() {
  contextMenu.value = null;
}

async function handleContextAction(action: string) {
  if (!selectedItem.value) return;

  const { path, type } = selectedItem.value;
  const isFolder = type === 'folder';
  const parentPath = path.includes('/') ? path.split('/').slice(0, -1).join('/') : null;

  switch (action) {
    case 'new-file':
      await fileManager.createFile(parentPath);
      break;
    case 'new-folder':
      await fileManager.createFolder(parentPath);
      break;
    case 'rename':
      await fileManager.renameItem(path, isFolder);
      break;
    case 'delete':
      await fileManager.deleteItem(path, isFolder);
      if (selectedItem.value.path === props.selectedFile) {
        emit('select', '');
      }
      break;
  }

  closeContextMenu();
}

const uploadUrl = API_ENDPOINTS.uploadFile(props.userName);
const { openFileDialog, isUploading, uploadError } = useFileUpload(uploadUrl);

watch(isUploading, (uploading) => {
  if (!uploading && !uploadError.value) {
    refreshFileList();
  }
});

useKeyboardShortcuts({
  'ctrl+n': (e) => {
    e.preventDefault();
    fileManager.createFile();
  },
  'f2': (e) => {
    e.preventDefault();
    if (selectedItem.value) {
      fileManager.renameItem(selectedItem.value.path, selectedItem.value.type === 'folder');
    }
  },
  'delete': (e) => {
    if (selectedItem.value && !contextMenu.value) {
      e.preventDefault();
      fileManager.deleteItem(selectedItem.value.path, selectedItem.value.type === 'folder');
      if (selectedItem.value.path === props.selectedFile) {
        emit('select', '');
      }
    }
  },
});

const router = useRouter();
const { logout } = useAuth();

function handleLogout() {
  logout();
  router.push('/');
}
</script>
<template>
  <div class="file-explorer">
    <div class="upload-button">
      <button @click="openFileDialog" :disabled="isUploading">
        ファイルアップロード
      </button>
      <span v-if="isUploading">アップロード中...</span>
      <span v-if="uploadError" class="error">{{ uploadError }}</span>
    </div>

    <div class="header">ファイル一覧</div>
    <div v-if="pending">読み込み中...</div>
    <div v-else>
      <FileTreeItem
        v-for="item in fileTree"
        :key="item.path"
        :item="item"
        :depth="0"
        :open-folders="openFolders"
        :selected-file="props.selectedFile"
        @toggle-folder="toggleFolder"
        @select-file="selectFile"
        @context-menu="handleContextMenu"
        @drop="handleDrop"
      />
    </div>

    <ContextMenu
      v-if="contextMenu"
      :x="contextMenu.x"
      :y="contextMenu.y"
      :is-file="contextMenu.item.type === 'file'"
      :is-folder="contextMenu.item.type === 'folder'"
      @new-file="handleContextAction('new-file')"
      @new-folder="handleContextAction('new-folder')"
      @rename="handleContextAction('rename')"
      @delete="handleContextAction('delete')"
      @close="closeContextMenu"
    />
  </div>
</template>

<style scoped>
/* style部分も変更なし！ */
.file-explorer {
  color: #ccc;
  font-family: sans-serif;
  font-size: 14px;
}
.header {
  padding: 10px;
  font-weight: bold;
  color: #888;
  text-transform: uppercase;
  font-size: 11px;
}
.upload-button {
  margin-top: 20px;
  padding-top: 10px;
  border-top: 1px solid #333;
}

.upload-button button {
  width: 100%;
  padding: 8px;
  background-color: #3a3d41;
  color: #ccc;
  border: 1px solid #555;
  border-radius: 4px;
  cursor: pointer;
}

.upload-button button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: red;
  font-size: 12px;
  margin-top: 5px;
}

.file-tree-item {
  padding: 5px 10px;
  cursor: pointer;
}

.file-tree-item:hover {
  background-color: #f0f0f0;
}

.file-tree-item.selected {
  background-color: #d0e0f0;
}

.file-tree-item .folder-icon {
  margin-right: 5px;
}

.file-tree-item .file-icon {
  margin-right: 5px;
}

.file-tree-item .folder-name {
  font-weight: bold;
}

.file-tree-item .file-name {
  color: #333;
}

.file-tree-item .file-name:hover {
  text-decoration: underline;
} 
</style>