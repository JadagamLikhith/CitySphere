export interface ApiErrorBody {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly requestId?: string;
}

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Readonly<Record<string, unknown>>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Readonly<Record<string, unknown>>,
  ) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
  }
}

export function notFoundError(message = 'Resource not found.'): AppError {
  return new AppError(404, 'NOT_FOUND', message);
}

export function badRequestError(
  message = 'Invalid request.',
  details?: Readonly<Record<string, unknown>>,
): AppError {
  return new AppError(400, 'BAD_REQUEST', message, details);
}
