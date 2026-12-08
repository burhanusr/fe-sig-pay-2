import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiService } from './api.service';
import { ApiError } from './api.types';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should unwrap data on success', () => {
    let result: { name: string } | undefined;

    service.getData<{ name: string }>('/api/test').subscribe({
      next: (data) => {
        result = data;
      },
    });

    const req = httpMock.expectOne('/api/test');
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'Operation successful',
      data: { name: 'SIG' },
    });

    expect(result).toEqual({ name: 'SIG' });
  });

  it('should serialize perPage query parameter on getPaginated', () => {
    let total = 0;

    service.getPaginated<{ id: string }[]>('/api/v1/admin/payments', { page: 2, perPage: 25 }).subscribe({
      next: (res) => {
        total = res.total;
      },
    });

    const req = httpMock.expectOne(
      (r) =>
        r.url === '/api/v1/admin/payments' &&
        r.params.get('page') === '2' &&
        r.params.get('perPage') === '25'
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'OK',
      data: {
        current_page: 2,
        data: [{ id: '1' }],
        first_page_url: '',
        from: 26,
        last_page: 3,
        last_page_url: '',
        links: [],
        next_page_url: null,
        path: '/api/v1/admin/payments',
        per_page: 25,
        prev_page_url: null,
        to: 26,
        total: 51,
      },
    });

    expect(total).toBe(51);
  });

  it('should normalize camelCase validationErrors and errorCode from ApiExceptionHandler', () => {
    let capturedError: ApiError | undefined;

    service.postData('/api/v1/admin/tenants', {}).subscribe({
      next: () => expect.fail('Should have failed'),
      error: (error: ApiError) => {
        capturedError = error;
      },
    });

    const req = httpMock.expectOne('/api/v1/admin/tenants');
    expect(req.request.method).toBe('POST');
    req.flush(
      {
        status: 422,
        errorCode: 'VALIDATION_ERROR',
        message: 'The given data was invalid.',
        timestamp: '2026-12-06T12:00:00Z',
        requestId: 'req-123',
        validationErrors: [{ field: 'appId', message: 'The appId field is required.' }],
      },
      { status: 422, statusText: 'Unprocessable Entity' }
    );

    expect(capturedError?.status).toBe(422);
    expect(capturedError?.errorCode).toBe('VALIDATION_ERROR');
    expect(capturedError?.validationErrors).toEqual([
      { field: 'appId', message: 'The appId field is required.' },
    ]);
    expect(capturedError?.requestId).toBe('req-123');
    expect(capturedError?.isHttpError).toBe(true);
  });

  it('should gracefully handle null error bodies on 404 without retrying', () => {
    let capturedError: ApiError | undefined;

    service.getData('/api/test-404').subscribe({
      next: () => expect.fail('Should have failed'),
      error: (error: ApiError) => {
        capturedError = error;
      },
    });

    const req = httpMock.expectOne('/api/test-404');
    req.flush(null, { status: 404, statusText: 'Not Found' });

    expect(capturedError?.message).toBe('The requested resource was not found.');
    expect(capturedError?.status).toBe(404);
  });
});
