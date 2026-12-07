export interface ApiResponse<T> {
  readonly data: T;
  readonly message?: string;
  readonly requestId?: string;
}

export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

export interface PaginatedResponse<T> {
  readonly items: readonly T[];
  readonly meta: PaginationMeta;
}

export type QueryParamPrimitive = string | number | boolean;
export type QueryParamValue =
  QueryParamPrimitive | readonly QueryParamPrimitive[] | null | undefined;

export type QueryParams = Record<string, QueryParamValue>;

export interface ApiError {
  readonly status: number;
  readonly code: string;
  readonly message: string;
  readonly details?: Readonly<Record<string, unknown>>;
  readonly url?: string;
}

export interface RequestOptions {
  readonly params?: QueryParams;
  readonly headers?: Readonly<Record<string, string>>;
  readonly withCredentials?: boolean;
}
