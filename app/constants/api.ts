// APIエンドポイントの定数
export const API_ENDPOINTS = {
  getFileList: (userName: string) => `/api/markdown/${userName}`,
  getFile: (userName: string, filePath: string) => `/api/markdown/${userName}/${filePath}`,
  saveFile: (userName: string) => `/api/markdown/${userName}/upload/saveFile`,
  uploadFile: (userName: string) => `/api/markdown/${userName}/upload/uploadFile`,
  deleteFile: (userName: string, filePath: string) => `/api/markdown/${userName}/delete/${filePath}`,
  createFolder: (userName: string) => `/api/markdown/${userName}/folder`,
  rename: (userName: string) => `/api/markdown/${userName}/rename`,
  move: (userName: string) => `/api/markdown/${userName}/move`,
} as const;

