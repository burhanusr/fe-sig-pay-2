// api.service.ts
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, OperatorFunction, throwError, timer } from 'rxjs';
import { catchError, map, retry, shareReplay, tap } from 'rxjs/operators';
import {
  ApiData,
  ApiError,
  ApiPaginated,
  ApiResponseWrapper,
  ApiSimplePaginate,
  PaginatedResponse,
  SimplePaginateResponse,
} from './api.types';

interface GetOptions {
  retry?: number;
  share?: boolean;
  debug?: boolean;
}

/**
 * Generic API Service with clean and consistent response handling
 * Uses type helpers: ApiData, ApiSimplePaginate, ApiPaginated
 */
@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly _httpClient = inject(HttpClient);

  /**
   * GET request for simple data
   * @example this.apiService.getData<User>('/users/1')
   * @returns Observable<T> - Emits the unwrapped `data` payload from a successful API response (the `response.data` field after `success: true` validation). Errors with business error object if `success: false`, or HTTP error object on network/status failures.
   */
  getData<T>(
    url: string,
    params: Record<string, any> = {},
    options: GetOptions = {}
  ): Observable<T> {
    return this._httpClient.get<ApiData<T>>(url, { params: this._buildHttpParams(params) }).pipe(
      this._buildDebugTap<ApiData<T>>(url, 'GET DATA', options.debug),
      this._buildRetryOperator(options.retry),
      map((response) => this._handleApiResponse(response)),
      this._buildShareOperator<T>(options.share),
      catchError((error) => this._handleHttpError(error))
    );
  }

  /**
   * GET request for simple pagination
   * @example this.apiService.getSimplePaginate<User>('/users')
   * @returns Observable<SimplePaginateResponse<T>> - Emits a simple pagination object containing: `data` (the paginated items array), `current_page`, `per_page`, `from`, `to`, `path`, and page URL fields (`first_page_url`, `next_page_url`, `prev_page_url`). Does NOT include `total` count or `last_page` info — use `getPaginated` for those.
   */
  getSimplePaginate<T>(
    url: string,
    params: Record<string, any> = {},
    options: GetOptions = {}
  ): Observable<SimplePaginateResponse<T>> {
    return this._httpClient
      .get<ApiSimplePaginate<T>>(url, { params: this._buildHttpParams(params) })
      .pipe(
        this._buildDebugTap<ApiSimplePaginate<T>>(url, 'GET SIMPLE PAGINATE', options.debug),
        this._buildRetryOperator(options.retry),
        map((response) => this._handleApiResponse(response)),
        this._buildShareOperator<SimplePaginateResponse<T>>(options.share),
        catchError((error) => this._handleHttpError(error))
      );
  }

  /**
   * GET request for full paginated response
   * @example this.apiService.getPaginated<User>('/users')
   * @returns Observable<PaginatedResponse<T>> - Emits a full pagination object including: `data` (the paginated items array), `current_page`, `per_page`, `from`, `to`, `path`, page URLs (`first_page_url`, `last_page_url`, `next_page_url`, `prev_page_url`), `last_page` number, `total` item count, and a `links` array for pagination rendering.
   */
  getPaginated<T>(
    url: string,
    params: Record<string, any> = {},
    options: GetOptions = {}
  ): Observable<PaginatedResponse<T>> {
    return this._httpClient
      .get<ApiPaginated<T>>(url, { params: this._buildHttpParams(params) })
      .pipe(
        this._buildDebugTap<ApiPaginated<T>>(url, 'GET PAGINATED', options.debug),
        this._buildRetryOperator(options.retry),
        map((response) => this._handleApiResponse(response)),
        this._buildShareOperator<PaginatedResponse<T>>(options.share),
        catchError((error) => this._handleHttpError(error))
      );
  }

  /**
   * POST request
   * @example this.apiService.postData<User>('/users', userData)
   * @returns Observable<T> - Emits the unwrapped `data` payload from a successful POST response after `success: true` validation. The returned value is the created/updated resource data extracted from `response.data`. Errors with business error object on `success: false` or HTTP error object on network/status failures.
   */
  postData<T>(url: string, body: any, params: Record<string, any> = {}): Observable<T> {
    return this._httpClient
      .post<ApiData<T>>(url, body, { params: this._buildHttpParams(params) })
      .pipe(
        map((response) => this._handleApiResponse(response)),
        catchError((error) => this._handleHttpError(error))
      );
  }

  /**
   * PUT request
   * @returns Observable<T> - Emits the unwrapped `data` payload from a successful PUT response. Typically contains the fully updated resource after the server applies the replacement. Same error behavior as POST — business error on `success: false`, HTTP error on status/network issues.
   */
  putData<T>(url: string, body: any, params: Record<string, any> = {}): Observable<T> {
    return this._httpClient
      .put<ApiData<T>>(url, body, { params: this._buildHttpParams(params) })
      .pipe(
        map((response) => this._handleApiResponse(response)),
        catchError((error) => this._handleHttpError(error))
      );
  }

  /**
   * PATCH request
   * @returns Observable<T> - Emits the unwrapped `data` payload from a successful PATCH response. Typically contains the partially updated resource after the server applies the field-level modifications. Same error behavior as PUT/POST.
   */
  patchData<T>(url: string, body: any, params: Record<string, any> = {}): Observable<T> {
    return this._httpClient
      .patch<ApiData<T>>(url, body, { params: this._buildHttpParams(params) })
      .pipe(
        map((response) => this._handleApiResponse(response)),
        catchError((error) => this._handleHttpError(error))
      );
  }

  /**
   * DELETE request
   * @returns Observable<void> - Emits `void` (no payload) on a successful DELETE response. The server's `data` field is extracted but typed as `void` since deletions typically return no resource. Errors with business error on `success: false` or HTTP error object on status/network issues (e.g., 404 if the resource no longer exists).
   */
  deleteData(url: string, params: Record<string, any> = {}): Observable<void> {
    return this._httpClient
      .delete<ApiData<void>>(url, { params: this._buildHttpParams(params) })
      .pipe(
        map((response) => this._handleApiResponse(response)),
        catchError((error) => this._handleHttpError(error))
      );
  }

  // =========================================================================
  // Shared pipeline builders — used by all three GET methods above
  // to avoid repeating retry/debug/share configuration in every method.
  // =========================================================================

  /**
   * Retry only for transient failures (network issues / 5xx errors).
   * 4xx responses (401, 403, 404, 422, etc.) are never retried because
   * repeating the same request will not change the outcome.
   */
  private _buildRetryOperator(retryCount?: number): OperatorFunction<any, any> {
    return retry({
      count: retryCount ?? 1,
      delay: (error: HttpErrorResponse) => {
        if (error.status === 0 || error.status >= 500) {
          return timer(300);
        }
        return throwError(() => error);
      },
    });
  }

  private _buildDebugTap<T>(url: string, label: string, debug?: boolean): OperatorFunction<T, T> {
    return debug ? tap((res: T) => console.log(`[${label}] ${url}`, res)) : tap(() => {});
  }

  private _buildShareOperator<T>(share?: boolean): OperatorFunction<T, T> {
    return share ? shareReplay<T>(1) : tap(() => {});
  }

  /**
   * Helper to build query parameters
   * @returns HttpParams - An Angular HttpParams object with all valid query parameters. Skips null/undefined/empty-string values (except numeric 0). Arrays are appended as `key[]=item` pairs for each non-empty item. Single values are set via `key=value.toString()`.
   */
  private _buildHttpParams(params: Record<string, any>): HttpParams {
    let httpParams = new HttpParams();

    Object.keys(params).forEach((key) => {
      const value = params[key];

      // Skip null, undefined, or empty string (except for 0)
      if (value === null || value === undefined || (value === '' && value !== 0)) {
        return;
      }

      if (Array.isArray(value)) {
        // Handle array parameters (status[]=value1&status[]=value2)
        value.forEach((item: any) => {
          if (item !== null && item !== undefined && item !== '') {
            httpParams = httpParams.append(`${key}[]`, item.toString());
          }
        });
      } else {
        // Handle single value
        httpParams = httpParams.set(key, value.toString());
      }
    });

    return httpParams;
  }

  /**
   * Handle API business response (success: true/false)
   * @returns T - If `response.success === true`, returns the unwrapped `response.data` payload directly. If `success === false`, throws an error object containing: `message`, `errors` (field-level validation map), `error_code`, `isBusinessError: true`, and `originalResponse`.
   */
  private _handleApiResponse<T>(response: ApiResponseWrapper<T>): T {
    if (response.success) {
      return response.data;
    }
    throw {
      message: response.message || 'Operation failed',
      errors: response.errors || {},
      errorCode: response.errorCode,
      isBusinessError: true,
      originalResponse: response,
    } as ApiError;
  }

  /**
   * Handle HTTP level errors
   * @returns Observable<never> - Returns `throwError` (never completes, always errors) with a structured error object containing: `message` (human-readable description based on status code), `status` (HTTP status code), `errors` (validation errors map if any), `errorCode`, `isHttpError: true`, and `originalError` (the raw HttpErrorResponse). Status-specific messages for 0/401/403/404/422/5xx are mapped automatically.
   */
  private _handleHttpError(error: HttpErrorResponse): Observable<never> {
    const errorBody = error.error;
    const isObjectPayload = errorBody && typeof errorBody === 'object';

    let message: string;
    if (isObjectPayload && typeof errorBody.message === 'string' && errorBody.message.trim() !== '') {
      message = errorBody.message;
    } else if (
      isObjectPayload &&
      typeof errorBody.error?.message === 'string' &&
      errorBody.error.message.trim() !== ''
    ) {
      message = errorBody.error.message;
    } else if (typeof errorBody === 'string' && errorBody.trim() !== '') {
      message = errorBody;
    } else {
      switch (error.status) {
        case 0:
          message = 'Unable to connect to the server. Please check your internet connection.';
          break;
        case 401:
          message = 'Your session has expired. Please log in again.';
          break;
        case 403:
          message = 'You do not have permission to perform this action.';
          break;
        case 404:
          message = 'The requested resource was not found.';
          break;
        case 422:
          message = 'The provided data is invalid.';
          break;
        default:
          message =
            error.status >= 500
              ? 'Server error. Please try again later.'
              : 'An unexpected error occurred.';
      }
    }

    const validationErrors = isObjectPayload
      ? errorBody.validationErrors || errorBody.validation_errors || errorBody.errors || {}
      : {};
    const errorCode = isObjectPayload ? errorBody.errorCode || errorBody.error_code : undefined;
    const type = isObjectPayload ? errorBody.type : undefined;
    const requestId = isObjectPayload ? errorBody.requestId : undefined;
    const timestamp = isObjectPayload ? errorBody.timestamp : undefined;
    const details = isObjectPayload ? errorBody.details : undefined;

    return throwError(
      () =>
        ({
          message,
          type,
          status: error.status,
          errors: validationErrors,
          validationErrors: isObjectPayload
            ? errorBody.validationErrors || errorBody.validation_errors
            : undefined,
          details,
          errorCode,
          requestId,
          timestamp,
          isHttpError: true,
          originalError: error,
        }) as ApiError
    );
  }
}
