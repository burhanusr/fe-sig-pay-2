# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Internal SIG Operations & Finance Staff (`AdminPortal`)**: PT Saraswanti Indo Genetech staff operating under three fixed RBAC roles (`super_admin`, `operator`, `viewer`) who inspect read-only **Vendor**, **VendorAccount**, **PaymentMethod**, **PaymentChannel**, and **VendorChannel** registries (server/seeder-managed), manage internal **Tenant** integrations and API key rotations, inspect **Payment** / **PaymentAttempt** / **VendorCallback** records, trigger sandbox demo payments or manual reconciliation, and retry failed **WebhookDelivery** jobs.
- **End Customers (`HostedCheckout`)**: External customers paying invoices or testing orders issued by internal SIG applications (such as LIMS or SIG Connect), opening **HostedCheckout** directly in a mobile or desktop browser or inside a **Tenant** page via **CheckoutSDK** to choose or switch a **PaymentChannel** and complete payment.

## Product Purpose

SIG Pay (`fe-sig-pay-2`) is the frontend for PT Saraswanti Indo Genetech's centralized internal payment gateway hub. It gives internal teams a single operational console to govern multiple external payment gateways without per-application integration work, and gives end customers a reliable, self-contained checkout flow that settles payments back to the originating **Tenant**. Success means accurate payment status visibility, safe multi-environment operations, fast recovery from stuck payments or failed webhooks, and frictionless payment completion without exposing cardholder data or secrets.

## Positioning

Unlike generic third-party checkout portals or single-gateway admin dashboards, SIG Pay decouples internal SIG applications (**Tenant**) from external gateways (**Vendor**) behind one canonical payment model separating **Payment** from **PaymentAttempt**—letting end customers switch **PaymentChannel** freely while `PENDING` without invalidating the **Tenant**'s `referenceId`, while enforcing server-managed gateway governance and strict `sandbox` vs. `production` isolation from one internal hub.

## Operating Context

- **Environment Isolation**: Each **Tenant** represents one internal application in one immutable **Environment** (`sandbox`, supporting `simulator` and `e2pay`, or `production`, supporting `e2pay`) with a single S2S key pair, **VendorAccount** binding, webhook URL, and default redirect URL; applications needing both environments register separate `sandbox` and `production` **Tenant** records. Each **Payment** operates in its **Tenant**'s environment, while each **VendorAccount** is merchant-level and spans the server-configured **Environment** blocks of its **Vendor** (`simulator` is sandbox-only), with zero vendor secrets stored in the database or transmitted over HTTP.
- **AdminPortal Workflows**: Desktop-primary internal operations behind Sanctum Bearer authentication, single-use inline SVG CAPTCHA, 5-attempt login lockout, and Gate-enforced RBAC (`super_admin`, `operator`, `viewer`).
- **HostedCheckout Workflows**: Public, unauthenticated payment sessions keyed solely by `checkoutToken`, accessed standalone or embedded via `/sdk/checkout-sdk.js` (`window.PayGateway.open(...)`), supporting Virtual Account, QRIS, E-Wallet, Retail OTC, and vendor-hosted 3DS `CREDIT_CARD` redirects (`REDIRECT_URL` / `FORM_POST`).
- **API Source of Truth**: Consumes `be-sig-pay-2` REST APIs (`/api/v1`) documented in `../be-sig-pay-2/docs/API_CONTRACT.md`.

## Capabilities and Constraints

- **Canonical Domain Vocabulary**: Uses strict `GLOSSARY.md` terms across routes, code, and UI (`Tenant`, `Vendor`, `VendorAccount`, `Environment`, `PaymentMethod`, `PaymentChannel`, `VendorChannel`, `Payment`, `PaymentAttempt`, `VendorCallback`, `WebhookDelivery`, `AdminPortal`, `HostedCheckout`, `CheckoutSDK`); avoids legacy synonyms (`Transaction`, `Order`, `Merchant`, `Client`, `Gateway`).
- **Zero Raw Cardholder Data (PCI Boundary)**: Never renders PAN/CVV/expiry inputs and never collects, stores, or logs raw cardholder data; `CREDIT_CARD` payments strictly execute on vendor-hosted pages (`REDIRECT_URL` / `FORM_POST`).
- **One-Time Secret Hygiene**: `secretKey` returned on **Tenant** creation or key rotation is displayed once in a transient modal and never persisted in browser storage.
- **Public Checkout Isolation**: `/checkout/:checkoutToken` never attaches Admin Bearer tokens and never redirects end customers to `/sign-in`.
- **Language & i18n**: Hardcoded English UI for now (bilingual `en`/`id` via Transloco deferred until explicitly re-enabled).
- **Undecided / Deferred (Phase 2+)**: Dynamic routing rule builder UI, additional vendor credential schemas beyond `simulator` and `e2pay`, refund/settlement reporting UI, corporate SSO login activation (Phase 1 checks `sso-status` only), and Admin user management CRUD UI.

## Brand Commitments

- **Brand Identity**: **SIG Pay** by **PT Saraswanti Indo Genetech**.
- **Voice**: Concise, clear operational English on **AdminPortal**; calm, reassuring, unambiguous transactional guidance on **HostedCheckout**.
- **Binding Visual Constraints**: Do not edit core `src/@fuse/` files; preserve existing brand/theme commitments already recorded in `docs/DESIGN.md`.

## Evidence on Hand

- **Live Backend API**: `be-sig-pay-2` Phase 1 (`Auth`, `Vendor`, `Tenant`, `Payment`, `Webhook`) implemented with full API contract at `../be-sig-pay-2/docs/API_CONTRACT.md` (local dev URL `http://localhost:8007/api/v1`).
- **Local Assets**: `public/images/avatars/profile.png`, `public/images/illustrations/finance-user.png`, 10 Lottie animations in `public/lottie/`, and embeddable `public/sdk/checkout-sdk.js`.
- **Absences (Do Not Fabricate)**: No customer testimonials, public SLA benchmarks, pricing tiers, or third-party trust-seal certifications exist—future work must not invent them.

## Product Principles

1. **Precision Over Ornament**: Financial identifiers, statuses, amounts, and environment boundaries (`sandbox` vs. `production`) must always be unmistakable at a glance.
2. **Safe by Construction**: Prevent irreversible mistakes (wrong environment, secret leakage, unauthorized mutation) through RBAC gating, explicit confirmations, read-only server-managed vendor registries, and one-time secret handling.
3. **Zero Card Data Surface**: Preserve the strict redirect/`FORM_POST` boundary for card payments so PCI scope stays out of the frontend.
4. **Frictionless Customer Recovery**: Let end customers switch payment channels, copy Virtual Accounts, scan QRIS, or retry cleanly on any phone or embedded iframe without losing their order reference.
5. **Single Source of Truth**: Keep domain terminology, API contracts, and RBAC rules aligned 1-to-1 with `be-sig-pay-2` rather than duplicating diverging definitions.

## Accessibility & Inclusion

- **Standard**: WCAG 2.1 AA baseline across both **AdminPortal** and **HostedCheckout**.
- **Key Requirements**: Full keyboard navigability and visible focus states across forms, dialogs, and tables; non-color-only status indicators (always pair badges/environment pills with explicit text labels); high-contrast legibility for QRIS quiet zones, Virtual Account numbers, and payment instructions on mobile and embedded iframes.
