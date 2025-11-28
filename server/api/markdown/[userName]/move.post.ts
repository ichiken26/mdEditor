import { db } from '../../../db';
import { files } from '../../../db/schema';
import { eq, and, like } from 'drizzle-orm';
import {
  getUserNameParam,
  sendErrorResponse,
  sendSuccessResponse,
  handleApiError,
} from '../../../utils/api-helpers';
import { getOrCreateUser } from '../../../utils/db-helpers';

function movePath(oldPath: string, newParentPath: string | null): string {
  const fileName = oldPath.split('/').pop() || oldPath;
  return newParentPath ? `${newParentPath}/${fileName}` : fileName;
}

export default defineEventHandler(async (event) => {
  try {
    const userName = getUserNameParam(event);
    if (!userName) {
      return sendErrorResponse(event, 400, 'UserName is not defined');
    }

    const body = await readBody(event);
    const { oldPath, newParentPath, isFolder } = body;

    if (!oldPath) {
      return sendErrorResponse(event, 400, 'oldPath is required');
    }

    const user = await getOrCreateUser(userName);

    if (isFolder) {
      // フォルダ内のすべてのファイルを移動
      const allFiles = await db
        .select({ filePath: files.filePath })
        .from(files)
        .where(
          and(
            eq(files.userId, user.id),
            like(files.filePath, `${oldPath}/%`)
          )
        )
        .all();

      for (const file of allFiles) {
        const relativePath = file.filePath.replace(`${oldPath}/`, '');
        const newPath = newParentPath ? `${newParentPath}/${relativePath}` : relativePath;
        
        await db
          .update(files)
          .set({ filePath: newPath })
          .where(
            and(
              eq(files.userId, user.id),
              eq(files.filePath, file.filePath)
            )
          );
      }

      // フォルダマーカーも移動
      const folderMarkerPath = `${oldPath}/.folder`;
      const newFolderMarkerPath = newParentPath ? `${newParentPath}/.folder` : '.folder';
      
      await db
        .update(files)
        .set({ filePath: newFolderMarkerPath })
        .where(
          and(
            eq(files.userId, user.id),
            eq(files.filePath, folderMarkerPath)
          )
        );
    } else {
      const newPath = movePath(oldPath, newParentPath);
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
    return handleApiError(event, error, 'Failed to move');
  }
});


