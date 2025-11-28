import { onMounted, onUnmounted } from 'vue';

function buildKeyCombo(e: KeyboardEvent): string {
  const parts: string[] = [];
  
  if (e.ctrlKey) parts.push('ctrl');
  if (e.shiftKey) parts.push('shift');
  if (e.altKey) parts.push('alt');
  if (e.metaKey) parts.push('meta');
  
  const key = e.key.toLowerCase();
  if (key !== 'control' && key !== 'shift' && key !== 'alt' && key !== 'meta') {
    parts.push(key);
  }
  
  return parts.join('+');
}

export function useKeyboardShortcuts(handlers: Record<string, (e: KeyboardEvent) => void>) {
  function handleKeyDown(e: KeyboardEvent) {
    const keyCombo = buildKeyCombo(e);
    
    const handler = handlers[keyCombo];
    if (handler) {
      e.preventDefault();
      e.stopPropagation();
      handler(e);
      return;
    }
    
    // フォールバック: 修飾キーなしのキー
    if (!e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey) {
      const handler = handlers[e.key.toLowerCase()];
      if (handler) {
        e.preventDefault();
        e.stopPropagation();
        handler(e);
      }
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeyDown, true); // capture phaseで処理
  });

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeyDown, true);
  });
}

