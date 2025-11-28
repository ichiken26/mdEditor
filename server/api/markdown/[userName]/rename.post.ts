import { db } from '../../../db';
import { files } from '../../../db/schema';
import { eq, and } from 'drizzle-orm';
import {
  getUserNameParam,
  sendErrorResponse,
  sendSuccessResponse,
  handleApiError,
} from '../../../utils/api-helpers';
import { getOrCreateUser, getUserFiles } from '../../../utils/db-helpers';

function renameFileInPath(oldPath: string, newName: string): string {
  const parts = oldPath.split('/');
  parts[parts.length - 1] = newName;
  return parts.join('/');
}

function renameFolderInPath(oldPath: string, oldFolderName: string, newFolderName: string): string {
  return oldPath.replace(`/${oldFolderName}/`, `/${newFolderName}/`);
}

export default defineEventHandler(async (event) => {
  try {
    const userName = getUserNameParam(event);
    if (!userName) {
      return sendErrorResponse(event, 400, 'UserName is not defined');
    }

    const body = await readBody(event);
    const { oldPath, newName, isFolder } = body;

    if (!oldPath || !newName) {
      return sendErrorResponse(event, 400, 'oldPath and newName are required');
    }

    const user = await getOrCreateUser(userName);

    if (isFolder) {
      const allFiles = await getUserFiles(userName);
      const filesToRename = allFiles.filter(path => path.startsWith(`${oldPath}/`));
      
      for (const filePath of filesToRename) {
        const newPath = renameFolderInPath(filePath, oldPath.split('/').pop()!, newName);
        await db
          .update(files)
          .set({ filePath: newPath })
          .where(
            and(
              eq(files.userId, user.id),
              eq(files.filePath, filePath)
            )
          );
      }
    } else {
      const newPath = renameFileInPath(oldPath, newName);
      await db
        .update(files)
        .set({ filePath: newPath })
        .where(
          and(
            eq(files.userId, user.id),
            eq(files.filePath, oldPath)
          )
        );
    }

    return sendSuccessResponse();
  } catch (error: any) {
    return handleApiError(event, error, 'Failed to rename');
  }
});

