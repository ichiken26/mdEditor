// アプリケーション内で使用するメッセージの定数
export const MESSAGES = {
  file: {
    notSelected: 'ファイルが選択されていません',
    saveSuccess: '保存しました',
    saveFailed: '保存に失敗しました',
    deleteConfirm: (fileName: string) => `「${fileName}」を削除してもよろしいですか？`,
    deleteFailed: '削除に失敗しました',
    newFilePrompt: '新しいファイル名を入力してください（例: newfile.md）:',
  },
  emptyState: {
    editor: 'ファイルを選択するか、新規ファイルを作成してください',
    preview: 'プレビューはファイル選択後に表示されます',
    createButton: '📄 新規ファイルを作成',
  },
  toolbar: {
    new: '📄 新規',
    save: '💾 保存',
    saving: '保存中...',
    delete: '🗑️ 削除',
    newFileTitle: '新規ファイル',
    saveTitle: '保存 (Ctrl+S)',
    deleteTitle: '削除',
  },
} as const;


