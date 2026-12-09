# Vendor & Catalog Management Specification (`fe-sig-pay-2`)

> **Status:** Implemented  
> **Module:** `Vendor & Catalog Management` (`/admin/vendors`)  
> **Related Docs:** [PRD.md](../PRD.md) · [GLOSSARY.md](../GLOSSARY.md) · [ARCHITECTURE.md](../ARCHITECTURE.md) · [CODE_STYLE.md](../CODE_STYLE.md) · [DESIGN.md](../DESIGN.md) · [PRODUCT.md](../../PRODUCT.md) · [Backend API Contract](../../../be-sig-pay-2/docs/API_CONTRACT.md) · [ADR 0006](../../../be-sig-pay-2/docs/adr/0006-merchant-level-vendor-account-with-environment-scoped-credentials.md)

## Problem Statement

Internal PT Saraswanti Indo Genetech staff (`super_admin`, `operator`, and `viewer`) need a single, dense, high-trust **AdminPortal** workspace to inspect external payment gateways (**Vendor**), server-managed merchant accounts (**VendorAccount** — merchant-level and read-only per ADR 0006, covering every **Environment** the **Vendor** offers, with secrets isolated strictly in server `.env`), the two-tier canonical catalog (**PaymentMethod** and **PaymentChannel**), and per-gateway channel limits and cancellation behavior (**VendorChannel**). Without a unified, RBAC-aware UI that clearly exposes which environments each account supports (`environments`) without ever transmitting secrets over HTTP, operators risk losing visibility into gateway readiness and into which payment channels are live and what their operational limits are.

## Solution

Build `/admin/vendors` as a URL-synced, 100% read-only five-tab **AdminPortal** workspace designed under **SIG Pay 2.0 ("The Financial Control Vault")** and `/impeccable` **Operate** mode—providing 1-to-1 coverage of all 7 read-only `be-sig-pay-2` `GET` Vendor API endpoints across **Vendors**, **Vendor Accounts**, **Payment Methods**, **Payment Channels**, and **Vendor Channels**. Reuse the project's shared UI primitives (`app-page-header`, `app-card`, `app-data-toolbar`, `app-data-table`, `app-button`, `app-badge`, `app-dialog`), render strictly read-only for all roles (including `super_admin`) because every `is_active` flag and catalog attribute is seeder/server-managed, and offer direct cross-tab drill-down filters.

## User Stories

### Workspace Navigation & Cross-Tab Flow
1. As an authenticated staff member with `vendors.view`, I want `/admin/vendors` to present a clean **URL-synced 5-tab workspace** (**Vendors**, **Vendor Accounts**, **Payment Methods**, **Payment Channels**, **Vendor Channels**) while keeping the Deep Navy sidebar uncluttered with one `Vendors` navigation item, so that I can bookmark, share, or refresh any sub-view directly.
2. As an authenticated staff member browsing the **Vendors** tab, I want clicking a **Vendor**'s account count or channel count to jump directly to the **Vendor Accounts** or **Vendor Channels** tab pre-filtered by that `vendorId`, so that I can audit a gateway's configuration in one click.
3. As an authenticated staff member using **AdminPortal** in light or dark mode, I want all five tabs, toolbars, dense ledger tables, badges, and dialogs to render with full light/dark parity, monospace financial/code columns (`font-mono text-md`), and clear skeleton/empty/error states, so that long operational sessions remain calm and scannable.

### Master Vendor Registry
4. As an admin with `vendors.view`, I want to list all seeded **Vendor** records (`GET /api/v1/admin/vendors`) with `search`, `isActive` filter, sorting (`name`, `code`, `createdAt`, `isActive`), and pagination (`perPage`), displaying canonical code (`simulator`, `e2pay`), display name, active status badge, and summary links.
5. As an admin with `vendors.view`, I want to inspect a **Vendor** detail view (`GET /api/v1/admin/vendors/{id}`) in a concise detail dialog/drawer showing its linked **VendorAccount** count, **VendorChannel** count, and mapped channel list, so that I can verify gateway readiness quickly.
6. As an admin, I want the **Vendor** `isActive` status to appear only as a read-only badge (no toggle, no kill-switch dialog, since the flag is seeder/server-managed), so that a global kill-switch can never be triggered from the browser.

