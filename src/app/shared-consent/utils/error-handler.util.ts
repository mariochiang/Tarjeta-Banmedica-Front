import { HttpErrorResponse } from '@angular/common/http';

export interface StructuredError {
  message: string;
  status?: number;
  code?: string;
  originalError?: unknown;
  url?: string;
  timestamp?: Date;
  shouldNotify?: boolean;
  correlationId?: string;
}

export function extractErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof HttpErrorResponse) {
    if (error.error?.message) {
      return error.error.message;
    }
    if (typeof error.error === 'string') {
      return error.error;
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error && typeof error === 'object') {
    const apiError = error as { message?: string; error?: { message?: string } };
    if (apiError.message) {
      return apiError.message;
    }
    if (apiError.error?.message) {
      return apiError.error.message;
    }
  }

  return 'Ha ocurrido un error inesperado';
}

export function extractStructuredError(error: unknown): StructuredError {
  const message = extractErrorMessage(error);
  
  if (error instanceof HttpErrorResponse) {
    return {
      message,
      status: error.status,
      code: error.error?.code,
      url: error.url || undefined,
      timestamp: new Date(),
      originalError: error
    };
  }

  if (error && typeof error === 'object') {
    const apiError = error as { status?: number; code?: string };
    return {
      message,
      status: apiError.status,
      code: apiError.code,
      timestamp: new Date(),
      originalError: error
    };
  }

  return {
    message,
    timestamp: new Date(),
    originalError: error
  };
}

export function isNetworkError(error: unknown): boolean {
  if (error && typeof error === 'object') {
    const err = error as { status?: number };
    return !err.status || err.status === 0;
  }
  return false;
}
