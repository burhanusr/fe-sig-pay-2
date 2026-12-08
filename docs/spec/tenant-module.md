# Tenant Management Specification (`fe-sig-pay-2`)

> **Status:** Implemented  
> **Module:** `Tenant Management` (`/admin/tenants`)  
> **Related Docs:** [PRD.md](../PRD.md) · [GLOSSARY.md](../GLOSSARY.md) · [ARCHITECTURE.md](../ARCHITECTURE.md) · [CODE_STYLE.md](../CODE_STYLE.md) · [DESIGN.md](../DESIGN.md) · [PRODUCT.md](../../PRODUCT.md) · [Backend API Contract](../../../be-sig-pay-2/docs/API_CONTRACT.md)

## Problem Statement

Internal PT Saraswanti Indo Genetech staff (`super_admin`, `operator`, and `viewer`) need a clear, secure **AdminPortal** screen to onboard internal applications (**Tenant**), configure isolated Sandbox and Production **VendorAccount** bindings and webhook/redirect URLs, suspend compromised applications without deleting transaction history, and safely copy one-time generated or rotated API secret keys. Without strict separation of Sandbox vs. Production configuration, explicit handling of inactive bound **VendorAccount** records during vendor kill-switches, non-dismissible one-time secret reveal hygiene, and explicit destructive confirmations for immediate key revocation, operators risk breaking live integrations or permanently losing newly generated credentials.

## Solution

Build `/admin/tenants` as a clean **Shape A** **AdminPortal** workspace designed under **SIG Pay 2.0 ("The Financial Control Vault")** and `/impeccable` **Operate** mode, delivering full 1-to-1 parity with all 6 `be-sig-pay-2` Tenant Admin endpoints (`GET`, `POST`, `GET /{id}`, `PUT /{id}`, `PUT /{id}/status`, `POST /{id}/rotate-keys`). Reuse all shared UI primitives (`app-page-header`, `app-data-toolbar`, `app-data-table`, `app-button`, `app-badge`, `app-chip`, `app-dialog`, `ToastrService`), enforce strict RBAC gating (`tenants.view` vs. `tenants.manage`), isolate Sandbox vs. Production form sections, preserve kill-switch resilience on edits, and confine one-time secret keys exclusively to a transient reveal dialog with zero client-side storage persistence.

## User Stories

### Tenant Listing & Detail Inspection
1. As an authenticated staff member with `tenants.view`, I want `/admin/tenants` to list all **Tenant** records (`GET /api/v1/admin/tenants`) with `search` (by `name` or `appId`), `isActive` filter, sorting (`name`, `appId`, `createdAt`, `isActive`), and pagination (`perPage`), displaying `Name`, `font-mono` `appId`, **Sandbox** default **VendorAccount** summary (or `Unassigned`), **Production** default **VendorAccount** summary (or `Unassigned`), and `Active` / `Inactive` status badge.
2. As an authenticated staff member with `tenants.view`, I want to open a read-only **Tenant** Detail dialog (`GET /api/v1/admin/tenants/{id}`) showing `name`, `appId`, copyable `sandboxApiKey` and `prodApiKey` in `font-mono text-md`, assigned Sandbox and Production **VendorAccount** details, all four per-environment webhook and redirect URLs, active status, timestamps, and zero secret keys.
3. As an authenticated staff member using **AdminPortal** in light or dark mode, I want `/admin/tenants` and all of its dialogs to render with full light/dark parity, clear loading/empty/error states, and WCAG 2.1 AA keyboard/focus accessibility.