### VendorAccount Read-Only Inspection (ADR 0006)
7. As an admin with `vendors.view`, I want to list **VendorAccount** records (`GET /api/v1/admin/vendor-accounts`) with `search`, filter (`vendorId` only), sorting, and pagination, showing account `code` (`font-mono`), display name, parent **Vendor**, and an `environments` column of explicit `SANDBOX` (amber) and/or `PRODUCTION` (primary/navy) pills for each supported environment (never secret values, env var names, or key metadata).
8. As an admin with `vendors.view` (including `super_admin`), I want the **Vendor Accounts** tab to be strictly read-only with clear server-managed guidance (no `Add Vendor Account` button, no Edit dialog, no `isActive` toggle or filter, and no `environment` filter or column), so that merchant accounts and credentials are governed exclusively via server `.env` and seeders per ADR 0006.

### Two-Tier Payment Catalog (`PaymentMethod` & `PaymentChannel`)
9. As an admin with `vendors.view`, I want to list **PaymentMethod** groups (`GET /api/v1/admin/payment-methods`) ordered by `sortOrder` with `search`, `isActive` filter, pagination, channel count, and quick drill-down to **Payment Channels** filtered by `paymentMethodId`, with `isActive` shown as a read-only badge, so that I can review how checkout options are grouped.
10. As an admin with `vendors.view`, I want to list canonical **PaymentChannel** entries (`GET /api/v1/admin/payment-channels`) with `search`, filters (`paymentMethodId`, `isActive`), sorting, and pagination, showing canonical code in `font-mono`, display name, parent **PaymentMethod**, `sortOrder`, mapped **VendorChannel** count, and a read-only status badge.

### VendorChannel Operational Mapping
11. As an admin with `vendors.view`, I want to list **VendorChannel** mappings (`GET /api/v1/admin/vendor-channels`) with `search`, filters (`vendorId`, `paymentChannelId`, `isActive`), sorting, and pagination, showing parent **Vendor**, canonical **PaymentChannel**, `vendorChannelCode` (`font-mono`), IDR `minAmount`–`maxAmount` range (`font-mono tabular-nums`, showing `Unlimited` when `maxAmount` is `null`), `defaultExpiryMinutes`, `supportsCancel` badge, and a read-only status badge.

### RBAC & Read-Only Mode
12. As any staff member holding `vendors.view` (`super_admin`, `operator`, or `viewer`), I want full read, search, filter, sort, pagination, and detail access across all five tabs with no mutation controls anywhere (no `Edit` actions, status toggles, or confirmation dialogs) and statuses shown as read-only `app-badge` pills, so that the console stays uncluttered and never invites actions the backend does not offer.

## Implementation Decisions

### Module Architecture & State Management (`CODE_STYLE.md`)
- Built entirely with standalone Angular 19 components using strict `ChangeDetectionStrategy.OnPush`, `inject()` DI, Signals (`signal()`, `computed()`, `input()`, `output()`), native control flow (`@if`, `@for`, `@switch`), strict `[class]` object bindings (one class per property key, zero `ngClass`/`ngStyle`/`CommonModule`), and leading `_` on all `private` members.
- Feature module owns:
  - Strict `camelCase` TypeScript interfaces matching all 5 `be-sig-pay-2` Vendor API Resources 1-to-1 (`Vendor`, `VendorAccount` with `id`, `vendorId`, `code`, `name`, `environments` (`('sandbox' | 'production')[]`), optional `vendor`, `createdAt`, `updatedAt`, `PaymentMethod`, `PaymentChannel`, `VendorChannel`, query param types) with zero `snake_to_camel` mappers and no update payload types.
  - One concrete `VendorApiService` (`providedIn: 'root'` or module-scoped) injecting `ApiService` exclusively (never `HttpClient`), exposing typed methods for all 7 `GET` endpoints using `perPage` pagination (list and detail for `vendors` and `vendor-accounts`; list for `payment-methods`, `payment-channels`, and `vendor-channels`), with no mutation methods.
  - Pure, unit-testable helper functions for formatting IDR amount ranges (`minAmount` / nullable `maxAmount`) and expiry values.
  - Dedicated focused tab components under `/admin/vendors` (URL-synced via query params such as `?tab=vendors|accounts|methods|channels|vendor-channels` plus optional deep-link filter params like `vendorId` or `paymentMethodId`), and one focused `app-dialog` modal component for Vendor Detail.

