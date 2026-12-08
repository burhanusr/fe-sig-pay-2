---
name: SIG Pay 2.0
description: Centralized payment gateway operations console and public hosted checkout for PT Saraswanti Indo Genetech — authoritative, precise, and trustworthy.
colors:
  primary: "#1E3A8A"
  primary-deep: "#14285e"
  primary-mid: "#2563EB"
  primary-bright: "#3B82F6"
  navy-950: "#0B1120"
  navy-900: "#0F172A"
  surface-card: "#FFFFFF"
  surface-canvas: "#F8FAFC"
  neutral-900: "#0F172A"
  neutral-800: "#1E293B"
  neutral-700: "#334155"
  neutral-500: "#64748B"
  neutral-300: "#CBD5E1"
  neutral-200: "#E2E8F0"
  neutral-100: "#F1F5F9"
  status-success: "#16A34A"
  status-warn: "#D97706"
  status-danger: "#DC2626"
  status-info: "#0284C7"
typography:
  display:
    fontFamily: "Inter var, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter var, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: "Inter var, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Inter var, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter var, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  none: "0px"
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.xl}"
    padding: "8px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    rounded: "{rounded.xl}"
    padding: "8px 20px"
  badge-success:
    backgroundColor: "#DCFCE7"
    textColor: "{colors.status-success}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-danger:
    backgroundColor: "#FEE2E2"
    textColor: "{colors.status-danger}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-warn:
    backgroundColor: "#FEF3C7"
    textColor: "{colors.status-warn}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-info:
    backgroundColor: "#E0F2FE"
    textColor: "{colors.status-info}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  sidebar-item:
    backgroundColor: "transparent"
    textColor: "rgba(255,255,255,0.75)"
    rounded: "{rounded.lg}"
    padding: "10px 14px"
  sidebar-item-active:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.lg}"
    padding: "10px 14px"
---

# Design System: SIG Pay 2.0

## Overview

**Creative North Star: "The Financial Control Vault"**

SIG Pay 2.0 is the institutional payment hub for PT Saraswanti Indo Genetech. Its visual language communicates financial authority, precision, and operational calm across two distinct surfaces:

1. **AdminPortal (`/admin/*`)** — A desktop-first operations console built on Fuse's **`classic`** layout: a grounded Deep Navy sidebar (`#0F172A`) anchoring a crisp `#F8FAFC` light canvas (or `slate-900` in dark mode) with pure white (`#FFFFFF` / `slate-800`) operative cards. Density is a first-class value: tight tables, `fuse-mat-small` inputs, monospace financial identifiers, and disciplined status badges let operators audit payments, rotate keys, and retry webhooks without visual noise.
2. **HostedCheckout (`/checkout/:checkoutToken`)** — A mobile-first, customer-facing payment sheet (`≥ 360px` through desktop and inside **CheckoutSDK** modal iframes) strictly rendered in **light mode** so QRIS codes, Virtual Account numbers, and bank/e-wallet marks always retain maximum contrast and scan reliability.

**Key Characteristics:**
- Deep Navy (`#0F172A`) classic vertical sidebar paired with crisp `#F8FAFC` canvas (`--fuse-bg-default`) and `#FFFFFF` cards.
- Authoritative Royal Navy primary (`#1E3A8A`) driving primary interactive affordances (`bg-primary`, `text-primary`, focus rings, primary CTAs).
- Strict separation of **AdminPortal** (desktop-first, light & dark peer) and **HostedCheckout** (mobile-first `≥ 360px` + iframe-friendly, light-mode only).
- Functional status palette (`PAID` success, `PENDING` warn/info, `FAILED`/`EXPIRED` danger, `DUPLICATE_PAYMENT`/`LATE_PAYMENT` anomaly warn/danger) — never decorative.
- Dense Fuse type scale (`text-base = 0.875rem`) paired with `IBM Plex Mono` for all payment, key, and monetary precision data.
- Heroicons (`svgIcon`) exclusively for navigation, tables, and actions; Lottie (`public/lottie/*.json`) reserved strictly for hero banners, empty states, and checkout status accents.

