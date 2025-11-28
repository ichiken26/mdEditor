import { ref, watch, type Ref } from 'vue';
import { API_ENDPOINTS } from '~/constants/api';

function fetchFileContent(userName: string, filePath: string): Promise<string> {
  return useFetch<string>(API_ENDPOINTS.getFile(userName, filePath))
    .then(({ data }) => data.value || '')
    .catch((error) => {
      console.error('Failed to load file:', error);
      return '';
    });
}

export function useFileContent(userName: string) {
  const content = ref<string>('');
  const isLoading = ref(false);

  async function loadFile(filePath: string | null) {
    if (!filePath) {
      content.value = '';
      return;
    }

    isLoading.value = true;
    try {
      content.value = await fetchFileContent(userName, filePath);
    } finally {
      isLoading.value = false;
    }
  }

  function watchFileSelection(selectedFile: Ref<string | null>) {
    watch(selectedFile, (filePath) => {
      loadFile(filePath);
    }, { immediate: true });
  }

  function clearContent() {
    content.value = '';
  }

  return {
    content,
    isLoading,
    loadFile,
    watchFileSelection,
    clearContent,
  };
}

