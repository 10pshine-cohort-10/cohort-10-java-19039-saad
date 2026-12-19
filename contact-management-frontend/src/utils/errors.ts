import axios from 'axios';
import type { ApiErrorBody } from '../types/api';

export interface ParsedApiError {
  status?: number;
  code?: string;
  message: string;
  fieldErrors: Record<string, string>;
}

const NETWORK_MESSAGE = 'Unable to reach the server. Check your connection and try again.';
const GENERIC_MESSAGE = 'Something went wrong. Please try again.';

function isApiErrorBody(data: unknown): data is Partial<ApiErrorBody> {
  return typeof data === 'object' && data !== null && 'message' in data;
}

/** Converts any thrown value into a message that is safe to show to the user. */
export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return { message: NETWORK_MESSAGE, fieldErrors: {} };
    }
    const { status, data } = error.response;
    if (isApiErrorBody(data) && typeof data.message === 'string') {
      const fieldErrors: Record<string, string> = {};
      const rawFieldErrors: unknown = data.fieldErrors;
      if (Array.isArray(rawFieldErrors)) {
        for (const item of rawFieldErrors as unknown[]) {
          if (typeof item !== 'object' || item === null) {
            continue;
          }
          const { field, message } = item as { field?: unknown; message?: unknown };
          if (typeof field === 'string' && typeof message === 'string') {
            // keep the first message per field
            fieldErrors[field] ??= message;
          }
        }
      }
    
      return { status, code: data.code, message: data.message, fieldErrors };
    }
    return { status, message: GENERIC_MESSAGE, fieldErrors: {} };
  }
  return { message: GENERIC_MESSAGE, fieldErrors: {} };
}
