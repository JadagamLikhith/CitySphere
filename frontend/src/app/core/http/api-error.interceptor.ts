import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../api/api.models';

export function isApiError(value: unknown): value is ApiError {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['status'] === 'number' &&
    typeof candidate['code'] === 'string' &&
    typeof candidate['message'] === 'string'
  );
}

export function normalizeApiError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (error instanceof HttpErrorResponse) {
    const body =
      typeof error.error === 'object' && error.error !== null
        ? (error.error as Record<string, unknown>)
        : null;

    const code =
      typeof body?.['code'] === 'string'
        ? body['code']
        : error.status === 0
          ? 'NETWORK_ERROR'
          : `HTTP_${error.status}`;

    const statusText =
      error.statusText && error.statusText !== 'Unknown Error' ? error.statusText : '';

    const message =
      typeof body?.['message'] === 'string'
        ? body['message']
        : error.status === 0
          ? 'Unable to reach the CitySphere server.'
          : statusText || `Request failed with status ${error.status}`;

    const details =
      typeof body?.['details'] === 'object' && body['details'] !== null
        ? (body['details'] as Readonly<Record<string, unknown>>)
        : undefined;

    return {
      status: error.status,
      code,
      message,
      ...(details ? { details } : {}),
      ...(error.url ? { url: error.url } : {}),
    };
  }

  if (error instanceof Error) {
    return {
      status: 0,
      code: 'CLIENT_ERROR',
      message: error.message,
    };
  }

  return {
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
  };
}

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(catchError((error: unknown) => throwError(() => normalizeApiError(error))));
