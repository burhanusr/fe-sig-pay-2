# Product Requirements Document (PRD) — SIG Pay Frontend (`fe-sig-pay-2`)

> **Status:** Active (Phase 1 In Progress)  
> **Document Role:** Single source of truth for frontend product scope, module delivery progress, and Phase 1 release readiness.  
> **Technical References:** [GLOSSARY.md](./GLOSSARY.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [CODE_STYLE.md](./CODE_STYLE.md) · [DESIGN.md](./DESIGN.md) · [Backend API Contract](../../be-sig-pay-2/docs/API_CONTRACT.md)

---

## 1. Product Vision & Objectives

`fe-sig-pay-2` is the unified Angular 19 + Fuse 21 web frontend for **SIG Pay** (PT Saraswanti Indo Genetech). It replaces the legacy `fe-sig-pay` application to achieve 100% parity with `be-sig-pay-2` Phase 1 across two distinct surfaces:

1. **AdminPortal (`/admin/*`):** An RBAC-governed enterprise operations console where SIG staff (`super_admin`, `operator`, `viewer`) configure **Vendor**, **VendorAccount**, **PaymentMethod**, **PaymentChannel**, **VendorChannel**, and **Tenant** records, monitor **Payment** lifecycles and anomalies, inspect **VendorCallback** logs, trigger sandbox demo payments or manual vendor reconciliation, and retry failed **WebhookDelivery** records.
2. **HostedCheckout (`/checkout/:checkoutToken`) & CheckoutSDK (`/sdk/checkout-sdk.js`):** A fast, mobile-first, public payment experience (and embeddable iframe SDK) where end-customers view payment details, freely switch **PaymentChannel** while `PENDING`, complete QRIS/VA/E-Wallet/OTC instructions or vendor-hosted 3DS `CREDIT_CARD` redirects (`REDIRECT_URL` / `FORM_POST`), and trigger sandbox simulator outcomes when testing.

### Core Objectives (Phase 1)
1. **Full `be-sig-pay-2` API Parity:** Cover every Admin Auth, Admin Resource, and Public Hosted Checkout endpoint documented in `be-sig-pay-2/docs/API_CONTRACT.md`.
2. **Strict Domain Alignment:** Use canonical SIG Pay vocabulary ([GLOSSARY.md](./GLOSSARY.md)) across routes, folders, models, and UI copy—eliminating legacy terms (`transactions`, `merchant`, `client`).
3. **RBAC-Aware Operations UI:** Gate navigation items, action buttons, and routes by the authenticated user's `permissions[]` (`super_admin`, `operator`, `viewer`) while relying on backend enforcement as the security boundary.
4. **Zero Cardholder Data & One-Time Secret Hygiene:** Never render PAN/CVV inputs; display `secretKey` / `sandboxSecretKey` / `prodSecretKey` once only in a transient copy modal without persisting secrets client-side.
5. **Language & Future Bilingual Readiness:** **AdminPortal** uses clean, hardcoded Operational English in Phase 1 (matching [PRODUCT.md](../PRODUCT.md) and `Auth`); `@jsverse/transloco` (`en`/`id`) infrastructure remains ready for future bilingual activation or customer-facing **HostedCheckout** copy if enabled.

---

## 2. Actors & Surfaces

| Actor | Role in SIG Pay | Primary Surface |
|---|---|---|
| **Admin Staff (`super_admin`)** | Full access to all modules including **Vendor**, **VendorAccount**, catalog kill-switches, **Tenant** CRUD & key rotation, **Payment** demo/sync, and **WebhookDelivery** retry. | **AdminPortal** (`/sign-in`, `/admin/*`) |
| **Admin Staff (`operator`)** | Read-only on **Vendor**/**Tenant** configs; operational actions on **Payment** (`payments.create_demo`, `payments.reconcile`) and **WebhookDelivery** (`webhooks.retry`). | **AdminPortal** (`/sign-in`, `/admin/*`) |
| **Admin Staff (`viewer`)** | Read-only inspection across **Tenant**, **Vendor**, **Payment**, **VendorCallback**, and **WebhookDelivery** with mutation controls hidden/disabled. | **AdminPortal** (`/sign-in`, `/admin/*`) |
| **End Customer** | Opens **HostedCheckout** directly or via **CheckoutSDK** modal iframe, selects or switches **PaymentChannel**, and completes payment. | **HostedCheckout** (`/checkout/:checkoutToken`) |

---

## 3. Delivery Tracker

**Update rule:** Mark a row `[x]` (`Done`) only when all items in Section 4 (*Module Done Criteria*) are satisfied.

### 3.1 Foundation & Platform Setup

| Done | Order | Item | Depends On | Status | Core Deliverables |
|---|---|---|---|---|---|
| [x] | F1 | **Assets & CheckoutSDK Migration** | — | **Done** | Copy SIG Pay avatars, illustrations, cleaned Lottie animations (`public/lottie/*.json`), and `public/sdk/checkout-sdk.js` into Fuse conventions. |
| [x] | F2 | **SIG Pay Theme & Splash Screen** | — | **Done** | Configure `#1E3A8A` primary (`generatePalette`), `#0F172A` accent, `#F8FAFC` light canvas, SIG Pay semantic tokens, splash screen colors, and prune unused starter themes. |
| [x] | F3 | **Core API Alignment, Environments, Vitest, & Transloco (`en`/`id`)** | F2 | **Done** | Align `src/app/core/api/` with `be-sig-pay-2` (`perPage`, `validationErrors`, `errorCode`), add `src/environments/` (`apiUrl`), configure Vitest unit test runner, switch Transloco to `en` + `id` (remove `tr`), and add planned shared primitives (`app-card`, `app-page-header`, `app-data-table`, `app-data-toolbar`, `app-lottie-icon`). |

### 3.2 Phase 1 Functional Modules

| Done | Order | Module | Depends On | Status | Core Deliverables |
|---|---|---|---|---|---|
| [x] | 1 | **Auth & RBAC Shell** | F3 | **Done** | `/sign-in` with single-use SVG CAPTCHA (`/api/v1/auth/captcha`), lockout feedback, SSO status check (`/api/v1/auth/sso-status`), Sanctum Bearer token handling (`/api/v1/auth/login`, `/me`, `/logout`), RBAC permission guard & directive, Fuse `classic` Deep Navy **AdminPortal** shell, and removal of starter `mock-api`/unused auth routes/widgets. |
| [x] | 3 | **Vendor & Catalog Management** | 1 | **Done** | [vendor-module.md](./spec/vendor-module.md) — 100% read-only URL-synced 5-tab workspace: Master **Vendor** list/detail, server-managed **VendorAccount** inspection (`code`, `name`, parent **Vendor**, `environment` pill, timestamps), **PaymentMethod**, **PaymentChannel**, and **VendorChannel** catalog/limits inspection. |
| [x] | 4 | **Tenant Management** | 1, 3 | **Done** | [tenant-module.md](./spec/tenant-module.md) — Shape A **Tenant** list/detail/create/partial-update, dual-environment (`sandbox`/`production`) **VendorAccount** binding & webhook/redirect URLs, kill-switch resilient editing, status toggle (`PUT .../status`), one-time secret key reveal modal, and immediate per-environment key rotation (`POST .../rotate-keys`). |
| [ ] | 5 | **Payment & VendorCallback Operations** | 1, 4 | **Pending** | **Payment** list with filters (`tenantId`, `environment`, `status`, `anomalyFlag`, `search`), **Payment** detail with **PaymentAttempt** history & **WebhookDelivery** summary, Sandbox Demo Payment creator (`payments.create_demo`), manual vendor status sync (`payments.reconcile`), and **VendorCallback** audit log table. |
| [ ] | 6 | **WebhookDelivery Operations** | 1, 5 | **Pending** | **WebhookDelivery** log list (filter by `tenantId`, `status`, `paymentId`, `event`, `search`), attempt history inspection, and single immediate manual retry (`webhooks.retry`) with clear handling of `409`/`422` guards. |
| [ ] | 7 | **Public HostedCheckout & CheckoutSDK** | F3 | **Pending** | Public mobile-first `/checkout/:checkoutToken` (light-mode only, zero auth), **PaymentMethod**/**PaymentChannel** selection & unlimited channel switching (`POST .../attempts`), instruction rendering (VA copy, QRIS QR, E-Wallet/OTC, 3DS `REDIRECT_URL` & auto-submitting `FORM_POST` with zero PAN/CVV), sandbox simulator trigger (`POST .../simulate`), live status polling/redirect, and verified **CheckoutSDK** iframe integration. |
| [ ] | 2 | **Dashboard / Overview** *(sequenced last)* | 1, 5, 6 | **Pending** | Operational summary cards, payment status/channel charts (ApexCharts), recent payments & anomaly highlights, and quick actions gated by RBAC — backed by a lightweight read-only summary aggregation endpoint to be added in `be-sig-pay-2` when this module starts. |

---

## 4. Module Done Criteria

A module moves to **`Done`** (`[x]`) in Section 3 only when every check passes:

- [ ] Implementation follows [GLOSSARY.md](./GLOSSARY.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [CODE_STYLE.md](./CODE_STYLE.md), and [DESIGN.md](./DESIGN.md).
- [ ] All API requests, query params (`perPage`), response envelopes, error codes (`validationErrors`, `errorCode`), and RBAC permissions match [be-sig-pay-2/docs/API_CONTRACT.md](../../be-sig-pay-2/docs/API_CONTRACT.md).
- [ ] `ng build --configuration development` passes with zero errors.
- [ ] Unit tests (Vitest) cover core logic/services/guards and pass cleanly.
- [ ] Modified files pass Prettier formatting checks.
- [ ] Module row in Section 3 of this PRD is checked off (`[x]`, **Done**).

---

## 5. Phase 1 Scope vs. Non-Goals (Phase 2+)

### In Scope (Phase 1)
- Complete **AdminPortal** parity across all 5 `be-sig-pay-2` backend modules (`Auth`, `Vendor`, `Tenant`, `Payment`, `Webhook`).
- Complete public **HostedCheckout** and **CheckoutSDK** modal iframe flow (Sandbox `simulator` & `e2pay_fiuu`; Production `e2pay_fiuu`).
- Hardcoded Operational English UI across **AdminPortal** in Phase 1 (Transloco `en`/`id` remains installed and ready if bilingual mode is activated later).
- Progressive removal of Fuse starter demo code (`mock-api/`, `example/`, unused auth pages, unused layout widgets).

### Out of Scope for Phase 1 (Deferred to Phase 2+)
- Dynamic routing rule builder UI (`customerTier`, amount tier, priority matrices).
- Admin UI for additional external **Vendor** credential schemas beyond `simulator` and `e2pay_fiuu` (`Midtrans`, `Xendit`, direct BI-SNAP).
- Refund initiation and settlement/MDR financial reporting screens.
- Corporate SSO login button activation (Phase 1 reads `/api/v1/auth/sso-status` only).
- Admin user management CRUD UI (Phase 1 uses seeded admin accounts from `be-sig-pay-2`).

---

## 6. Phase 1 Release Readiness Criteria

`fe-sig-pay-2` Phase 1 is complete when every row in Section 3 is marked **`Done`** and the following end-to-end flows are verified against `be-sig-pay-2`:

- [ ] **Admin Auth & RBAC:** Staff can sign in with SVG CAPTCHA, see lockout errors cleanly, and observe exact role-gated navigation/actions for `super_admin`, `operator`, and `viewer`.
- [ ] **Vendor & Tenant Governance:** Staff inspects server-seeded **VendorAccount** records, `super_admin` binds a **VendorAccount** to a **Tenant**, copies one-time secret keys from the transient modal (zero keys persisted in storage), and rotates keys safely.
- [ ] **HostedCheckout & Channel Switching:** Customer opens `/checkout/:checkoutToken` on mobile and desktop (both standalone and via **CheckoutSDK** iframe), switches **PaymentChannel** freely, completes payment (including sandbox simulator and 3DS `FORM_POST`/`REDIRECT_URL`), and lands on the final status/redirect cleanly.
- [ ] **Operations & Recovery:** Staff creates a sandbox demo **Payment**, inspects `attempts` and **VendorCallback** logs, triggers manual status sync, and retries a failed **WebhookDelivery**.
- [ ] **Clean Fuse Boundary:** `src/@fuse/` remains untouched, starter `mock-api/` and demo routes are removed, and production build (`ng build`) passes within budget.
