import { ref } from 'vue';
import { API_ENDPOINTS } from '~/constants/api';
import { MESSAGES } from '~/constants/messages';
import { normalizeFileName, isValidFileName } from '~/utils/fileUtils';

export function useFileManager(userName: string, refreshFileList?: () => void) {
  const isProcessing = ref(false);
  const error = ref<string | null>(null);

  async function createFile(parentPath: string | null = null): Promise<string | null> {
    const fileName = prompt(MESSAGES.file.newFilePrompt);
    if (!fileName || !isValidFileName(fileName)) {
      return null;
    }

    const normalizedFileName = normalizeFileName(fileName);
    const filePath = parentPath ? `${parentPath}/${normalizedFileName}` : normalizedFileName;

    isProcessing.value = true;
    error.value = null;

    try {
      const { error: fetchError } = await useFetch(API_ENDPOINTS.saveFile(userName), {
        method: 'POST',
        body: {
          userName,
          filePath,
          markdownText: '',
        },
      });

      if (fetchError.value) {
        throw new Error(fetchError.value.message || MESSAGES.file.saveFailed);
      }

      refreshFileList?.();
      return filePath;
    } catch (err: any) {
      error.value = err.message || MESSAGES.file.saveFailed;
      return null;
    } finally {
      isProcessing.value = false;
    }
  }

  async function createFolder(parentPath: string | null = null): Promise<boolean> {
    const folderName = prompt('フォルダ名を入力してください:');
    if (!folderName || !folderName.trim()) {
      return false;
    }

    isProcessing.value = true;
    error.value = null;

    try {
      const { error: fetchError } = await useFetch(API_ENDPOINTS.createFolder(userName), {
        method: 'POST',
        body: {
          folderName: folderName.trim(),
          parentPath,
        },
      });

      if (fetchError.value) {
        throw new Error(fetchError.value.message || 'フォルダの作成に失敗しました');
      }

      refreshFileList?.();
      return true;
    } catch (err: any) {
      error.value = err.message || 'フォルダの作成に失敗しました';
      return false;
    } finally {
      isProcessing.value = false;
    }
  }

  async function renameItem(itemPath: string, isFolder: boolean): Promise<boolean> {
    const currentName = itemPath.split('/').pop() || itemPath;
    const newName = prompt('新しい名前を入力してください:', currentName);
    if (!newName || !newName.trim()) {
      return false;
    }

    isProcessing.value = true;
    error.value = null;

    try {
      const { error: fetchError } = await useFetch(API_ENDPOINTS.rename(userName), {
        method: 'POST',
        body: {
          oldPath: itemPath,
          newName: newName.trim(),
          isFolder,
        },
      });

      if (fetchError.value) {
        throw new Error(fetchError.value.message || '名前の変更に失敗しました');
      }

      refreshFileList?.();
      return true;
    } catch (err: any) {
      error.value = err.message || '名前の変更に失敗しました';
      return false;
    } finally {
      isProcessing.value = false;
    }
  }

  async function deleteItem(itemPath: string, isFolder: boolean): Promise<boolean> {
    const itemName = itemPath.split('/').pop() || itemPath;
    const confirmMessage = isFolder
      ? `フォルダ「${itemName}」とその中のすべてのファイルを削除してもよろしいですか？`
      : MESSAGES.file.deleteConfirm(itemName);

    if (!confirm(confirmMessage)) {
      return false;
    }

    isProcessing.value = true;
    error.value = null;

    try {
      if (isFolder) {
        const { data: allFiles } = await useFetch<string[]>(API_ENDPOINTS.getFileList(userName));
        const filesToDelete = allFiles.value?.filter(path => path.startsWith(`${itemPath}/`)) || [];
        
        for (const filePath of filesToDelete) {
          const { error: fetchError } = await useFetch(API_ENDPOINTS.deleteFile(userName, filePath), {
            method: 'DELETE',
          });
          if (fetchError.value) {
            throw new Error(fetchError.value.message || '削除に失敗しました');
          }
        }
      } else {
        const { error: fetchError } = await useFetch(API_ENDPOINTS.deleteFile(userName, itemPath), {
          method: 'DELETE',
        });
        if (fetchError.value) {
          throw new Error(fetchError.value.message || MESSAGES.file.deleteFailed);
        }
      }

      refreshFileList?.();
      return true;
    } catch (err: any) {
      error.value = err.message || MESSAGES.file.deleteFailed;
      alert(error.value);
      return false;
    } finally {
      isProcessing.value = false;
    }
  }

  return {
    isProcessing,
    error,
    createFile,
    createFolder,
    renameItem,
    deleteItem,
  };
}