## Colors

Royal Navy (`#1E3A8A`) drives primary interactive affordances; Deep Navy (`#0F172A`) grounds the navigation shell and splash screen; Slate neutrals handle all surface and text hierarchy; four functional status colors communicate payment and operational states without competing.

### Primary & Brand Navy
- **Royal Navy Primary** (`#1E3A8A` — `generatePalette('#1E3A8A')` at `500` & `DEFAULT`): Sole Fuse `primary` interactive color (`bg-primary`, `text-primary`, primary CTAs, focus indicators).
- **Deep Navy 800/900** (`#14285E` / `#101F4A` — `primary-800` / `primary-900`): Primary button hover and high-emphasis pressed states.
- **Deep Navy Shell** (`#0F172A` — `navy-900` / `accent` `DEFAULT`): Classic sidebar background, splash screen background, primary ink on light surfaces.
- **Midnight Navy** (`#0B1120` — `navy-950`): Deepest dark contrast layer (overlays, dark-surface recesses).
- **Royal Blue Highlight** (`#2563EB` `royal-600` / `#3B82F6` `royal-500`): High-contrast highlight on dark navy surfaces (e.g., splash screen spinner dots, dark-sidebar subtle accents).

### Neutral
- **Ink Slate** (`#1E293B` — `ink` / `slate-800`): Default body text (`--fuse-text-default`) on light surfaces; dark-mode card surface.
- **Slate 700** (`#334155`): Secondary text, table header labels on light surfaces.
- **Slate 500** (`#64748B`): Tertiary text, helper copy, timestamps, metadata (`--fuse-text-secondary`).
- **Slate 300 / 200** (`#CBD5E1` / `#E2E8F0`): Borders, dividers, table row separators on light surfaces.
- **Canvas** (`#F8FAFC` — `canvas` / `--fuse-bg-default` light override): Main workspace page backdrop behind cards.
- **Card White** (`#FFFFFF` — `surface` / `--fuse-bg-card` light): Operative cards, top app bar, dialogs, and **HostedCheckout** sheet.

### Functional (Status & Payment Lifecycle)
- **Status Green** (`#16A34A`): `PAID`, `SUCCESS`, active **Vendor**/**Tenant**/**PaymentChannel**.
- **Status Amber** (`#D97706`): `PENDING`, `LATE_PAYMENT` / `DUPLICATE_PAYMENT` anomaly alerts, Sandbox environment indicator.
- **Status Red** (`#DC2626` — Fuse `warn`): `FAILED`, `EXPIRED`, `CANCELLED`, inactive kill-switch, destructive actions.
- **Status Sky** (`#0284C7`): Informational notices, `SUPERSEDED` attempts, syncing/in-progress states.

### Named Rules
**The One Voice Rule.** `#1E3A8A` (`primary`) is the only primary interactive color. Keep it focused on primary CTAs, active indicators, and focus states (`≤ 10%` of any screen) so operational status badges remain unmistakable.

**The No Hardcode Rule.** Never write raw hex values (`#1E3A8A`, `#0F172A`, `#FFFFFF`) or `rgb()`/`hsl()` in HTML templates or component SCSS. Use `bg-primary`, `text-primary`, configured semantic tokens (`bg-canvas`, `bg-navy-900`, `text-ink`), and Fuse CSS variables (`--fuse-bg-card`, `--fuse-bg-default`, `--fuse-text-default`) exclusively.

## Typography

**Body Font:** Inter var (`"Inter var", ui-sans-serif, system-ui, sans-serif`)
**Mono Font:** IBM Plex Mono (`"IBM Plex Mono", ui-monospace, monospace`)

**Character:** Inter var keeps dense payment ledgers and configuration forms crisp at small sizes. IBM Plex Mono provides unambiguous character differentiation (`0` vs `O`, `1` vs `l`) for financial identifiers, Virtual Account numbers, API keys, and monetary figures.

### Hierarchy & Role Sizing Standard

