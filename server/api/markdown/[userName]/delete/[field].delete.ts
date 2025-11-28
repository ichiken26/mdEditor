import { deleteFile } from '../../../../utils/db-helpers';
import {
  getUserNameParam,
  getFilePathParam,
  sendErrorResponse,
  sendSuccessResponse,
  handleApiError,
} from '../../../../utils/api-helpers';

export default defineEventHandler(async (event) => {
  const userName = getUserNameParam(event);
  const filePath = getFilePathParam(event, 'field');

  if (!userName || !filePath) {
    return sendErrorResponse(event, 400, 'UserName or filePath is not defined');
  }

  try {
    await deleteFile(userName, filePath);
    return sendSuccessResponse();
  } catch (error: any) {
    return handleApiError(event, error, 'Failed to delete file');
  }
});

