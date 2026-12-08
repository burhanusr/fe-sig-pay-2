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
      providers: [
        ApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = inject(ApiService);
    httpMock = inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should unwrap data on success', (done) => {
    service.getData<{ name: string }>('/api/test').subscribe({
      next: (data) => {
        expect(data).toEqual({ name: 'SIG' });
        done();
      },
    });

    const req = httpMock.expectOne('/api/test');
    expect(req.request.method).toBe('GET');
    req.flush({
      success: true,
      message: 'Operation successful',
      data: { name: 'SIG' },
    });
  });

  it('should extract unwrapped error payload directly without wrapping it in an error object', (done) => {
    service.postData('/api/test', {}).subscribe({
      next: () => fail('Should have failed'),
      error: (error: ApiError) => {
        expect(error.message).toBe('The provided data is invalid.');
        expect(error.status).toBe(422);
        expect(error.type).toBe('ValidationException');
        expect(error.validation_errors).toEqual([
          { field: 'email', message: 'Email is required.' },
        ]);
        expect(error.requestId).toBe('req-123');
        expect(error.isHttpError).toBeTrue();
        done();
      },
    });

    const req = httpMock.expectOne('/api/test');
    expect(req.request.method).toBe('POST');
    req.flush(
      {
        type: 'ValidationException',
        status: 422,
        message: 'The provided data is invalid.',
        timestamp: '2026-11-01T10:00:00Z',
        requestId: 'req-123',
        validation_errors: [{ field: 'email', message: 'Email is required.' }],
      },
      { status: 422, statusText: 'Unprocessable Entity' }
    );
  });

  it('should gracefully handle string errors or missing bodies', (done) => {
    service.getData('/api/test-404').subscribe({
      next: () => fail('Should have failed'),
      error: (error: ApiError) => {
        expect(error.message).toBe('The requested resource was not found.');
        expect(error.status).toBe(404);
        done();
      },
    });

    const req = httpMock.expectOne('/api/test-404');
    req.flush(null, { status: 404, statusText: 'Not Found' });
  });
});

function inject<T>(token: any): T {
  return TestBed.inject(token);
}

