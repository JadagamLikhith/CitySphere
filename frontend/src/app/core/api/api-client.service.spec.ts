import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_CONFIG } from '../config/api-config.token';
import { apiErrorInterceptor } from '../http/api-error.interceptor';
import { ApiClientService } from './api-client.service';
import { ApiError } from './api.models';

describe('ApiClientService', () => {
  let service: ApiClientService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: API_CONFIG, useValue: { baseUrl: 'https://api.citysphere.test/v1/' } },
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ApiClientService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('safely normalizes baseUrl and relative endpoints', () => {
    expect(service.buildUrl('/cities')).toBe('https://api.citysphere.test/v1/cities');
    expect(service.buildUrl('cities/vijayawada')).toBe(
      'https://api.citysphere.test/v1/cities/vijayawada',
    );
    expect(() => service.buildUrl('https://evil.example.com/steal')).toThrow();
    expect(() => service.buildUrl('//evil.example.com/steal')).toThrow();
  });

  it('serializes query parameters while ignoring nullish values', () => {
    let responseData: { ok: boolean } | undefined;

    service
      .get<{ ok: boolean }>('/services', {
        params: {
          city: 'vijayawada',
          page: 2,
          verified: true,
          tags: ['hospitals', 'colleges'],
          ignoredNull: null,
          ignoredUndefined: undefined,
        },
      })
      .subscribe((res) => {
        responseData = res;
      });

    const req = httpTesting.expectOne(
      (r) =>
        r.url === 'https://api.citysphere.test/v1/services' &&
        r.params.get('city') === 'vijayawada' &&
        r.params.get('page') === '2' &&
        r.params.get('verified') === 'true' &&
        r.params.getAll('tags')?.join(',') === 'hospitals,colleges' &&
        !r.params.has('ignoredNull') &&
        !r.params.has('ignoredUndefined'),
    );
    expect(req.request.method).toBe('GET');
    req.flush({ ok: true });
    expect(responseData).toEqual({ ok: true });
  });

  it('supports typed POST, PUT, PATCH, and DELETE calls', () => {
    service.post<{ id: string }, { name: string }>('/cities', { name: 'Guntur' }).subscribe();
    const postReq = httpTesting.expectOne('https://api.citysphere.test/v1/cities');
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual({ name: 'Guntur' });
    postReq.flush({ id: '1' });

    service.put<{ ok: boolean }, { name: string }>('/cities/1', { name: 'Tirupati' }).subscribe();
    const putReq = httpTesting.expectOne('https://api.citysphere.test/v1/cities/1');
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({ ok: true });

    service.patch<{ ok: boolean }, { active: boolean }>('/cities/1', { active: true }).subscribe();
    const patchReq = httpTesting.expectOne('https://api.citysphere.test/v1/cities/1');
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({ ok: true });

    service.delete<void>('/cities/1').subscribe();
    const delReq = httpTesting.expectOne('https://api.citysphere.test/v1/cities/1');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
  });

  it('normalizes HTTP error responses into ApiError', () => {
    let caughtError: ApiError | undefined;

    service.get('/cities/missing').subscribe({
      error: (err: ApiError) => {
        caughtError = err;
      },
    });

    const req = httpTesting.expectOne('https://api.citysphere.test/v1/cities/missing');
    req.flush(
      { code: 'CITY_NOT_FOUND', message: 'City not found', details: { slug: 'missing' } },
      { status: 404, statusText: 'Not Found' },
    );

    expect(caughtError).toEqual({
      status: 404,
      code: 'CITY_NOT_FOUND',
      message: 'City not found',
      details: { slug: 'missing' },
      url: 'https://api.citysphere.test/v1/cities/missing',
    });
  });
});
