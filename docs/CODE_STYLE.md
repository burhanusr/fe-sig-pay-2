# Frontend (Angular 19) Code Style Guide — `fe-sig-pay-2`

This code style applies to the `fe-sig-pay-2` frontend project (Angular 19 + Fuse 21 + Tailwind CSS + Angular Material).

## 1. Guiding Principles & Angular 19 Strict Version Boundaries

1. **Strict Angular v19.x Compliance:** Target **Angular v19.x** exclusively.
   - **Forbidden (v20+ / non-standard):**
     - Do NOT use Signal Forms (`@angular/forms/signals` — introduced in v20+).
     - Do NOT use `@Service` decorator.
     - Do NOT rely on implicit `OnPush` (explicit `changeDetection: ChangeDetectionStrategy.OnPush` is mandatory in v19).
     - Do NOT use Angular v20 template syntax additions (template literals, `**`, `in`, `void` inside HTML templates).
     - Do NOT use v20 lifecycle names such as `afterEveryRender` (v19 uses `afterRender` and `afterNextRender`).
     - Do NOT create files without standard suffixes: `.component.ts`, `.component.html`, `.component.scss`, `.service.ts`, `.directive.ts`, `.pipe.ts`, `.types.ts`, `.routes.ts`, `.util.ts`, `.spec.ts` (never `.helpers.ts`).
   - **API Stability Policy (v19):**
     - **Stable (Preferred / Mandatory):** Standalone components, `input()`, `output()`, `model()`, signal queries (`viewChild()`, `viewChildren()`, `contentChild()`, `contentChildren()`), `signal()`, `computed()`, native control flow (`@if`, `@for (track)`, `@switch`), `@defer`, `@let`.
     - **Developer Preview / Experimental:** `linkedSignal()`, `effect()`, `resource()`, `rxResource()`, `httpResource()`, zoneless change detection. Use only with strong technical justification and a one-line explanatory comment (`effect()` only for true side effects such as storage sync or logging, never derived state).
2. **Performance First:** Explicit `changeDetection: ChangeDetectionStrategy.OnPush` is mandatory on every `@Component`.
3. **Domain Vocabulary Discipline:** All routes, folders, components, services, interfaces, and UI labels MUST follow [GLOSSARY.md](./GLOSSARY.md) (`Payment`, `PaymentAttempt`, `Tenant`, `Vendor`, `VendorAccount`, `PaymentMethod`, `PaymentChannel`, `VendorChannel`, `VendorCallback`, `WebhookDelivery`, `AdminPortal`, `HostedCheckout`, `CheckoutSDK`). Never use `_Avoid_` terms (`Transaction`, `Order`, `Merchant`, `Client`, `Gateway`).
4. **Accessibility (WCAG 2.1 AA):** Every interactive view, form, dialog, and table must support keyboard focus navigation, semantic ARIA attributes, and WCAG AA contrast.

## 2. Code Rules (TypeScript / HTML)

1. **Casing Strictness:** All TypeScript interfaces, DTOs, query parameters, template bindings, JSON payloads, and JSON responses **MUST use strict `camelCase`** (e.g. `isActive`, `perPage`, `referenceId`, `externalOrderId`, `validationErrors`, `errorCode` — NOT `is_active`, `per_page`, or `validation_errors`).
   - *Exception:* Standard Laravel pagination metadata fields returned inside `PaginatedResponse<T>` (`current_page`, `per_page`, `last_page`, `total`, etc.) match the backend envelope 1-to-1 as defined in [API_CONTRACT.md](../../be-sig-pay-2/docs/API_CONTRACT.md).
2. **Private Members Prefix:** ALWAYS use a leading underscore `_` for `private` variables, properties, and methods (e.g. `private readonly _apiService = inject(ApiService);`, `private _fetchPayments(): void { ... }`). Do NOT use leading underscores for `protected` or `public` members.
3. **Direct Contract Matching:** Because `be-sig-pay-2` API Resources output strict `camelCase`, frontend interfaces in `<module>.types.ts` match the API Resource 1-to-1 directly. Do NOT create defensive `snake_to_camel` mapping layers.
4. **Dependency Injection:** ALWAYS use the `inject()` function for dependencies. NEVER use constructor parameter injection.

   ```typescript
   // Good
   private readonly _apiService = inject(ApiService);
   private readonly _toastr = inject(ToastrService);
   protected readonly payments = signal<Payment[]>([]);

   private _fetchPayments(): void {
     // ...
   }

   // Bad
   constructor(private apiService: ApiService) {}
   ```

