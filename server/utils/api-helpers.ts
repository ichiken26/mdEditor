import { getRouterParam, setResponseStatus, setResponseHeaders, type EventHandler } from 'h3';

/**
 * エラーレスポンスを返す
 */
export function sendErrorResponse(
  event: Parameters<EventHandler>[0],
  status: number,
  message: string,
  details?: string
) {
  setResponseStatus(event, status);
  return { error: message, ...(details && { details }) };
}

/**
 * 成功レスポンスを返す
 */
export function sendSuccessResponse(data?: any) {
  return data ?? { success: true };
}

/**
 * userNameパラメータを取得してバリデーション
 */
export function getUserNameParam(event: Parameters<EventHandler>[0]): string | null {
  const userName = getRouterParam(event, 'userName');
  if (!userName) {
    return null;
  }
  return userName;
}

/**
 * filePathパラメータを取得（複数のパラメータ名に対応）
 */
export function getFilePathParam(
  event: Parameters<EventHandler>[0],
  paramName: 'field' | 'slug' = 'field'
): string | null {
  if (paramName === 'slug') {
    const slug = getRouterParam(event, 'slug');
    return slug?.replace(/^\//, '') || null;
  }
  return getRouterParam(event, 'field') || null;
}

/**
 * JSONレスポンスヘッダーを設定
 */
export function setJsonHeaders(event: Parameters<EventHandler>[0]) {
  setResponseHeaders(event, {
    'Content-Type': 'application/json; charset=utf-8',
  });
}

/**
 * Markdownダウンロード用のヘッダーを設定
 */
export function setMarkdownDownloadHeaders(
  event: Parameters<EventHandler>[0],
  fileName: string
) {
  setResponseHeaders(event, {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Content-Disposition': `attachment; filename="${fileName}"`,
  });
}

/**
 * APIエラーハンドラー
 */
export function handleApiError(
  event: Parameters<EventHandler>[0],
  error: any,
  defaultMessage: string
) {
  console.error('API Error:', error);
  const message = error?.message || defaultMessage;
  return sendErrorResponse(event, 500, defaultMessage, message);
}


