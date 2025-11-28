<script setup lang="ts">
import { useRoute } from '#imports';
import { ref } from 'vue';
import SideNav from '~/components/SideNav.vue';
import TextField from '~/components/TextField.vue';
import EditorToolbar from '~/components/EditorToolbar.vue';
import SaveStatus from '~/components/SaveStatus.vue';
import EmptyState from '~/components/EmptyState.vue';
import { useFileOperations } from '~/composables/useFileOperations';
import { useFileContent } from '~/composables/useFileContent';
import { useKeyboardShortcuts } from '~/composables/useKeyboardShortcuts';
import { MESSAGES } from '~/constants/messages';
import type { SideNavInstance } from '~/types/components';

const route = useRoute();
const userName = route.params.userName as string;

const sideNavRef = ref<SideNavInstance | null>(null);
const selectedFile = ref<string | null>(null);
const editorScrollRatio = ref(0);

function refreshFileList() {
  sideNavRef.value?.refresh();
}

// ファイル操作のコンポーザブル
const {
  isSaving,
  saveError,
  saveSuccess,
  saveFile,
  deleteFile,
  getNewFileName,
} = useFileOperations(userName, refreshFileList);

// ファイル内容のコンポーザブル
const {
  content: markdownText,
  watchFileSelection,
  clearContent,
} = useFileContent(userName);

// ファイル選択を監視
watchFileSelection(selectedFile);

// ファイル選択ハンドラ
function handleFileSelect(fileName: string) {
  selectedFile.value = fileName;
}

// ファイル保存ハンドラ
async function handleSave() {
  if (!selectedFile.value) {
    return;
  }
  await saveFile(selectedFile.value, markdownText.value);
}

// 新規ファイル作成ハンドラ
async function handleNewFile() {
  const fileName = getNewFileName();
  if (!fileName) {
    return;
  }
  
  selectedFile.value = fileName;
  clearContent();
  await handleSave();
}

// ファイル削除ハンドラ
async function handleDelete() {
  if (!selectedFile.value) {
    return;
  }

  const deleted = await deleteFile(selectedFile.value);
  if (deleted) {
    selectedFile.value = null;
    clearContent();
  }
}

// スクロールイベントハンドラ
function handleEditorScroll(ratio: number) {
  editorScrollRatio.value = ratio;
}

// キーボードショートカット
useKeyboardShortcuts({
  'ctrl+s': (e) => {
    e.preventDefault();
    if (selectedFile.value) {
      handleSave();
    }
  },
});
</script>

<template>
  <main class="editor-layout">
    <div class="side-nav">
      <SideNav 
        ref="sideNavRef"
        :userName="userName" 
        :selectedFile="selectedFile"
        @select="handleFileSelect"
      />
    </div>
    <div v-if="selectedFile" class="text-field">
      <div class="editor-container">
        <EditorToolbar
          :fileName="selectedFile"
          :is-saving="isSaving"
          :can-save="!!selectedFile"
          :can-delete="!!selectedFile"
          @new="handleNewFile"
          @save="handleSave"
          @delete="handleDelete"
        />
        <SaveStatus
          :error="saveError"
          :success="saveSuccess"
        />
        <TextField 
          v-model="markdownText" 
          @scroll-ratio="handleEditorScroll"
        />
      </div>
    </div>
    <div v-else class="empty-state">
      <EmptyState @create="handleNewFile" />
    </div>
    <div v-if="selectedFile" class="preview-field">
      <PreviewField 
        :source="markdownText" 
        :scrollRatio="editorScrollRatio"
      />
    </div>
    <div v-else class="preview-field empty-preview">
      <div class="empty-state-content">
        <p>{{ MESSAGES.emptyState.preview }}</p>
      </div>
    </div>
  </main>
</template>

<style>
.editor-layout {
  display: flex;
  height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}
.side-nav {
  flex: 0 0 250px;
  padding: 1rem;
  background-color: #181818;
  border-right: 1px solid #1F1F1F;
  box-sizing: border-box;
}
.text-field {
  flex: 1;
  padding: 0;
  background-color: #1F1F1F;
  border-right: 3px solid #181818;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #1F1F1F;
  border-right: 3px solid #181818;
}

.empty-preview {
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-preview .empty-state-content {
  text-align: center;
  color: #666;
}

.editor-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.preview-field {
  flex: 1;
  padding: 1rem;
  background-color: #2F2F2F;
  box-sizing: border-box;
  overflow-y: auto;
}
</style>