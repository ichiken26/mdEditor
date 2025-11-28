import { db } from '../db';
import { users, files } from '../db/schema';
import { eq, and } from 'drizzle-orm';

function createUser(userName: string) {
  const now = new Date();
  return db.insert(users).values({
    name: userName,
    createdAt: now,
    updatedAt: now,
  }).returning().get();
}

/**
 * ユーザーを取得または作成
 */
export async function getOrCreateUser(userName: string) {
  const existingUser = await db.select().from(users).where(eq(users.name, userName)).limit(1).get();
  return existingUser || createUser(userName);
}

const FOLDER_MARKER = '.folder';

/**
 * フォルダパスを抽出（.folderファイルのパスから親フォルダパスを取得）
 */
function extractFolderPath(markerPath: string): string {
  return markerPath.replace(`/${FOLDER_MARKER}`, '');
}

/**
 * ユーザーのファイル一覧を取得
 * フォルダマーカーからフォルダパスを抽出し、実際のファイルパスと一緒に返す
 * これにより、空のフォルダも表示される
 */
export async function getUserFiles(userName: string): Promise<string[]> {
  const user = await getOrCreateUser(userName);
  
  const userFiles = await db
    .select({ filePath: files.filePath })
    .from(files)
    .where(eq(files.userId, user.id))
    .all();

  const filePaths = new Set<string>();
  
  userFiles.forEach(f => {
    if (f.filePath.endsWith(`/${FOLDER_MARKER}`)) {
      // フォルダマーカーの場合は親フォルダパスを追加
      const folderPath = extractFolderPath(f.filePath);
      if (folderPath) {
        filePaths.add(folderPath);
      }
    } else {
      // 通常のファイルはそのまま追加
      filePaths.add(f.filePath);
    }
  });

  return Array.from(filePaths);
}

/**
 * ファイルを取得
 */
export async function getFile(userName: string, filePath: string) {
  const user = await getOrCreateUser(userName);
  
  const file = await db
    .select()
    .from(files)
    .where(
      and(
        eq(files.userId, user.id),
        eq(files.filePath, filePath)
      )
    )
    .limit(1)
    .get();

  return file;
}

function findFileByPath(userId: number, filePath: string) {
  return db
    .select()
    .from(files)
    .where(
      and(
        eq(files.userId, userId),
        eq(files.filePath, filePath)
      )
    )
    .limit(1)
    .get();
}

function updateFile(fileId: number, content: string) {
  return db
    .update(files)
    .set({
      content,
      updatedAt: new Date(),
    })
    .where(eq(files.id, fileId))
    .returning()
    .get();
}

function createFile(userId: number, filePath: string, content: string) {
  const now = new Date();
  return db
    .insert(files)
    .values({
      userId,
      filePath,
      content,
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();
}

/**
 * ファイルを保存または更新
 */
export async function saveFile(userName: string, filePath: string, content: string) {
  const user = await getOrCreateUser(userName);
  const existingFile = await findFileByPath(user.id, filePath);

  if (existingFile) {
    return updateFile(existingFile.id, content);
  }

  return createFile(user.id, filePath, content);
}

/**
 * ファイルを削除
 */
export async function deleteFile(userName: string, filePath: string) {
  const user = await getOrCreateUser(userName);
  
  await db
    .delete(files)
    .where(
      and(
        eq(files.userId, user.id),
        eq(files.filePath, filePath)
      )
    );
}

