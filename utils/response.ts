/**
 * 统一响应格式工具
 */

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T | null;
}

/**
 * 成功响应
 */
export function success<T>(data: T, message = 'success'): ApiResponse<T> {
  return {
    code: 0,
    message,
    data,
  };
}

/**
 * 失败响应
 */
export function fail(message = 'error', code = -1): ApiResponse<null> {
  return {
    code,
    message,
    data: null,
  };
}

/**
 * 常用错误码
 */
export const ErrorCode = {
  // 通用错误
  UNKNOWN: -1,
  PARAM_ERROR: 1001,

  // 认证相关
  UNAUTHORIZED: 2001,
  TOKEN_EXPIRED: 2002,
  FORBIDDEN: 2003,

  // 数据相关
  NOT_FOUND: 3001,
  DUPLICATE: 3002,

  // 服务器错误
  SERVER_ERROR: 5001,
  DB_ERROR: 5002,
} as const;

/**
 * 预定义的错误响应
 */
export const Errors = {
  paramError: (msg = '参数错误') => fail(msg, ErrorCode.PARAM_ERROR),
  unauthorized: (msg = '未登录') => fail(msg, ErrorCode.UNAUTHORIZED),
  tokenExpired: (msg = 'Token已过期') => fail(msg, ErrorCode.TOKEN_EXPIRED),
  forbidden: (msg = '无权限') => fail(msg, ErrorCode.FORBIDDEN),
  notFound: (msg = '资源不存在') => fail(msg, ErrorCode.NOT_FOUND),
  duplicate: (msg = '数据已存在') => fail(msg, ErrorCode.DUPLICATE),
  serverError: (msg = '服务器错误') => fail(msg, ErrorCode.SERVER_ERROR),
  dbError: (msg = '数据库错误') => fail(msg, ErrorCode.DB_ERROR),
};