### Tenant Creation & Partial Update
4. As a `super_admin` with `tenants.manage`, I want to open a Create **Tenant** `app-dialog` (`POST /api/v1/admin/tenants`) organized into three clear sections—**General** (`name` max 150, lowercase slug `appId` matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`), **Sandbox Configuration** (`sandboxVendorAccountId` dropdown of active Sandbox **VendorAccount** options plus `None / Unassigned`, `sandboxWebhookUrl`, `sandboxDefaultRedirectUrl`), and **Production Configuration** (`prodVendorAccountId` dropdown of active Production **VendorAccount** options plus `None / Unassigned`, `prodWebhookUrl`, `prodDefaultRedirectUrl`)—using `fuse-mat-small` and `floatLabel="always"`.
5. As a `super_admin` with `tenants.manage`, I want editing an existing **Tenant** (`PUT /api/v1/admin/tenants/{id}`) to display `appId` as read-only/immutable, exclude `isActive` (managed exclusively via status toggle), allow explicitly clearing any nullable **VendorAccount** binding or URL by submitting `null`, and map backend `validationErrors` directly onto the matching Reactive Form controls.
6. As a `super_admin` editing a **Tenant** during an emergency **Vendor** or **VendorAccount** kill-switch, I want an already-bound inactive **VendorAccount** to remain selectable and displayed as `(Inactive)` in the dropdown so that I can still edit `name` or webhook/redirect URLs without triggering vendor re-validation errors.

### One-Time Secret Reveal Hygiene
7. As a `super_admin`, I want a successful **Tenant** creation (`POST /api/v1/admin/tenants`) to immediately open a non-backdrop-dismissible (`disableClose: true`) One-Time Secret Reveal dialog displaying an amber warning banner (*"Copy and store these secret keys now. They will never be shown again."*), `sandboxApiKey` + `sandboxSecretKey` and `prodApiKey` + `prodSecretKey` in `font-mono text-md`, one-click copy buttons with `Copied` feedback, and an explicit confirmation checkbox before closing.
8. As a security administrator, I want `sandboxSecretKey`, `prodSecretKey`, and rotated `secretKey` values to live strictly in component-local ephemeral signal state while the reveal dialog is open, be cleared on dialog close, and never be written to `localStorage`, `sessionStorage`, `TenantsService`, or console logs.

### Key Rotation & Status Suspension
9. As a `super_admin` with `tenants.manage`, I want clicking `Rotate Keys` on a **Tenant** row to open a destructive confirmation dialog letting me choose `Sandbox` or `Production` with an explicit warning about **immediate revocation** (no grace period), call `POST /api/v1/admin/tenants/{id}/rotate-keys`, and automatically transition into the One-Time Secret Reveal dialog showing only the rotated environment's new `apiKey`, `secretKey`, and `rotatedAt`.
10. As a `super_admin` with `tenants.manage`, I want deactivating an active **Tenant** (`PUT /api/v1/admin/tenants/{id}/status`) to require a destructive confirmation dialog warning that all S2S payment requests from that **Tenant** will immediately fail with `403 TENANT_INACTIVE`, while re-activating an inactive **Tenant** executes cleanly with a `ToastrService` toast (and no `Delete` action exists).

### RBAC Gating
11. As an `operator` or `viewer` (holding `tenants.view` without `tenants.manage`), I want full read, search, filter, sort, pagination, and detail-dialog access on `/admin/tenants`, while `Add Tenant`, `Edit`, `Rotate Keys`, and `Activate/Deactivate` controls are hidden cleanly and status renders as a read-only `app-badge`.

## Implementation Decisions

### Module Architecture & Shape A Discipline (`ARCHITECTURE.md` & `CODE_STYLE.md`)
- Strictly follows **Shape A** under `src/app/modules/admin/tenants/`:
  - Root flat files only: `tenants.component.{ts,html}`, `tenants.routes.ts`, `tenants.service.{ts,spec.ts}`, `tenants.types.ts`, `tenants.util.{ts,spec.ts}`.
  - All dialogs live in individual `kebab-case` folders under `components/<name>-dialog/` with separate `.component.html` templates (zero inline `template:`, one `@Component` per file, no `dialogs/` or `helpers/` folders): `tenant-detail-dialog`, `tenant-form-dialog`, `tenant-secret-reveal-dialog`, `tenant-rotate-keys-dialog`, and `tenant-status-confirm-dialog`.
- Strict Angular 19 compliance: standalone components, explicit `ChangeDetectionStrategy.OnPush`, `inject()`, Signals, native `@if`/`@for`/`@switch`, strict `[class]` object bindings (one class per key), leading `_` on `private` members, Reactive Forms with `fuse-mat-small` + `floatLabel="always"` (never `appearance="outline"`), and Hardcoded Operational English UI copy.
- **API & Types Contract:**
  - `tenants.types.ts` uses UUID `string` IDs matching `TenantResource`, `TenantCreatedResource`, and `TenantKeyRotatedResource` 1-to-1, and composes `TenantFilterState` with `QueryParams<TenantFilterState>` from `app/core/api/api.types` (never redeclaring `BaseQueryParams`).
  - `TenantsService` injects `ApiService` (`private readonly _api = inject(ApiService);`), defines `private readonly _tenantsUrl = `${environment.apiUrl}/admin/tenants`;`, returns `Observable<PaginatedResponse<Tenant[]>>` from `getTenants()`, and covers all 6 endpoints (`getTenants`, `getTenant`, `createTenant`, `updateTenant`, `updateTenantStatus`, `rotateTenantKeys`).
  - `TenantFormDialogComponent` loads active Sandbox and Production **VendorAccount** dropdown options via `VendorsService.getVendorAccounts(...)` and merges any currently assigned inactive account into the select list with an `(Inactive)` label during edit mode.
- **Design & Craft (`/impeccable` Operate Mode + `DESIGN.md`):**
  - Restrained `#1E3A8A` primary CTA (`Add Tenant`, `Save`), functional status badges (`success` Active, `danger` Inactive/Deactivate/Rotate, `warn` Sandbox/One-Time Secret warning), `font-mono text-md` for `appId`, `apiKey`, `secretKey`, and URLs, full light/dark mode parity, Heroicons `svgIcon` only, zero hardcoded hex.

## Testing Decisions

- **What Makes a Good Test**: Verify observable contracts—API endpoint paths and `QueryParams` forwarding, create/partial-update payload shaping (explicit `null` clearing, `appId` immutability), inactive bound vendor-account preservation, one-time secret modal display and clearing on close, destructive rotate/deactivate confirmations, and RBAC visibility—using Vitest.
- **Testing Seams**:
  1. **Service Contract Seam (`tenants.service.spec.ts`)**: Mock `ApiService` and verify all 6 `${environment.apiUrl}/admin/tenants` endpoint calls, explicit query params (`perPage`, `search`, `isActive`, `sortField`, `sortDirection`), `PUT .../status`, and `POST .../rotate-keys`.
  2. **Pure Logic Seam (`tenants.util.spec.ts`)**: Test `buildTenantCreatePayload`, `buildTenantUpdatePayload` (omitting `appId` and `isActive`, converting blank nullable URLs/vendor account IDs to `null`), `mergeBoundVendorAccountOption` (preserving inactive bound account on edit), and `applyTenantValidationErrors`.
  3. **Component Behavior Seam (Vitest specs)**: Verify `TenantsComponent` RBAC gating (`tenants.manage` vs `tenants.view`), `TenantFormDialogComponent` (`appId` disabled/immutable on edit, explicit `null` clearing, inactive vendor account option preserved), `TenantSecretRevealDialogComponent` (both Create dual-env and Rotate single-env modes, confirm-before-close gate, zero storage writes), and `TenantRotateKeysDialogComponent` / `TenantStatusConfirmDialogComponent` destructive confirmation flow.
  4. **Build, Format, & Visual Craft Seam**: `npx.cmd vitest run`, `npx.cmd ng build --configuration development`, Prettier, and `impeccable detect --json --changed`.
- **Prior Art**: Follows the Shape A and Vitest testing conventions established in `src/app/modules/admin/vendors/`.

## Out of Scope

- Creating or editing **VendorAccount** records inline from the **Tenant** form (admins manage **VendorAccount** records in `/admin/vendors`).
- Deleting **Tenant** records (no `DELETE` endpoint; status toggle only).
- S2S HMAC request testing playground inside the Admin UI.
- Viewing **Payment** or **WebhookDelivery** tables embedded inside `/admin/tenants` (covered in Modules 5 and 6).

## Further Notes

- Before editing UI templates during implementation, read `.agents/skills/impeccable/reference/craft-floor.md` per the `/impeccable` skill workflow and run `impeccable detect --json --changed` upon completion.
- Upon completing implementation and verification, update this spec's status to `Implemented` and check off **Module 4 (`Tenant Management`)** (`[x]`, **Done**) in [PRD.md](../PRD.md).
