import { ApiResponseType, Pagination } from "@/interface/types/api-response.type.ts";
import {logger} from "@/shared/logger.ts";

export function successResponse<T>(
  data: T,
  path: string,
  message = "Succès",
  pagination?: Pagination,
  status = 200,
  success = true,
): ApiResponseType<T> {
  logger.info(`status : ${status} -> ${message}`)
  return {
    status,
    success,
    message,
    data,
    timestamp: new Date().toISOString(),
    path,
    ...(pagination && { pagination }),
  };
}
export function errorResponse(
  path: string,
  message: string,
  status = 400,
  error?: string,
  success = false,
): ApiResponseType<null> {
  const fullMessage = `status : ${status} -> ${message} -> ${error}`;
  if(status >= 400 && status < 500) {
    logger.warn(fullMessage);
  }
  if(status >= 500 && status < 599) {
    logger.error(fullMessage)
  }
  return {
    status,
    success,
    message,
    error,
    timestamp: new Date().toISOString(),
    path,
  };
}
