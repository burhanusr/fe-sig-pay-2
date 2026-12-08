// =========================================================================
// Base API Response Wrapper
// This is the main wrapper returned by your backend

import { HttpErrorResponse } from '@angular/common/http';

// =========================================================================
export interface ApiResponseWrapper<T = unknown> {
  success: boolean;
  message: string;
  data: T; // Always present, type depends on context
  errors?: Record<string, string[]>; // Present when success: false
  errorCode?: string; // Optional but recommended for error identification
}

export interface ApiValidationErrorItem {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  type?: string;
  status?: number;
  errorCode?: string;
  message: string;
  timestamp?: string;
  requestId?: string;
  validationErrors?: ApiValidationErrorItem[];
  details?: Record<string, unknown>;
  debug?: Record<string, unknown>;
}

export interface ApiError {
  message: string;
  type?: string;
  errors?: Record<string, string[]> | ApiValidationErrorItem[];
  validationErrors?: ApiValidationErrorItem[];
  details?: Record<string, unknown>;
  requestId?: string;
  timestamp?: string;
  errorCode?: string;
  status?: number;
  isBusinessError?: boolean;
  isHttpError?: boolean;
  originalResponse?: unknown;
  originalError?: HttpErrorResponse;
}

/**
 * For simple pagination response
 */
export interface SimplePaginateResponse<T = unknown> {
  current_page: number;
  data: T;
  first_page_url: string;
  from: number;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
}

/**
 * For full-featured pagination response
 */
export interface PaginatedResponse<T = unknown> {
  current_page: number;
  data: T;
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: PaginationLink[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

export type ApiData<T> = ApiResponseWrapper<T>;
export type ApiSimplePaginate<T> = ApiResponseWrapper<SimplePaginateResponse<T>>;
export type ApiPaginated<T> = ApiResponseWrapper<PaginatedResponse<T>>;

// =========================================================================
// Base Query Params
// Shared request contract for paginated list endpoints (data-toolbar, data-table, data-pagination)
// =========================================================================
export interface BaseQueryParams {
  page: number;
  perPage: number;
  search?: string;
  sortField?: string;
  sortDirection?: 'asc' | 'desc' | '';
}

export type QueryParams<TFilter = object> = BaseQueryParams & TFilter;
