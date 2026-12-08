# Architecture — SIG Pay Frontend (`fe-sig-pay-2`)

> **Document Role:** Module boundaries, routing/guard isolation, API & state architecture, **HostedCheckout** / **CheckoutSDK** flows, and Fuse integration rules.  
> **Related Docs:** [PRD.md](./PRD.md) · [GLOSSARY.md](./GLOSSARY.md) · [CODE_STYLE.md](./CODE_STYLE.md) · [DESIGN.md](./DESIGN.md) · [Backend API Contract](../../be-sig-pay-2/docs/API_CONTRACT.md)

---

## 1. High-Level Structure

`fe-sig-pay-2` is an Angular 19 standalone application built on Fuse 21. It strictly separates **infrastructure (`core/`)**, **reusable UI primitives (`shared/`)**, **Fuse layout chrome (`layout/`)**, and **feature modules (`modules/`)**:

```text
src/
├── @fuse/                  # Untouched Fuse framework core (except auto-generated user-themes.scss)
├── environments/           # environment.ts (prod) & environment.development.ts (dev) with apiUrl
├── styles/                 # App-level overrides (styles.scss, splash-screen.css, vendors.scss)
└── app/
    ├── core/
    │   ├── api/            # ApiService, ApiError, PaginatedResponse, BaseQueryParams
    │   ├── auth/           # AuthService, authInterceptor, AuthGuard, NoAuthGuard, RBAC permission guard/directive
    │   ├── icons/          # Heroicons SVG icon registration
    │   ├── navigation/     # RBAC-filtered AdminPortal navigation items
    │   └── transloco/      # TranslocoHttpLoader (en default, id)
    ├── layout/             # Fuse layouts: classic (AdminPortal) & empty (Auth, HostedCheckout)
    ├── shared/
    │   ├── components/     # Active: badge, button, chip, dialog, toastr | Planned: card, page-header, data-table, data-toolbar, lottie-icon
    │   └── utils/          # Shared pure utilities (e.g., color.util.ts)
    └── modules/
        ├── auth/           # /sign-in (Login + SVG CAPTCHA + SSO status)
        ├── admin/          # /admin/* (per-module: dashboard, vendors, tenants, payments, webhooks — each with *.routes.ts)
        ├── checkout/       # /checkout/:checkoutToken (Public HostedCheckout)
        └── error/          # /error/* (error-403, error-404 — each with *.routes.ts)
public/
├── fonts/                  # Inter var
├── i18n/                   # en.json, id.json (remove tr.json in F3)
├── icons/                  # Heroicons & Material SVG sprite sets
├── images/
│   ├── avatars/            # profile.png
│   └── illustrations/      # finance-user.png
├── lottie/                 # Cleaned Lottie JSON animations (alert.json, wallet.json, ...)
└── sdk/
    └── checkout-sdk.js     # Standalone vanilla JS modal iframe SDK (/sdk/checkout-sdk.js)
```

---

## 2. Routing, Layouts, & Guard Boundaries

The application exposes three strictly separated route zones in `src/app/app.routes.ts`:

| Zone | Base Path | Layout | Guards | Auth Header |
|---|---|---|---|---|
| **Auth (Guest)** | `/sign-in` | `empty` | `NoAuthGuard` | None (except `/api/v1/auth/logout` when authenticated) |
| **AdminPortal** | `/admin/*` | `classic` | `AuthGuard` + `PermissionGuard` (per child route) | `Authorization: Bearer <token>` via `authInterceptor` |
| **HostedCheckout (Public)** | `/checkout/:checkoutToken` | `empty` | **None** (100% public) | **Never** attaches Bearer token |

### AdminPortal Child Routes (`/admin/*`)
Follow canonical [GLOSSARY.md](./GLOSSARY.md) naming:
- `/admin/dashboard` — Overview (any authenticated admin)
- `/admin/vendors` — **Vendor**, **VendorAccount**, **PaymentMethod**, **PaymentChannel**, **VendorChannel** (`vendors.view` / `vendors.manage`)
- `/admin/tenants` — **Tenant** registry, environment bindings, key rotation (`tenants.view` / `tenants.manage`)
- `/admin/payments` — **Payment** list/detail + **PaymentAttempt** history + **VendorCallback** audit log (`payments.view`, `payments.create_demo`, `payments.reconcile`)
- `/admin/webhooks` — **WebhookDelivery** list & manual retry (`webhooks.view`, `webhooks.retry`)

### Public HostedCheckout Isolation
- `/checkout/:checkoutToken` must work for anonymous end-customers AND when an admin happens to have a Sanctum token in the same browser.
- `authInterceptor` MUST NOT attach `Authorization: Bearer ...` headers to `/api/v1/checkout/*` requests, and a `401` on public checkout must NEVER redirect a customer to `/sign-in`.

---

## 3. Authentication & RBAC Architecture

- **Login flow (`/sign-in`):**
  1. Fetch single-use SVG CAPTCHA from `GET /api/v1/auth/captcha` (`captchaId`, `imageDataUri`, `expiresInSeconds`) and optional SSO readiness from `GET /api/v1/auth/sso-status`.
  2. Submit `{ email, password, captchaId, captchaCode }` to `POST /api/v1/auth/login`.
  3. On any login failure (wrong credentials, expired/invalid CAPTCHA, or lockout `429`), immediately refresh the CAPTCHA since CAPTCHAs are single-use.
  4. Store Sanctum `accessToken` and hydrate current admin user + `permissions[]` via `GET /api/v1/auth/me` on bootstrap/refresh.
