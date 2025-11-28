import { getUserFiles } from '../../utils/db-helpers';
import {
  getUserNameParam,
  sendErrorResponse,
  setJsonHeaders,
  handleApiError,
} from '../../utils/api-helpers';

export default defineEventHandler(async (event) => {
  const userName = getUserNameParam(event);
  if (!userName) {
    return sendErrorResponse(event, 400, 'UserName is not defined');
  }

  try {
    const filePaths = await getUserFiles(userName);
    setJsonHeaders(event);
    return filePaths;
  } catch (error: any) {
    return handleApiError(event, error, 'Failed to fetch files');
  }
});