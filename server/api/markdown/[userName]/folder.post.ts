import { saveFile } from '../../../utils/db-helpers';
import {
  getUserNameParam,
  sendErrorResponse,
  sendSuccessResponse,
  handleApiError,
} from '../../../utils/api-helpers';

const FOLDER_MARKER = '.folder';

function createFolderPath(parentPath: string | null, folderName: string): string {
  const normalizedParent = parentPath ? `${parentPath}/` : '';
  return `${normalizedParent}${folderName}/${FOLDER_MARKER}`;
}

export default defineEventHandler(async (event) => {
  try {
    const userName = getUserNameParam(event);
    if (!userName) {
      return sendErrorResponse(event, 400, 'UserName is not defined');
    }

    const body = await readBody(event);
    const { folderName, parentPath } = body;

    if (!folderName || typeof folderName !== 'string') {
      return sendErrorResponse(event, 400, 'Folder name is required');
    }

    const folderPath = createFolderPath(parentPath || null, folderName);
    await saveFile(userName, folderPath, '');
    
    return sendSuccessResponse();
  } catch (error: any) {
    return handleApiError(event, error, 'Failed to create folder');
  }
});

