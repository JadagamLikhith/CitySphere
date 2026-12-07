import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiError } from '../api/api.models';
import { apiErrorInterceptor, isApiError, normalizeApiError } from './api-error.interceptor';

describe('apiErrorInterceptor & normalizeApiError', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('normalizes structured backend HttpErrorResponse via interceptor', () => {
    let actualError: ApiError | undefined;

    http.get('/api/cities/missing').subscribe({
      error: (err: ApiError) => {
        actualError = err;
      },
    });

    const req = httpTesting.expectOne('/api/cities/missing');
    req.flush(
      { code: 'NOT_FOUND', message: 'City does not exist', details: { field: 'slug' } },
      { status: 404, statusText: 'Not Found' },
    );

    expect(actualError).toEqual({
      status: 404,
      code: 'NOT_FOUND',
      message: 'City does not exist',
      details: { field: 'slug' },
      url: '/api/cities/missing',
    });
  });

  it('normalizes network failures (status 0)', () => {
    let actualError: ApiError | undefined;

    http.get('/api/services').subscribe({
      error: (err: ApiError) => {
        actualError = err;
      },
    });

    const req = httpTesting.expectOne('/api/services');
    req.error(new ProgressEvent('error'), { status: 0, statusText: '' });

    expect(actualError).toEqual({
      status: 0,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the CitySphere server.',
      url: '/api/services',
    });
  });

  it('handles malformed non-object error bodies and missing statusText fallbacks', () => {
    const htmlError = new HttpErrorResponse({
      status: 502,
      statusText: 'Bad Gateway',
      error: '<html>502 Bad Gateway</html>',
      url: '/api/explore',
    });

    expect(normalizeApiError(htmlError)).toEqual({
      status: 502,
      code: 'HTTP_502',
      message: 'Bad Gateway',
      url: '/api/explore',
    });

    const bareError = new HttpErrorResponse({
      status: 500,
      statusText: '',
      error: { code: 123, details: 'invalid' },
    });

    expect(normalizeApiError(bareError)).toEqual({
      status: 500,
      code: 'HTTP_500',
      message: 'Request failed with status 500',
    });
  });

  it('returns existing ApiError unchanged and normalizes generic Error and unknown values', () => {
    const existing: ApiError = { status: 422, code: 'VALIDATION', message: 'Invalid input' };
    expect(isApiError(existing)).toBe(true);
    expect(normalizeApiError(existing)).toBe(existing);

    expect(normalizeApiError(new Error('Boom'))).toEqual({
      status: 0,
      code: 'CLIENT_ERROR',
      message: 'Boom',
    });

    expect(normalizeApiError('unexpected-string')).toEqual({
      status: 0,
      code: 'UNKNOWN_ERROR',
      message: 'An unexpected error occurred.',
    });
    expect(isApiError(null)).toBe(false);
  });
});