5. **Subscription Hygiene:** Always clean up long-lived subscriptions (HTTP polling, router events, valueChanges) with `takeUntilDestroyed()`.
6. **Formatting:** Run Prettier (configured with `prettier-plugin-organize-imports` and `prettier-plugin-tailwindcss`) on all modified `.ts`, `.html`, and `.scss` files.

## 3. Components & State Management

1. **Standalone Default & File Separation:** All components must be standalone (never create `NgModule`s), one component class per file, placed in its own folder under `components/<kebab-name>/` (see [ARCHITECTURE.md](./ARCHITECTURE.md) §1.2). Always separate templates into `.component.html` (NEVER use inline `template: ...`). Create `.component.scss` only when custom SCSS beyond Tailwind is needed (avoid empty `.scss` files).
2. **Change Detection:** Every `@Component` MUST explicitly declare `changeDetection: ChangeDetectionStrategy.OnPush`.
3. **Encapsulation & Prefix:** Members accessed by the template must be `protected readonly` or `public` (no leading underscore). Internal dependencies, properties, and helper methods must be `private` with a leading underscore (e.g. `private readonly _toastr = inject(ToastrService);`, `private _resetState(): void { ... }`).
4. **Signals:** Use `signal()`, `computed()`, `input()`, and `output()` for reactive state and component I/O. Do NOT use `mutate`; use `set()` or `update()`.
5. **Control Flow:** Use native `@if`, `@for (item of items; track item.id)`, and `@switch`. NEVER use `*ngIf`, `*ngFor`, `*ngSwitch`, `ngClass`, `ngStyle`, or `CommonModule`.
6. **Dynamic Class Bindings:** When binding multiple dynamic/conditional classes on an element, do NOT stack multiple repeated `[class.<name>]` bindings. Instead, use native `[class]` object syntax with **exactly one class per property key** (do NOT group multiple space-separated classes into a single key). For a single isolated class toggle, `[class.<name>]="condition"` is acceptable. NEVER use `ngClass`.

   ```html
   <!-- Good: Native [class] object binding with one class per property -->
   <button
     type="button"
     [class]="{
       'bg-white': isSandbox(),
       'text-primary-800': isSandbox(),
       'shadow-xs': isSandbox(),
       'dark:bg-gray-800': isSandbox(),
       'text-gray-500': !isSandbox()
     }"
   >
     Sandbox
   </button>

   <!-- Bad: Stacking multiple individual [class.<name>] bindings -->
   <button
     type="button"
     [class.bg-white]="isSandbox()"
     [class.text-primary-800]="isSandbox()"
   >
     Sandbox
   </button>

   <!-- Bad: Grouping multiple space-separated classes into one property key -->
   <button
     type="button"
     [class]="{
       'bg-white text-primary-800 shadow-xs': isSandbox(),
       'text-gray-500': !isSandbox()
     }"
   >
     Sandbox
   </button>
   ```

7. **Shared UI Primitives:** Reuse existing components from `src/app/shared/components/` before building new UI primitives:
   - `app-button` (`app/shared/components/button`)
   - `app-badge` (`app/shared/components/badge`)
   - `app-chip` (`app/shared/components/chip`)
   - `app-dialog` (`app/shared/components/dialog`)
   - `app-toastr` + `ToastrService` (`app/shared/components/toastr`)
8. **UI Copy & Internationalization (`Transloco`):** **AdminPortal** uses concise, hardcoded Operational English directly in templates/components for Phase 1 (aligned with [PRODUCT.md](../PRODUCT.md)). `@jsverse/transloco` (`public/i18n/en.json` and `public/i18n/id.json`) remains configured for future bilingual activation when requested.

## 4. Forms & API Communication

