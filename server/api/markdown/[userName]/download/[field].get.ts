import { getFile } from '../../../../utils/db-helpers';
import {
  getUserNameParam,
  getFilePathParam,
  sendErrorResponse,
  setMarkdownDownloadHeaders,
  handleApiError,
} from '../../../../utils/api-helpers';

function extractFileName(filePath: string): string {
  return filePath.split('/').pop() || filePath;
}

export default defineEventHandler(async (event) => {
  const userName = getUserNameParam(event);
  const filePath = getFilePathParam(event, 'field');

  if (!userName || !filePath) {
    return sendErrorResponse(event, 400, 'UserName or filePath is not defined');
  }

  try {
    const file = await getFile(userName, filePath);
    if (!file) {
      return sendErrorResponse(event, 404, `File 「${filePath}」 not found`);
    }

    const fileName = extractFileName(filePath);
    setMarkdownDownloadHeaders(event, fileName);
    return file.content;
  } catch (error: any) {
    return handleApiError(event, error, 'Failed to download file');
  }
});