Because `tailwind.config.js` shifts the font scale `-2px` relative to default Tailwind (`text-xs` = 10px, `text-sm` = 12px, `text-md` = 13px, `text-base` = 14px, `text-lg` = 16px, `text-xl` = 18px, `text-2xl` = 20px), every UI role **must** map to the table below:

| Role / Component | Token | Size (`px`) | Weight & Style | Notes |
|---|---|---|---|---|
| **Display** | `text-4xl` | 32px | 700, `-0.02em` | Error/404 pages or checkout grand total emphasis only; never in dense operational tables. |
| **Page Title** (`h2` in page header) | `text-xl lg:text-2xl` | 18px → 20px | 700–800 | Primary page title. |
| **Page Subtitle** | `text-sm` | 12px | 400 `text-secondary` | Short summary under page title. |
| **Card Title** (`h3`) | `text-base lg:text-lg` | 14px → 16px | 700 | Primary container/card header. |
| **Card Subtitle** | `text-sm` | 12px | 400 `text-secondary` | Never competes with card title. |
| **Dialog Title** (`h2` in `app-dialog`) | `text-lg` | 16px | 600 | Fixed across viewports. |
| **Sub-Card / Item Title** (`h4`) | `text-base` | 14px | 600 | Payment method group titles, nested panel headers. |
| **Section Label** (`h5`) | `text-sm` | 12px | 600, `uppercase tracking-wider` | e.g., `SANDBOX CONFIGURATION`, `PAYMENT ATTEMPTS`. |
| **Form Field Label** (`<label>`) | `text-sm` | 12px | 600, `uppercase tracking-wider` | 1px smaller than `.fuse-mat-small` input (`13px`). |
| **Form Input / Select** (`.fuse-mat-small`) | `text-md` *(global)* | 13px | 400 | Compact enterprise input height (34px). |
| **Notice / Alert / Callout Box** | `text-sm` | 12px | 400, `leading-relaxed` | Sandbox banner, one-time secret warning, webhook guidance. |
| **Body / Primary Copy** | `text-md lg:text-base` | 13px → 14px | 400, `leading-relaxed` | Descriptions, payment instructions, empty-state titles. |
| **Secondary Copy / Helper** | `text-sm` | 12px | 400 `text-secondary` | Field notes, toggle descriptions, empty-state descriptions. |
| **Table Column Header** (`<th>`) | `text-sm` | 12px | 600, `uppercase tracking-wider` | Consistent across all admin tables. |
| **Table Row Cell** (`<td>`) | `text-sm lg:text-md` | 12px → 13px | 400 (600 on primary col) | Dense, scannable ledger rows on `lg+` monitors. |
| **Mono Precision Data** | `font-mono text-md` | 13px | 400 (`tabular-nums`) | `referenceId` (`PAY-...`), `externalOrderId`, `vendorOrderId` (`ATT-...`), `apiKey`/`secretKey`, VA numbers, amounts, UUIDs, timestamps. |
| **Badge / Status Pill** (`app-badge`) | `sm: text-sm`, `md: text-md`, `lg: text-base` | 12px / 13px / 14px | 600 | Default inline/table badges use `size="sm"` (`text-sm`). |
| **Microcopy** | `text-xs` | 10px | 400 | **Strictly** for non-critical metadata: `(Optional)` inline tags, pagination range counts, subscript hints. |

### Named Rules
- **The Mono Precision Rule.** Every payment or security identifier (`referenceId`, `externalOrderId`, `vendorOrderId`, `checkoutToken`, `apiKey`, `secretKey`, Virtual Account numbers, UUIDs, timestamps, and tabular currency amounts) renders in `font-mono text-md` (with `tabular-nums` on amounts) for instant visual comparison and zero-error copying.
- **The Typography Floor & Ceiling Rule.** Never use arbitrary font utilities (`text-[11px]`, `text-[12px]`). Never use `text-xs` (10px) for form labels, table cells, notices, or descriptions. Never use `text-base` (14px) or larger for notice banners, form labels, badges, or secondary notes.

## Layout & Two-Surface Architecture