1. **Reactive Forms Only:** Always use strongly typed Reactive Forms (`NonNullableFormBuilder` / `FormBuilder`, `FormGroup`, `FormControl`). NEVER use template-driven forms (`[(ngModel)]`).
2. **Material Form Fields (`fuse-mat-small` + `floatLabel="always"`):** Every `<mat-form-field>` MUST use `class="fuse-mat-small w-full"` and `floatLabel="always"` with an inner `<mat-label>` (and optional `subscriptSizing="dynamic"` for compact inline fields). **NEVER set `appearance="outline"`** on `<mat-form-field>` — Fuse styles default Material form fields globally via `fuse-mat-small`.

   ```html
   <!-- Good -->
   <mat-form-field class="fuse-mat-small w-full" floatLabel="always">
     <mat-label>Email Address</mat-label>
     <input
       id="email"
       matInput
       type="email"
       [formControl]="signInForm.controls.email"
       placeholder="admin@siglab.co.id"
       autocomplete="email"
     />
     @if (signInForm.controls.email.hasError('required') && signInForm.controls.email.touched) {
       <mat-error>Email address is required</mat-error>
     }
   </mat-form-field>

   <!-- Bad: Do NOT use appearance="outline" or omit floatLabel="always" -->
   <mat-form-field appearance="outline" class="fuse-mat-small w-full">
     ...
   </mat-form-field>
   ```

3. **ApiService Exclusively:** Never inject `HttpClient` directly in domain/feature services. Always inject and use `ApiService` (`private readonly _api = inject(ApiService);`) with per-resource `${environment.apiUrl}/admin/...` base URL constants, JSDoc section dividers, and explicit query parameter objects passed directly to `getPaginated<T[]>(url, { page, perPage, search, ... })` (`ApiService` strips `undefined`/`null`/`''` automatically):
   - `getPaginated<T[]>(url, params)`
   - `getData<T>(url, params)`
   - `postData<T>(url, body)`
   - `putData<T>(url, body)`
   - `patchData<T>(url, body)`
   - `deleteData(url)`
4. **Pagination & Query Contract:** All paginated list queries MUST use `be-sig-pay-2` strict `camelCase` query keys: `page`, `perPage`, `search`, `sortField`, `sortDirection`, plus module-specific filters (never `pageSize`).
   - Do **NOT** redeclare `BaseQueryParams` fields (`page`, `perPage`, `search`, `sortField`, `sortDirection`) or a duplicate `SortDirection` type in `<module>.types.ts`. Instead, import `QueryParams` from `'app/core/api/api.types'` and compose each module's filter state:

   ```typescript
   import { QueryParams } from 'app/core/api/api.types';

   export interface <Entity>FilterState {
     isActive?: boolean;
   }

   export type <Entity>QueryParams = QueryParams<<Entity>FilterState>;
   ```
5. **Status Mutations:** All status changes (currently only activate/deactivate **Tenant**; **Vendor**, **VendorAccount**, **PaymentMethod**, **PaymentChannel**, and **VendorChannel** admin resources are read-only and expose no status mutation) MUST use HTTP `PUT` via `this._apiService.putData(`${url}/status`, { isActive })`.
6. **Error Handling:** Read structured backend errors via `ApiError` (`errorCode`, `message`, `validationErrors`, `requestId`, `status`) matching `be-sig-pay-2`'s `ApiExceptionHandler` envelope. Surface field-level `validationErrors` on the corresponding Reactive Form controls and general errors via `ToastrService`.

## 5. Security & Testing Hygiene

1. **Zero Cardholder Data:** Never create form controls or types for PAN, CVV, or card expiry. `CREDIT_CARD` payments strictly execute via `REDIRECT_URL` or auto-submitted `FORM_POST` to vendor-hosted pages.
2. **One-Time Secrets:** Keep `secretKey` strictly in transient component signals inside the reveal modal; clear immediately on close and never write to browser storage or console logs.
3. **Unit Tests (Vitest):** Write focused unit tests (`*.spec.ts`) for pure logic helpers (checkout routing, cancel/switch guards, RBAC checks, form mappers) and domain services using Vitest (target test runner configured in Foundation F3).
