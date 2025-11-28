// ファイル関連のユーティリティ関数

/**
 * ファイル名を正規化（.md拡張子がない場合は追加）
 */
export function normalizeFileName(fileName: string): string {
  return fileName.endsWith('.md') ? fileName : `${fileName}.md`;
}

/**
 * ファイル名が有効かチェック
 */
export function isValidFileName(fileName: string): boolean {
  return fileName.trim().length > 0;
}