### Design & Craft Decisions (`DESIGN.md` + `/impeccable` Operate Mode)
- **Surface Mode:** **Operate** ("The Financial Control Vault") — restrained `#1E3A8A` primary reserved exclusively for the active tab indicator, focus rings, and the Production environment pill; semantic status colors strictly functional (`success` Active, `danger` Inactive, `warn` Sandbox, `info` metadata).
- **Shared Primitives First:** Compose exclusively from `app-page-header`, `app-card`, `app-data-toolbar`, `app-data-table`, `app-button`, `app-badge`, `app-chip`, `app-dialog`, and `ToastrService`. Never edit `src/@fuse/`.
- **Typography & Mono Precision:** Strict adherence to `DESIGN.md` typography table (`text-xl lg:text-2xl` page title, `text-sm` uppercase table headers, `text-sm lg:text-md` table cells, `font-mono text-md tabular-nums` for `code`, `vendorChannelCode`, `minAmount`, `maxAmount`, `defaultExpiryMinutes`, `sortOrder`, timestamps). Zero arbitrary font-size utilities (`text-[11px]`), zero raw hex values, zero inline `style="..."`.
- **Filters:** Strongly typed Reactive Forms (`NonNullableFormBuilder` / `FormBuilder`) for toolbar search and filter controls, every `<mat-form-field>` with `class="fuse-mat-small w-full"` and `floatLabel="always"` (never `appearance="outline"`).
- **Language:** Hardcoded Operational English across all labels, headings, empty states, and dialogs (aligned with `PRODUCT.md` and `sign-in`).
- **Accessibility & States:** Every tab handles loading (skeleton/loading table state), empty state (actionable guidance + filter reset), and API error state (retry action); every status/environment badge pairs color with explicit text; all icons use Heroicons `svgIcon` (no ligatures, no Lottie inside tables/forms).

## Testing Decisions

- **What Makes a Good Test**: Verify observable contracts—API URL/method/query-param correctness across all 7 `GET` endpoints, read-only **VendorAccount** rendering (`code`, `environments` pills, zero mutation controls), IDR range formatting, and the absence of mutation controls for every role—using Vitest without brittle DOM-implementation coupling.
- **Testing Seams**:
  1. **Service Contract Seam (`VendorApiService` Vitest spec)**: Mock `ApiService` at the boundary and verify all 7 endpoint paths, `perPage` & filter query parameters (`vendorId`, `paymentMethodId`, `paymentChannelId`, `isActive` where supported, `search`, `sortField`, `sortDirection`), confirming that `vendor-accounts` accepts only the `vendorId` filter (no `environment` or `isActive`) and that the service exposes zero `POST`/`PUT`/`DELETE` methods.
  2. **Pure Logic Seam (Vendor Helpers Vitest spec)**: Test IDR min/max range & expiry formatters.
  3. **Component Behavior Seam (Vitest component specs)**: Verify every tab is strictly read-only for all roles (`super_admin`, `operator`, and `viewer` see read-only badges with `Edit` actions, status toggles, and destructive confirmation dialogs absent), and that the **Vendor Accounts** tab renders `environments` pills with no `environment` / `isActive` filter or column.
  4. **Build, Format, & Visual Craft Seam**: `ng build --configuration development` passes with zero errors, Prettier passes on modified files, and `impeccable detect --json --changed` passes cleanly.
- **Prior Art**: Follows the Vitest + Angular standalone testing patterns established in `src/app/core/api/`, `src/app/core/auth/`, and `src/app/modules/auth/sign-in/sign-in.component.spec.ts`.

## Out of Scope

- Creating, editing, or toggling **VendorAccount** records or submitting vendor credentials from **AdminPortal** (all **VendorAccount** records and secrets are server-managed per ADR 0006).
- Toggling `isActive` or editing `name` / `sortOrder` / operational limits of **Vendor**, **PaymentMethod**, **PaymentChannel**, or **VendorChannel** from **AdminPortal** (these flags and attributes are seeder/server-managed and the backend exposes `GET` endpoints only).
- Creating or deleting master **Vendor**, **PaymentMethod**, **PaymentChannel**, or **VendorChannel** records (all four are backend-seeded catalogs with no `POST`/`DELETE` endpoints).
- Credential schemas for future gateways beyond `simulator` and `e2pay` (`Midtrans`, `Xendit`).
- Live credential connectivity testing ("Test Connection" button — no backend endpoint in Phase 1).
- Transloco `en`/`id` translation key wiring inside **AdminPortal** (deferred per `PRODUCT.md`).

## Further Notes

- Before editing UI templates during implementation, read `.agents/skills/impeccable/reference/craft-floor.md` per the `/impeccable` skill workflow and run `impeccable detect --json --changed` after UI completion.
- Upon completing implementation and verification, update this spec's status to `Implemented` and check off **Module 3 (`Vendor & Catalog Management`)** (`[x]`, **Done**) in [PRD.md](../PRD.md).
