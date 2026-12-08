# Vendor & Catalog Management Specification (`fe-sig-pay-2`)

> **Status:** Implemented  
> **Module:** `Vendor & Catalog Management` (`/admin/vendors`)  
> **Related Docs:** [PRD.md](../PRD.md) · [GLOSSARY.md](../GLOSSARY.md) · [ARCHITECTURE.md](../ARCHITECTURE.md) · [CODE_STYLE.md](../CODE_STYLE.md) · [DESIGN.md](../DESIGN.md) · [PRODUCT.md](../../PRODUCT.md) · [Backend API Contract](../../../be-sig-pay-2/docs/API_CONTRACT.md) · [ADR 0005](../../../be-sig-pay-2/docs/adr/0005-server-managed-vendor-account-credentials.md)

## Problem Statement

Internal PT Saraswanti Indo Genetech staff (`super_admin`, `operator`, and `viewer`) need a single, dense, high-trust **AdminPortal** workspace to govern external payment gateways (**Vendor**), inspect server-managed Sandbox and Production merchant accounts (**VendorAccount** — read-only per ADR 0005, with secrets isolated strictly in server `.env`), control checkout presentation across the two-tier canonical catalog (**PaymentMethod** and **PaymentChannel**), and tune per-gateway channel limits and cancellation behavior (**VendorChannel**). Without a unified, RBAC-aware UI that clearly exposes credential readiness (`credentialsConfigured`) without ever transmitting secrets over HTTP and requires explicit destructive confirmations on high-blast-radius kill-switches, operators risk losing visibility into gateway readiness or disabling live payment channels without understanding the operational impact.

## Solution

Build `/admin/vendors` as a URL-synced, 100% read-only five-tab **AdminPortal** workspace designed under **SIG Pay 2.0 ("The Financial Control Vault")** and `/impeccable` **Operate** mode—providing 1-to-1 coverage of all 7 read-only `be-sig-pay-2` `GET` Vendor API endpoints across **Vendors**, **Vendor Accounts**, **Payment Methods**, **Payment Channels**, and **Vendor Channels**. Reuse the project's shared UI primitives (`app-page-header`, `app-card`, `app-data-toolbar`, `app-data-table`, `app-button`, `app-badge`, `app-dialog`), render strictly read-only for all roles (including `super_admin`), and offer direct cross-tab drill-down filters.

## User Stories

### Workspace Navigation & Cross-Tab Flow
1. As an authenticated staff member with `vendors.view`, I want `/admin/vendors` to present a clean **URL-synced 5-tab workspace** (**Vendors**, **Vendor Accounts**, **Payment Methods**, **Payment Channels**, **Vendor Channels**) while keeping the Deep Navy sidebar uncluttered with one `Vendors` navigation item, so that I can bookmark, share, or refresh any sub-view directly.
2. As an authenticated staff member browsing the **Vendors** tab, I want clicking a **Vendor**'s account count or channel count to jump directly to the **Vendor Accounts** or **Vendor Channels** tab pre-filtered by that `vendorId`, so that I can audit a gateway's configuration in one click.
3. As an authenticated staff member using **AdminPortal** in light or dark mode, I want all five tabs, toolbars, dense ledger tables, badges, and dialogs to render with full light/dark parity, monospace financial/code columns (`font-mono text-md`), and clear skeleton/empty/error states, so that long operational sessions remain calm and scannable.

### Master Vendor Registry & Global Kill-Switch
4. As an admin with `vendors.view`, I want to list all seeded **Vendor** records (`GET /api/v1/admin/vendors`) with `search`, `isActive` filter, sorting (`name`, `code`, `createdAt`, `isActive`), and pagination (`perPage`), displaying canonical code (`simulator`, `e2pay_fiuu`), display name, active status badge, and summary links.
5. As an admin with `vendors.view`, I want to inspect a **Vendor** detail view (`GET /api/v1/admin/vendors/{id}`) in a concise detail dialog/drawer showing its linked **VendorAccount** count, **VendorChannel** count, and mapped channel list, so that I can verify gateway readiness quickly.
6. As a `super_admin` with `vendors.manage`, I want deactivating a **Vendor** (`PUT /api/v1/admin/vendors/{id}/status`) to open a destructive confirmation dialog explaining that new payments will be blocked while in-flight attempts and callbacks continue normally, so that a global kill-switch is never triggered accidentally.
7. As a `super_admin`, I want activating an inactive **Vendor** to re-enable it cleanly and show a confirmation toast via `ToastrService`.

### VendorAccount Read-Only Inspection (ADR 0005)
8. As an admin with `vendors.view`, I want to list **VendorAccount** records (`GET /api/v1/admin/vendor-accounts`) with `search`, filters (`vendorId`, `environment`, `isActive`), sorting, and pagination, showing account `code` (`font-mono`), display name, parent **Vendor**, explicit `SANDBOX` (amber) vs. `PRODUCTION` (primary/navy) environment pill, `credentialsConfigured` readiness badge, `configuredCredentialKeys` summary chips/count (never secret values), and read-only status badge.
9. As an admin with `vendors.view` (including `super_admin`), I want the **Vendor Accounts** tab to be strictly read-only with clear server-managed guidance (no `Add Vendor Account` button, no Edit dialog, and no `isActive` toggle), so that merchant credentials and accounts are governed exclusively via server `.env` and seeders per ADR 0005.

