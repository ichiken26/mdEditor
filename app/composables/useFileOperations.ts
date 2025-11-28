import { ref } from 'vue';
import { API_ENDPOINTS } from '~/constants/api';
import { MESSAGES } from '~/constants/messages';
import { normalizeFileName, isValidFileName } from '~/utils/fileUtils';

const SUCCESS_MESSAGE_DURATION = 2000;

interface SaveFileParams {
  userName: string;
  filePath: string;
  content: string;
}

function createSaveRequestBody(params: SaveFileParams) {
  return {
    userName: params.userName,
    filePath: params.filePath,
    markdownText: params.content,
  };
}

function handleApiError(error: any, defaultMessage: string): string {
  return error?.message || defaultMessage;
}

function clearSuccessMessage(saveSuccess: { value: boolean }) {
  setTimeout(() => {
    saveSuccess.value = false;
  }, SUCCESS_MESSAGE_DURATION);
}

export function useFileOperations(userName: string, refreshFileList?: () => void) {
  const isSaving = ref(false);
  const saveError = ref<string | null>(null);
  const saveSuccess = ref(false);

  async function saveFile(filePath: string, content: string): Promise<boolean> {
    if (!isValidFileName(filePath)) {
      saveError.value = MESSAGES.file.notSelected;
      return false;
    }

    isSaving.value = true;
    saveError.value = null;
    saveSuccess.value = false;

    try {
      const { error } = await useFetch(API_ENDPOINTS.saveFile(userName), {
        method: 'POST',
        body: createSaveRequestBody({ userName, filePath, content }),
      });

      if (error.value) {
        throw new Error(handleApiError(error.value, MESSAGES.file.saveFailed));
      }

      saveSuccess.value = true;
      refreshFileList?.();
      clearSuccessMessage(saveSuccess);

      return true;
    } catch (err: any) {
      saveError.value = handleApiError(err, MESSAGES.file.saveFailed);
      return false;
    } finally {
      isSaving.value = false;
    }
  }

  async function deleteFile(filePath: string): Promise<boolean> {
    if (!isValidFileName(filePath)) {
      return false;
    }

    if (!confirm(MESSAGES.file.deleteConfirm(filePath))) {
      return false;
    }

    try {
      const { error } = await useFetch(API_ENDPOINTS.deleteFile(userName, filePath), {
        method: 'DELETE',
      });

      if (error.value) {
        throw new Error(handleApiError(error.value, MESSAGES.file.deleteFailed));
      }

      refreshFileList?.();
      return true;
    } catch (err: any) {
      alert(handleApiError(err, MESSAGES.file.deleteFailed));
      return false;
    }
  }

  function getNewFileName(): string | null {
    const fileName = prompt(MESSAGES.file.newFilePrompt);
    if (!fileName || !isValidFileName(fileName)) {
      return null;
    }
    return normalizeFileName(fileName);
  }

  return {
    isSaving,
    saveError,
    saveSuccess,
    saveFile,
    deleteFile,
    getNewFileName,
  };
}

