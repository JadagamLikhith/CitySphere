import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { API_CONFIG } from '../config/api-config.token';
import { normalizeApiError } from '../http/api-error.interceptor';
import { QueryParams, RequestOptions } from './api.models';

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  get<TResponse>(endpoint: string, options?: RequestOptions): Observable<TResponse> {
    return this.http
      .get<TResponse>(this.buildUrl(endpoint), this.toHttpOptions(options))
      .pipe(catchError((error: unknown) => throwError(() => normalizeApiError(error))));
  }

  post<TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody,
    options?: RequestOptions,
  ): Observable<TResponse> {
    return this.http
      .post<TResponse>(this.buildUrl(endpoint), body, this.toHttpOptions(options))
      .pipe(catchError((error: unknown) => throwError(() => normalizeApiError(error))));
  }

  put<TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody,
    options?: RequestOptions,
  ): Observable<TResponse> {
    return this.http
      .put<TResponse>(this.buildUrl(endpoint), body, this.toHttpOptions(options))
      .pipe(catchError((error: unknown) => throwError(() => normalizeApiError(error))));
  }

  patch<TResponse, TBody = unknown>(
    endpoint: string,
    body: TBody,
    options?: RequestOptions,
  ): Observable<TResponse> {
    return this.http
      .patch<TResponse>(this.buildUrl(endpoint), body, this.toHttpOptions(options))
      .pipe(catchError((error: unknown) => throwError(() => normalizeApiError(error))));
  }

  delete<TResponse>(endpoint: string, options?: RequestOptions): Observable<TResponse> {
    return this.http
      .delete<TResponse>(this.buildUrl(endpoint), this.toHttpOptions(options))
      .pipe(catchError((error: unknown) => throwError(() => normalizeApiError(error))));
  }

  buildUrl(endpoint: string): string {
    const trimmedEndpoint = endpoint.trim();
    if (/^(https?:)?\/\//i.test(trimmedEndpoint)) {
      throw new Error(`Relative API endpoint expected, received "${endpoint}".`);
    }

    const cleanBase = this.config.baseUrl.trim().replace(/\/+$/, '');
    const cleanPath = trimmedEndpoint.replace(/^\/+/, '');

    if (!cleanBase) {
      return `/${cleanPath}`;
    }

    return cleanPath ? `${cleanBase}/${cleanPath}` : cleanBase;
  }

  buildParams(query?: QueryParams): HttpParams {
    let params = new HttpParams();
    if (!query) {
      return params;
    }

    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === undefined) {
        continue;
      }

      if (Array.isArray(value)) {
        for (const item of value) {
          params = params.append(key, String(item));
        }
      } else {
        params = params.set(key, String(value));
      }
    }

    return params;
  }

  private toHttpOptions(options?: RequestOptions) {
    return {
      params: this.buildParams(options?.params),
      ...(options?.headers ? { headers: new HttpHeaders({ ...options.headers }) } : {}),
      ...(options?.withCredentials !== undefined
        ? { withCredentials: options.withCredentials }
        : {}),
    };
  }
}