- **RBAC Enforcement (UX Layer):**
  - Backend Gates (`can:<permission>`) are the authoritative security boundary.
  - Frontend uses `AuthService.hasPermission(permission)` (signal-backed), a route `PermissionGuard`, and a structural/attribute permission helper to hide/disable unauthorized routes, nav items, and mutation actions (`super_admin`, `operator`, `viewer`).
- **One-Time Secret Hygiene:**
  - `sandboxSecretKey`, `prodSecretKey`, and rotated `secretKey` live strictly in component-local ephemeral signal state while the one-time reveal modal is open, and are cleared on modal close. Never store secrets in `localStorage`, `sessionStorage`, or global services.

---

## 4. API Layer & Contract Alignment

All domain services communicate with `be-sig-pay-2` exclusively through `ApiService` (`src/app/core/api/api.service.ts`) using `environment.apiUrl`.

### Contract Rules (`be-sig-pay-2/docs/API_CONTRACT.md`)
- **Success envelope:** `{ success: true, message?: string, data: T }` (unwrapped by `ApiService`).
- **Paginated envelope:** Standard Laravel paginator inside `data` (`current_page`, `data: T[]`, `last_page`, `per_page`, `total`, `links`, etc.).
- **Query parameters (strict `camelCase`):** `page`, `perPage`, `search`, `sortField`, `sortDirection`, plus module-specific filters.
- **Error envelope (`ApiExceptionHandler`):**
  ```json
  {
    "status": 422,
    "errorCode": "VALIDATION_ERROR",
    "message": "The given data was invalid.",
    "timestamp": "2026-12-06T12:00:00Z",
    "requestId": "9f1a...",
    "validationErrors": [{ "field": "amount", "message": "..." }]
  }
  ```

### Known Alignment Required (Foundation F3)
The initial `src/app/core/api/` copied into `fe-sig-pay-2` has two discrepancies against `be-sig-pay-2/docs/API_CONTRACT.md` that MUST be aligned in Foundation F3 before building feature modules:
1. `BaseQueryParams` in `api.types.ts` currently uses `pageSize` → rename to **`perPage`** to match all `be-sig-pay-2` paginated endpoints.
2. `ApiService.handleHttpError()` currently checks `errorBody.validation_errors || errorBody.errors` → update to prioritize **`errorBody.validationErrors`** (`camelCase`) and normalize **`errorCode`** (`camelCase`) on `ApiError`.

---

## 5. HostedCheckout & CheckoutSDK Flow

### HostedCheckout (`/checkout/:checkoutToken`)
1. **Load session:** `GET /api/v1/checkout/{checkoutToken}` returns payment summary (`tenantName`, `amount`, `status`, `expiresAt`, `redirectUrl`, `isSandbox`), `activeAttempt` (nullable), and grouped `availablePaymentChannels` by **PaymentMethod**.
2. **Select or switch channel:** `POST /api/v1/checkout/{checkoutToken}/attempts` with `{ paymentChannel }`. Customers can switch channels unlimited times while `Payment.status === 'PENDING'`.
3. **Render `activeAttempt.instruction`:**
   - `VA_NUMBER` → display bank VA number in `font-mono` with one-click copy + payment steps.
   - `QR_STRING` / `QR_IMAGE` → render scannable QR code on a high-contrast light card.
   - `REDIRECT_URL` → redirect browser (or open vendor hosted page for E-Wallet / 3DS `CREDIT_CARD`).
   - `FORM_POST` → dynamically build and submit a hidden `<form method="POST">` with `instruction.form.action` and `instruction.form.fields` to vendor-hosted 3DS page. **Never render card number/CVV inputs.**
4. **Sandbox simulation:** When `isSandbox === true` and `activeAttempt.vendorCode === 'simulator'`, expose a sandbox-only control calling `POST /api/v1/checkout/{checkoutToken}/simulate` (`{ status: "PAID" | "FAILED" }`).
5. **Status polling & return handling:** Poll `GET /api/v1/checkout/{checkoutToken}` while `PENDING` (respecting `throttle:60,1` — e.g., every 4–5s, stopping on terminal status `PAID`/`FAILED`/`EXPIRED`/`CANCELLED` or component destroy). Handle vendor return landings cleanly and notify parent window via `postMessage` when embedded inside **CheckoutSDK**.

### CheckoutSDK (`public/sdk/checkout-sdk.js`)
- Served statically at `/sdk/checkout-sdk.js` as zero-dependency vanilla JS (`window.PayGateway.open(checkoutUrl, { onSuccess, onFailed, onClose })`).
- Opens **HostedCheckout** inside a responsive modal `<iframe>` and listens for `window.postMessage` lifecycle events from **HostedCheckout**.

---

## 6. Fuse Boundary & Starter Cleanup

- **`src/@fuse/` is read-only:** Never edit core files in `src/@fuse/`. Only `src/@fuse/styles/user-themes.scss` changes automatically via Tailwind build.
- **Incremental starter removal:** Do not build new features on top of `src/app/mock-api/`. Remove `mock-api/`, `modules/admin/example/`, `modules/landing/home/`, non-SIG Pay auth routes (`sign-up`, `forgot-password`, `reset-password`, `unlock-session`, `confirmation-required`), and unused layout widgets (`quick-chat`, `messages`, `shortcuts`) when Module 1 (Auth & RBAC Shell) replaces the starter shell.
- **State management:** Prefer Angular Signals (`signal()`, `computed()`) inside component-local or module-scoped services; reserve RxJS for HTTP streams (`ApiService`), router events, and interval polling (always cleaned up with `takeUntilDestroyed()`).
