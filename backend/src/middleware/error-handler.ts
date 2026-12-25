import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError, type ApiErrorBody } from '../shared/errors.js';

export const notFoundHandler: RequestHandler = (req, res) => {
  const requestId =
    typeof res.locals['requestId'] === 'string' ? res.locals['requestId'] : undefined;
  const body: ApiErrorBody = {
    status: 404,
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.path} was not found.`,
    ...(requestId ? { requestId } : {}),
  };
  res.status(404).json(body);
};

export function createErrorHandler(isProduction: boolean): ErrorRequestHandler {
  return (err: unknown, _req, res, _next) => {
    const requestId =
      typeof res.locals['requestId'] === 'string' ? res.locals['requestId'] : undefined;

    if (err instanceof AppError) {
      const body: ApiErrorBody = {
        status: err.status,
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
        ...(requestId ? { requestId } : {}),
      };
      res.status(err.status).json(body);
      return;
    }

    if (err instanceof ZodError) {
      const body: ApiErrorBody = {
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed.',
        details: {
          issues: err.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        },
        ...(requestId ? { requestId } : {}),
      };
      res.status(400).json(body);
      return;
    }

    const message =
      isProduction || !(err instanceof Error)
        ? 'An unexpected server error occurred.'
        : err.message;

    const body: ApiErrorBody = {
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message,
      ...(requestId ? { requestId } : {}),
    };
    res.status(500).json(body);
  };
}
