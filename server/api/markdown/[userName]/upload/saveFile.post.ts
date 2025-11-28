import { saveFile } from '../../../../utils/db-helpers';
import { sendErrorResponse, sendSuccessResponse, handleApiError } from '../../../../utils/api-helpers';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { userName, filePath, markdownText } = body;

    if (!userName || !filePath || typeof markdownText !== 'string') {
      return sendErrorResponse(event, 400, 'less of needed parameters');
    }

    await saveFile(userName, filePath, markdownText);
    return sendSuccessResponse();
  } catch (error: any) {
    return handleApiError(event, error, 'Internal server error');
  }
});