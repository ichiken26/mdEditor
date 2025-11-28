import { getFile } from '../../../utils/db-helpers';
import {
  getUserNameParam,
  getFilePathParam,
  sendErrorResponse,
  handleApiError,
} from '../../../utils/api-helpers';

export default defineEventHandler(async (event) => {
  const userName = getUserNameParam(event);
  const filePath = getFilePathParam(event, 'slug');

  if (!userName || !filePath) {
    return sendErrorResponse(event, 400, 'パラメータが不足しています');
  }

  try {
    const file = await getFile(userName, filePath);
    if (!file) {
      return sendErrorResponse(event, 404, `File 「${filePath}」 not found`);
    }
    return file.content;
  } catch (error: any) {
    return handleApiError(event, error, 'Failed to read file');
  }
});