### Two-Tier Payment Catalog (`PaymentMethod` & `PaymentChannel`)
14. As an admin with `vendors.view`, I want to list **PaymentMethod** groups (`GET /api/v1/admin/payment-methods`) ordered by `sortOrder` with `search`, `isActive` filter, pagination, channel count, and quick drill-down to **Payment Channels** filtered by `paymentMethodId`.
15. As a `super_admin` with `vendors.manage`, I want to edit a **PaymentMethod**'s display `name` and integer `sortOrder` (`PUT /api/v1/admin/payment-methods/{id}`) in an `app-dialog`, and require a destructive confirmation dialog before disabling an entire **PaymentMethod** category (`PUT /api/v1/admin/payment-methods/{id}/status`), so that disabling an entire payment category (e.g., all Virtual Accounts) is deliberate.
16. As an admin with `vendors.view`, I want to list canonical **PaymentChannel** entries (`GET /api/v1/admin/payment-channels`) with `search`, filters (`paymentMethodId`, `isActive`), sorting, and pagination, showing canonical code in `font-mono`, display name, parent **PaymentMethod**, `sortOrder`, mapped **VendorChannel** count, and status.
17. As a `super_admin` with `vendors.manage`, I want to edit a **PaymentChannel**'s display `name` and `sortOrder` (`PUT /api/v1/admin/payment-channels/{id}`) via `app-dialog`, and toggle its global `isActive` flag (`PUT /api/v1/admin/payment-channels/{id}/status`) directly with per-row loading feedback and toast notification.

### VendorChannel Operational Mapping
18. As an admin with `vendors.view`, I want to list **VendorChannel** mappings (`GET /api/v1/admin/vendor-channels`) with `search`, filters (`vendorId`, `paymentChannelId`, `isActive`), sorting, and pagination, showing parent **Vendor**, canonical **PaymentChannel**, `vendorChannelCode` (`font-mono`), IDR `minAmount`–`maxAmount` range (`font-mono tabular-nums`, showing `Unlimited` when `maxAmount` is `null`), `defaultExpiryMinutes`, `supportsCancel` badge, and status.
19. As a `super_admin` with `vendors.manage`, I want to edit a **VendorChannel**'s operational bounds (`minAmount`, nullable `maxAmount`, `defaultExpiryMinutes`, `supportsCancel`) via `app-dialog` (`PUT /api/v1/admin/vendor-channels/{id}`), validating `minAmount >= 0`, `maxAmount >= minAmount` when provided, and `defaultExpiryMinutes >= 1`, and toggle its per-vendor `isActive` flag (`PUT /api/v1/admin/vendor-channels/{id}/status`) directly with per-row loading feedback and toast notification.

### RBAC & Read-Only Mode
20. As an `operator` or `viewer` (holding `vendors.view` without `vendors.manage`), I want full read, search, filter, sort, pagination, and detail access across all five tabs, while all mutation controls (`Edit` actions and status toggle buttons/switches on mutable tabs) are hidden cleanly and statuses appear as read-only `app-badge` pills, so that the console stays uncluttered and never invites `403 Forbidden` clicks.

## Implementation Decisions

### Module Architecture & State Management (`CODE_STYLE.md`)
- Built entirely with standalone Angular 19 components using strict `ChangeDetectionStrategy.OnPush`, `inject()` DI, Signals (`signal()`, `computed()`, `input()`, `output()`), native control flow (`@if`, `@for`, `@switch`), strict `[class]` object bindings (one class per property key, zero `ngClass`/`ngStyle`/`CommonModule`), and leading `_` on all `private` members.
- Feature module owns:
  - Strict `camelCase` TypeScript interfaces matching all 5 `be-sig-pay-2` Vendor API Resources 1-to-1 (`Vendor`, `VendorAccount` with `code`, `configuredCredentialKeys`, `credentialsConfigured`, `PaymentMethod`, `PaymentChannel`, `VendorChannel`, query param types, update payload types) with zero `snake_to_camel` mappers.
  - One concrete `VendorApiService` (`providedIn: 'root'` or module-scoped) injecting `ApiService` exclusively (never `HttpClient`), exposing typed methods for all 13 endpoints using `perPage` pagination and `PUT .../status` (only `GET` endpoints for `vendor-accounts`).
  - Pure, unit-testable helper functions for: formatting IDR amount ranges (`minAmount` / nullable `maxAmount`) and mapping `ApiError.validationErrors` onto Reactive Form controls.
  - Dedicated focused tab components under `/admin/vendors` (URL-synced via query params such as `?tab=vendors|accounts|methods|channels|vendor-channels` plus optional deep-link filter params like `vendorId` or `paymentMethodId`), and focused `app-dialog` modal components for Vendor Detail, PaymentMethod Edit, PaymentChannel Edit, VendorChannel Edit, and Destructive Kill-Switch Confirmation (`Vendor` and `PaymentMethod`).

