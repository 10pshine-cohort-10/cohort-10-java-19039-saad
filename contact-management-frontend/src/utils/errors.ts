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
      for (const item of data.fieldErrors ?? []) {
        // keep the first message per field
        fieldErrors[item.field] ??= item.message;
      }
      return { status, code: data.code, message: data.message, fieldErrors };
    }
    return { status, message: GENERIC_MESSAGE, fieldErrors: {} };
  }
  return { message: GENERIC_MESSAGE, fieldErrors: {} };
}