### Surface 1: AdminPortal (`/admin/*`) — Desktop-First, Light & Dark Mode
- **Shell:** Fuse `classic` vertical layout (`layout: 'classic'`). Full-height Deep Navy sidebar (`#0F172A`) on the left, sticky top header bar (`bg-card` with subtle bottom border), and `#F8FAFC` (`--fuse-bg-default`) main canvas (`dark:bg-slate-900` in dark mode).
- **Content Containers:** Crisp white cards (`bg-card`, `rounded-xl`, `border border-slate-200/80 dark:border-slate-700/80`, `shadow-sm`). Page sections use `p-6`; inner panels use `p-4`.
- **Responsive Target:** Desktop-first operations console (optimal `≥ 1024px`, graceful collapsible sidebar below `lg`).
- **Dark Mode:** Full peer of light mode. Every AdminPortal background, text, and border utility includes a `dark:` variant.

### Surface 2: HostedCheckout (`/checkout/:checkoutToken`) — Mobile-First, Light-Mode Only
- **Shell:** Fuse `empty` layout (`layout: 'empty'`) with zero admin chrome, centered single-column or responsive two-column payment card on `#F8FAFC` canvas.
- **Responsive Target:** Mobile-first — must work cleanly from `360px` viewports up to desktop, AND inside **CheckoutSDK** modal iframes without horizontal scrollbars.
- **Light-Mode Only:** Force `.light` scope on the **HostedCheckout** root container so QRIS quiet zones, Virtual Account numbers, and bank/e-wallet marks always maintain safe contrast regardless of user OS/admin dark mode state.

### Spacing & Z-Index Discipline
- **Grid & Spacing:** 4px base grid. Forms use `gap-4` (1rem); dense table cells use `px-3 py-2`.
- **Z-Index:** Use configured scale tokens exclusively — `z-49` (sticky headers), `z-60` (dropdowns), `z-70` (nav overlays), `z-999` (dialogs), `z-9999` (toasts), `z-99999` (splash screen / SDK overlay). Never use arbitrary z-index values.

## Elevation & Depth

SIG Pay uses **subtle tonal separation + crisp borders** rather than heavy drop shadows:
- **Canvas Layer (`--fuse-bg-default`):** `#F8FAFC` (light) / `#0F172A` (dark).
- **Card Layer (`--fuse-bg-card`):** `#FFFFFF` (light) / `#1E293B` (dark) with `border border-slate-200/80 dark:border-slate-700/80` and `shadow-sm`.
- **Overlay Layer (`app-dialog`, `app-toastr`):** Elevated shadow above backdrop blur (`bg-navy-900/60 backdrop-blur-sm`) for destructive confirmations, one-time secret reveals, and modal flows.

## Shapes

Confident, clean rounded geometry — no skeuomorphism or asymmetric clipping:
- **Badges / Status Pills (`app-badge`, `app-chip`):** `rounded-full` (`9999px`).
- **Navigation items:** `rounded-lg` (`10px`).
- **Compact buttons & inputs:** `rounded-lg` (`8px`); standard buttons & cards: `rounded-xl` (`12px`).
- **Dialogs & HostedCheckout sheet:** `rounded-2xl` (`16px`).
- **Data tables:** `rounded-none` on cells; the enclosing card provides outer rounding.

## Components

### Active Shared Primitives (`src/app/shared/components/`)
Always use these existing primitives before creating new UI elements:
- **`app-button` (`shared/components/button`):** Exclusive button primitive across actions (`variant`: `default`, `outline`, `ghost`, `destructive`; `size`: `lg` 36px, `default` 32px, `sm` 28px, `xs` 24px, `icon*`; built-in loading spinner preserving text width). One primary CTA per action area. Native `<button>` is permitted only for Angular Material internals (`mat-menu-item`, `mat-icon-button` inside `mat-form-field` suffix, or tab/nav toggles).
- **`app-badge` (`shared/components/badge`):** Pill status indicator (`success`, `danger`, `warn`, `info`, `neutral`). Always pair with a clear text label — color is never the sole status cue. Never use primary `#1E3A8A` for status badges.
- **`app-chip` (`shared/components/chip`):** Filter tags, environment chips (`SANDBOX` / `PRODUCTION`), and removable selections.
- **`app-dialog` (`shared/components/dialog`):** Standard modal shell for confirmations, key rotation/one-time secret reveal, and create/edit forms.
- **`app-toastr` & `ToastrService` (`shared/components/toastr`):** Non-blocking feedback notifications (`success`, `error`, `warning`, `info`).