### Design & Craft Decisions (`DESIGN.md` + `/impeccable` Operate Mode)
- **Surface Mode:** **Operate** ("The Financial Control Vault") — restrained `#1E3A8A` primary reserved exclusively for primary CTAs (`Add Vendor Account`, `Save`), active tab indicator, and focus rings; semantic status colors strictly functional (`success` Active, `danger` Inactive/Kill-Switch, `warn` Sandbox, `info` metadata).
- **Shared Primitives First:** Compose exclusively from `app-page-header`, `app-card`, `app-data-toolbar`, `app-data-table`, `app-button`, `app-badge`, `app-chip`, `app-dialog`, and `ToastrService`. Never edit `src/@fuse/`.
- **Typography & Mono Precision:** Strict adherence to `DESIGN.md` typography table (`text-xl lg:text-2xl` page title, `text-sm` uppercase table headers & form labels, `text-sm lg:text-md` table cells, `font-mono text-md tabular-nums` for `code`, `vendorChannelCode`, `minAmount`, `maxAmount`, `defaultExpiryMinutes`, `sortOrder`, timestamps). Zero arbitrary font-size utilities (`text-[11px]`), zero raw hex values, zero inline `style="..."`.
- **Forms:** Strongly typed Reactive Forms (`NonNullableFormBuilder` / `FormBuilder`), every `<mat-form-field>` with `class="fuse-mat-small w-full"` and `floatLabel="always"` (never `appearance="outline"`).
- **Language:** Hardcoded Operational English across all labels, headings, empty states, dialogs, and toast copy (aligned with `PRODUCT.md` and `sign-in`).
- **Accessibility & States:** Every tab handles loading (skeleton/loading table state), empty state (actionable guidance + filter reset), and API error state (retry action); every status/environment badge pairs color with explicit text; all icons use Heroicons `svgIcon` (no ligatures, no Lottie inside tables/forms).

## Testing Decisions

- **What Makes a Good Test**: Verify observable contracts—API URL/method/query-param correctness across all 13 endpoints, read-only **VendorAccount** rendering (`code`, `credentialsConfigured`, `configuredCredentialKeys`, zero mutation controls), IDR range formatting, RBAC gating (`vendors.view` vs. `vendors.manage`), and destructive kill-switch confirmation behavior—using Vitest without brittle DOM-implementation coupling.
- **Testing Seams**:
  1. **Service Contract Seam (`VendorApiService` Vitest spec)**: Mock `ApiService` at the boundary and verify all 13 endpoint paths, `perPage` & filter query parameters (`vendorId`, `environment`, `paymentMethodId`, `isActive`, `search`, `sortField`, `sortDirection`), and `PUT` / `PUT .../status` mutations (confirming zero `POST`/`PUT` methods for `vendor-accounts`).
  2. **Pure Logic Seam (Vendor Helpers Vitest spec)**: Test IDR min/max range & expiry formatters and `ApiError.validationErrors` form mapping.
  3. **Component Behavior Seam (Vitest component specs)**: Verify RBAC gating (`super_admin` sees `Edit` and status toggles on mutable tabs; `operator`/`viewer` see read-only badges with mutation controls absent), strictly read-only **Vendor Accounts** tab (even for `super_admin`), and destructive confirmation gate before invoking `PUT .../status` for `Vendor` / `PaymentMethod`.
  4. **Build, Format, & Visual Craft Seam**: `ng build --configuration development` passes with zero errors, Prettier passes on modified files, and `impeccable detect --json --changed` passes cleanly.
- **Prior Art**: Follows the Vitest + Angular standalone testing patterns established in `src/app/core/api/`, `src/app/core/auth/`, and `src/app/modules/auth/sign-in/sign-in.component.spec.ts`.

## Out of Scope

- Creating, editing, or toggling **VendorAccount** records or submitting vendor credentials from **AdminPortal** (all **VendorAccount** records and secrets are server-managed per ADR 0005).
- Creating or deleting master **Vendor**, **PaymentMethod**, **PaymentChannel**, or **VendorChannel** records (all four are backend-seeded catalogs with no `POST`/`DELETE` endpoints).
- Credential schemas for future gateways beyond `simulator` and `e2pay_fiuu` (`Midtrans`, `Xendit`).
- Drag-and-drop row reordering for `sortOrder` (explicit numeric `sortOrder` input in the edit dialog keeps implementation minimal and keyboard-accessible).
- Live credential connectivity testing ("Test Connection" button — no backend endpoint in Phase 1).
- Transloco `en`/`id` translation key wiring inside **AdminPortal** (deferred per `PRODUCT.md`).

## Further Notes

- Before editing UI templates during implementation, read `.agents/skills/impeccable/reference/craft-floor.md` per the `/impeccable` skill workflow and run `impeccable detect --json --changed` after UI completion.
- Upon completing implementation and verification, update this spec's status to `Implemented` and check off **Module 3 (`Vendor & Catalog Management`)** (`[x]`, **Done**) in [PRD.md](../PRD.md).
