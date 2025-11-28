import { saveFile, getFile } from '../../../../utils/db-helpers';
import {
  getUserNameParam,
  sendErrorResponse,
  sendSuccessResponse,
  handleApiError,
} from '../../../../utils/api-helpers';

const DEFAULT_UPLOAD_FILENAME = 'uploaded_file.md';
const FOLDER_MARKER = '.folder';

function extractFileFromFormData(formData: any[]) {
  return formData?.find(part => part.name === 'file');
}

function extractRelativePathFromFormData(formData: any[]): string | null {
  const relativePathPart = formData?.find(part => part.name === 'relativePath');
  return relativePathPart ? relativePathPart.data.toString('utf-8') : null;
}

function buildFilePath(relativePath: string | null, fileName: string): string {
  if (relativePath) {
    return `${relativePath}/${fileName}`;
  }
  return fileName;
}

async function ensureFolderExists(userName: string, folderPath: string) {
  if (!folderPath) return;
  
  const parts = folderPath.split('/');
  let currentPath = '';
  
  for (const part of parts) {
    currentPath = currentPath ? `${currentPath}/${part}` : part;
    const folderMarkerPath = `${currentPath}/${FOLDER_MARKER}`;
    const existingFile = await getFile(userName, folderMarkerPath);
    if (!existingFile) {
      await saveFile(userName, folderMarkerPath, '');
    }
  }
}

export default defineEventHandler(async (event) => {
  try {
    const userName = getUserNameParam(event);
    if (!userName) {
      return sendErrorResponse(event, 400, 'UserName is not defined');
    }

    const formData = await readMultipartFormData(event);
    const fileData = extractFileFromFormData(formData);
    const relativePath = extractRelativePathFromFormData(formData);

    if (!fileData || !fileData.data.length) {
      return sendErrorResponse(event, 400, 'ファイルが見つかりません');
    }

    const fileName = fileData.filename || DEFAULT_UPLOAD_FILENAME;
    const content = fileData.data.toString('utf-8');
    const filePath = buildFilePath(relativePath, fileName);

    // フォルダ内のファイルの場合、フォルダマーカーを確保
    if (relativePath) {
      await ensureFolderExists(userName, relativePath);
    }

    await saveFile(userName, filePath, content);
    return sendSuccessResponse();
  } catch (error: any) {
    return handleApiError(event, error, 'Internal server error');
  }
});
