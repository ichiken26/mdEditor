import { ref, onUnmounted } from 'vue';

function createFileInput(multiple: boolean = false): HTMLInputElement | null {
  if (!process.client) {
    return null;
  }

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.multiple = multiple;
  fileInput.webkitdirectory = false; // デフォルトはファイルのみ
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);
  return fileInput;
}

function createFolderInput(): HTMLInputElement | null {
  if (!process.client) {
    return null;
  }

  const folderInput = document.createElement('input');
  folderInput.type = 'file';
  folderInput.webkitdirectory = true; // フォルダ選択を有効化
  folderInput.multiple = true;
  folderInput.style.display = 'none';
  document.body.appendChild(folderInput);
  return folderInput;
}

function resetFileInput(fileInput: HTMLInputElement | null) {
  if (fileInput) {
    fileInput.value = '';
  }
}

export function useFileUpload(uploadUrl: string) {
  const isUploading = ref(false);
  const uploadError = ref<string | null>(null);
  const fileInput = createFileInput();
  const folderInput = createFolderInput();

  async function uploadFile(file: File, relativePath: string = '') {
    isUploading.value = true;
    uploadError.value = null;

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (relativePath) {
        formData.append('relativePath', relativePath);
      }

      const { error } = await useFetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      if (error.value) {
        throw error.value;
      }
    } catch (error: any) {
      uploadError.value = `failed to upload file: ${error.message}`;
    } finally {
      isUploading.value = false;
    }
  }

  async function uploadFolder(files: FileList) {
    isUploading.value = true;
    uploadError.value = null;

    try {
      const uploadPromises: Promise<void>[] = [];
      
      for (const file of Array.from(files)) {
        // webkitRelativePathから相対パスを取得
        // 例: "folder1/subfolder/file.md" -> "folder1/subfolder"
        const webkitRelativePath = (file as any).webkitRelativePath || file.name;
        const pathParts = webkitRelativePath.split('/');
        const relativePath = pathParts.length > 1 
          ? pathParts.slice(0, -1).join('/')
          : '';
        
        uploadPromises.push(uploadFile(file, relativePath));
      }

      await Promise.all(uploadPromises);
    } catch (error: any) {
      uploadError.value = `failed to upload folder: ${error.message}`;
    } finally {
      isUploading.value = false;
      resetFileInput(folderInput);
    }
  }

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      uploadFile(file);
      resetFileInput(fileInput);
    }
  }

  function handleFolderSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    const files = target.files;
    if (files && files.length > 0) {
      uploadFolder(files);
    }
  }

  if (fileInput) {
    fileInput.addEventListener('change', handleFileSelect);
  }

  if (folderInput) {
    folderInput.addEventListener('change', handleFolderSelect);
  }

  onUnmounted(() => {
    if (fileInput) {
      fileInput.removeEventListener('change', handleFileSelect);
      fileInput.remove();
    }
    if (folderInput) {
      folderInput.removeEventListener('change', handleFolderSelect);
      folderInput.remove();
    }
  });

  function openFileDialog() {
    fileInput?.click();
  }

  function openFolderDialog() {
    folderInput?.click();
  }

  return {
    isUploading,
    uploadError,
    openFileDialog,
    openFolderDialog,
  };
}