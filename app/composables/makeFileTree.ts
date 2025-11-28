import {computed, type Ref } from 'vue';

// ファイルツリーの描くアイテムの型定義
// composablesとcomponentsの両方で使用されるため、共通の型として定義
export interface TreeItem {
    name: string;
    path: string;
    type: 'folder' | 'file';
    children?: TreeItem[];
}

function createTreeItem(parts: string[], index: number): TreeItem {
  const isLastPart = index === parts.length - 1;
  const part = parts[index];
  if (!part) {
    throw new Error(`Invalid path part at index ${index}`);
  }
  return {
    name: part,
    path: parts.slice(0, index + 1).join('/'),
    type: isLastPart ? 'file' : 'folder',
    children: isLastPart ? undefined : [],
  };
}

function findOrCreateNode(currentLevel: TreeItem[], part: string, parts: string[], index: number): TreeItem[] {
  const isLastPart = index === parts.length - 1;
  const expectedType = isLastPart ? 'file' : 'folder';
  
  // 同じ名前で同じ型のノードを探す
  const existingItem = currentLevel.find(node => node.name === part && node.type === expectedType);
  if (existingItem) {
    // 既存のノードが見つかった場合、childrenを返す（なければ空配列を設定）
    if (existingItem.type === 'folder' && !existingItem.children) {
      existingItem.children = [];
    }
    return existingItem.children || [];
  }

  // 新しいノードを作成
  const newNode = createTreeItem(parts, index);
  currentLevel.push(newNode);
  // フォルダの場合は空配列を設定
  if (newNode.type === 'folder' && !newNode.children) {
    newNode.children = [];
  }
  return newNode.children || [];
}

export function makeFileTree(paths: Ref<string[] | null>) {
  const fileTree = computed((): TreeItem[] => {
    if (!paths.value) {
      return [];
    }

    const root: { children: TreeItem[] } = { children: [] };

    paths.value.forEach(path => {
      const parts = path.split('/');
      let currentLevel = root.children;

      parts.forEach((part, index) => {
        currentLevel = findOrCreateNode(currentLevel, part, parts, index);
      });
    });

    return root.children;
  });

  return { fileTree };
}