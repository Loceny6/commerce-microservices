import { ApiResponseType, Pagination } from "../types/api-response.type";
import {logger} from "@/interfaces/http/middlewares/logger.middleware.ts";

export function successResponse<T>(
  data: T,
  path: string,
  message = "Succès",
  pagination?: Pagination,
  status = 200
): ApiResponseType<T> {
  logger.info(`status : ${status} -> ${message}`)
  return {
    status,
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
  error?: string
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
    message,
    error,
    timestamp: new Date().toISOString(),
    path,
  };
}
