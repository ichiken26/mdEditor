import { ref, onMounted, onUnmounted } from 'vue';

export function useDragAndDrop(
  onDrop: (files: File[]) => void,
  acceptTypes?: string[]
) {
  const isDragging = ref(false);
  const dragCounter = ref(0);

  function handleDragEnter(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.value++;
    if (e.dataTransfer?.items && e.dataTransfer.items.length > 0) {
      isDragging.value = true;
    }
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.value--;
    if (dragCounter.value === 0) {
      isDragging.value = false;
    }
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    isDragging.value = false;
    dragCounter.value = 0;

    const files = Array.from(e.dataTransfer?.files || []);
    
    if (acceptTypes && acceptTypes.length > 0) {
      const filteredFiles = files.filter(file => {
        const extension = '.' + file.name.split('.').pop()?.toLowerCase();
        return acceptTypes.some(type => file.type.includes(type) || extension === type);
      });
      if (filteredFiles.length > 0) {
        onDrop(filteredFiles);
      }
    } else {
      onDrop(files);
    }
  }

  function setupDragAndDrop(element: HTMLElement) {
    element.addEventListener('dragenter', handleDragEnter);
    element.addEventListener('dragleave', handleDragLeave);
    element.addEventListener('dragover', handleDragOver);
    element.addEventListener('drop', handleDrop);
  }

  function cleanupDragAndDrop(element: HTMLElement) {
    element.removeEventListener('dragenter', handleDragEnter);
    element.removeEventListener('dragleave', handleDragLeave);
    element.removeEventListener('dragover', handleDragOver);
    element.removeEventListener('drop', handleDrop);
  }

  return {
    isDragging,
    setupDragAndDrop,
    cleanupDragAndDrop,
  };
}