### Planned Shared Primitives (Foundation F3)
To be added in `src/app/shared/components/` during Foundation F3 so all feature modules share identical layout/table chrome:
- **`app-card`:** Standardized card wrapper with header (title, subtitle, icon, action slot) and configurable padding (`none`, `dense`, `default`, `relaxed`).
- **`app-page-header`:** Standardized page title (`text-xl lg:text-2xl`), subtitle (`text-sm`), breadcrumbs, and primary CTA slot.
- **`app-data-table` & `app-data-toolbar`:** Standardized dense ledger table (`text-sm` uppercase headers, `text-sm lg:text-md` cells, `font-mono` identifier columns, pagination bound to `perPage`) with search & filter bar.
- **`app-lottie-icon`:** Thin standalone wrapper around `lottie-web` loading animations from `/lottie/<name>.json`.

### Inputs / Form Fields
- Every `<mat-form-field>` carries `class="fuse-mat-small w-full"` and `floatLabel="always"` (34px compact height) with an inner `<mat-label>`. **Never set `appearance="outline"`** on `<mat-form-field>`.
- Focus highlights border and label with `var(--fuse-primary)`; errors display `red-600` border and concise validation copy below.

### Iconography vs. Lottie Media
- **Heroicons (`svgIcon`):** Exclusive icon system for navigation, buttons, tables, form adornments, and inline status cues (`heroicons_solid:<name>` for active/filled states, `heroicons_outline:<name>` for inactive states via `<mat-icon svgIcon="...">`). Never use ligature `<mat-icon>home</mat-icon>`.
- **Lottie (`public/lottie/*.json`):** Reserved strictly for visual accents on **hero banners, empty states, and HostedCheckout payment status/processing screens** — never used inside navigation items, table rows, or form inputs.

## Do's and Don'ts

### Do:
- **Do** use `bg-primary`, `text-primary`, `border-primary`, and semantic tokens (`bg-canvas`, `bg-navy-900`, `text-ink`) instead of hardcoded hex values.
- **Do** apply `class="fuse-mat-small w-full"` and `floatLabel="always"` to every `<mat-form-field>` without exception (never use `appearance="outline"`).
- **Do** use `app-button`, `app-badge`, `app-chip`, `app-dialog`, and `ToastrService` as the exclusive primitives for actions, status pills, modals, and notifications.
- **Do** render every payment ID, order ID, VA number, API/secret key, UUID, timestamp, and tabular amount in `font-mono text-md`.
- **Do** provide `dark:` variants for every background, text, and border class inside **AdminPortal**; keep **HostedCheckout** strictly in `.light` mode and mobile-first from `360px`.
- **Do** pair every status badge and environment pill (`SANDBOX` vs. `PRODUCTION`) with explicit text labels.

### Don't:
- **Don't** hardcode hex (`#1E3A8A`, `#FFFFFF`) or `rgb()`/`hsl()` colors in templates or component SCSS.
- **Don't** use `indigo`, `teal`, `rose`, `purple`, or `amber` for primary brand actions (status colors are strictly functional).
- **Don't** use standard `<mat-icon>text_name</mat-icon>` ligature icons — always use Heroicons `svgIcon`.
- **Don't** use Lottie animations in navigation menus, buttons, or dense data table rows.
- **Don't** use arbitrary font-size utilities (`text-[11px]`, `text-[12px]`), arbitrary z-index values, or inline `style="..."` attributes.
- **Don't** set `appearance="outline"` on `<mat-form-field>` — always rely on Fuse's default `fuse-mat-small` + `floatLabel="always"`.
- **Don't** modify core files inside `src/@fuse/`.
