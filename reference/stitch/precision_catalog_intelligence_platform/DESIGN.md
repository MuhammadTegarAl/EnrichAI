---
name: Precision Catalog & Intelligence Platform
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#444653'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#757684'
  outline-variant: '#c4c5d5'
  surface-tint: '#3755c3'
  primary: '#00288e'
  on-primary: '#ffffff'
  primary-container: '#1e40af'
  on-primary-container: '#a8b8ff'
  inverse-primary: '#b8c4ff'
  secondary: '#712ae2'
  on-secondary: '#ffffff'
  secondary-container: '#8a4cfc'
  on-secondary-container: '#fffbff'
  tertiary: '#003d28'
  on-tertiary: '#ffffff'
  tertiary-container: '#00563a'
  on-tertiary-container: '#5bcf9e'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b8c4ff'
  on-primary-fixed: '#001453'
  on-primary-fixed-variant: '#173bab'
  secondary-fixed: '#eaddff'
  secondary-fixed-dim: '#d2bbff'
  on-secondary-fixed: '#25005a'
  on-secondary-fixed-variant: '#5a00c6'
  tertiary-fixed: '#85f8c4'
  tertiary-fixed-dim: '#68dba9'
  on-tertiary-fixed: '#002114'
  on-tertiary-fixed-variant: '#005137'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-compact: 0.5rem
  margin: 1.5rem
  margin-compact: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 2rem
---

## Brand & Style

The design system targets enterprise merchandisers, e-commerce catalog managers, and data operations leads handling massive, complex product taxonomies. The aesthetic bridges the utilitarian efficiency of modern e-commerce administrative dashboards (such as Shopify Admin and modern headless CMS environments) with an ambient layer of artificial intelligence.

The emotional baseline is absolute precision, structural clarity, and calm control. Rather than loud, sci-fi tropes, AI capabilities are framed as an authoritative, silent collaborator—highlighted by purposeful, soft violet accents and explicit confidence scoring metrics.

The overarching design movement is **Corporate Modern with High-Density Precision**:
- Crisp, 1px hairline borders define workspace boundaries without visual noise.
- Low-contrast neutral backdrops support long-duration, high-focus catalog operations.
- Clean typography and calculated geometric alignments balance high-density information architecture with ergonomic spatial rhythm.

## Colors

The palette balances administrative utility with distinct semantic signaling:

- **Canvas & Surfaces:** Primary surface is `#FFFFFF` resting on a secondary canvas tone of `#F8FAFC`. Elevated surfaces (popovers, flyout drawers) leverage pure white with crisp `#E2E8F0` structural boundaries.
- **Typography & Neutral Hierarchy:** Primary headers and values use deep charcoal `#0F172A`. Secondary labels, metadata, and supporting text resolve to `#334155` and `#64748B`. Inactive or disabled iconography uses `#94A3B8`.
- **Primary Brand (Action & Structure):** Deep Royal Navy (`#1E40AF`) drives primary interactive commitments, active tabs, selected states, and core operations. Hover shifts to `#1D4ED8`; pressed states reach `#172554`.
- **Intelligence & AI Accent:** Refined Electric Violet (`#7C3AED`) denotes automated enrichment, machine suggestions, and generative transformation features. Paired with soft tint `#EDE9FE` for surface containment.
- **Enrichment Confidence System:**
  - *High Confidence (Automated / Ready):* `#059669` text/icon on `#ECFDF5` fill with `#A7F3D0` border.
  - *Medium Confidence (Review Suggested):* `#D97706` text/icon on `#FFFBEB` fill with `#FDE68A` border.
  - *Low Confidence / Manual Required:* `#64748B` text/icon on `#F1F5F9` fill with `#CBD5E1` border (or `#E11D48` on `#FFF1F2` when blocking publish).

## Typography

The type system is strictly optimized for high-density administrative readability, tabular data rendering, and quick visual scanning.

- **Typeface Selection:** Inter is utilized across display, body, and label roles for its neutral geometry, optical balancing, and comprehensive tabular lining figures (`font-variant-numeric: tabular-nums`).
- **Data Attributes & SKUs:** `code-sm` leverages `JetBrains Mono` for alphanumeric IDs, SKU mappings, JSON payloads, and attribute schema definitions.
- **Hierarchy Rules:** Large display titles are constrained to 24px; enterprise productivity software prioritizes contextual field visibility over decorative scale. Category badges and confidence indicators use uppercase `label-sm` with slight positive tracking (+0.02em) for rapid state recognition.

## Layout & Spacing

This design system is desktop-first, structured around deep-tree navigation and split-pane catalog editing:

- **Layout Grid & Architecture:**
  - Primary frame utilizes a permanent 240px collapsible global sidebar, an optional secondary attribute tree/filter panel (280px), and a fluid primary content canvas.
  - Workspaces use an integrated 12-column sub-grid with `1rem` (16px) gutters for complex field matrices.
- **Density Profiles:**
  - *High-Density Table View:* Cell paddings locked to `0.5rem` vertical by `0.75rem` horizontal.
  - *Detail & Inspection Panes:* Form rows employ `space-md` (12px) separation, maintaining clear grouping without excess vertical scroll fatigue.
- **Responsive Adaptations:**
  - Below 1280px desktop viewports, contextual side-drawers transition to overlaid modal panels.
  - Mobile viewports (rarely target for mass editing) collapse bulk actions into a pinned bottom action strip and transform tables into card listings with 16px margins.

## Elevation & Depth

Visual hierarchy is articulated through low-contrast outlines and micro-tonal shifts rather than deep shadows, preserving a modern, flat CMS feel:

- **Level 0 (Base Surface):** Secondary slate background (`#F8FAFC`). No elevation, serves as structural boundary backdrop.
- **Level 1 (Card & Content Blocks):** White background (`#FFFFFF`) framed with a 1px solid border (`#E2E8F0`). Subtle micro-shadow for soft detachment: `0 1px 2px 0 rgba(15, 23, 42, 0.05)`.
- **Level 2 (Popovers, Tooltips & Dropdowns):** Pure white container with a 1px border (`#CBD5E1`) and a directional ambient drop shadow: `0 4px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -1px rgba(15, 23, 42, 0.04)`.
- **Level 3 (Modal Dialogs & Slide-Over Drawers):** White surface over a solid neutral veil (`rgba(15, 23, 42, 0.4)` backdrop). Shadow: `0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.05)`.
- **AI Accent Glow (Contextual Enrichment Elevation):** During automated generation or enrichment review, target inputs/panels gain a refined dual ring: `box-shadow: 0 0 0 1px #7C3AED, 0 0 0 4px #EDE9FE`.

## Shapes

The interface embraces a structured, architectural form factor with subtle softness:

- **Base Radius (0.25rem / 4px):** Applied to data table inputs, compact buttons, confidence tags, and data grid cells. Reinforces systematic efficiency.
- **Medium Radius (0.375rem / 6px):** Standard cards, bulk action toolbars, dropdown containers, and form fieldsets.
- **Large Radius (0.5rem / 8px):** Dialog windows, media preview tiles, and sliding configuration drawers.
- **Pill (Full Rounding):** Exclusively reserved for quantitative status chips (e.g., Confidence Scores, Sync Status tags, Filter counters).

## Components

### Buttons
- **Primary:** Deep Navy background (`#1E40AF`), white text, 4px border radius, 32px height (compact administrative scale). Inset active state.
- **AI Assist Action:** Soft violet background (`#EDE9FE`), deep violet text (`#7C3AED`), subtle border (`#DDD6FE`). Preceded by a spark icon. On hover, transitions to solid `#7C3AED` with `#FFFFFF` text.
- **Secondary / Ghost:** White background, 1px border (`#E2E8F0`), neutral text (`#334155`). Active hover transitions to `#F8FAFC`.

### Form Fields & Inputs
- **Base Style:** 32px or 36px height, pure white background, 1px border (`#E2E8F0`), deep slate text. Placeholder in `#94A3B8`. Focused with `#1E40AF` 1px border and a subtle outline ring.
- **Enriched / AI State:** Highlighted with a left 2px vertical accent bar (`#7C3AED`) and a dismissible inline "Accept Suggestion" badge.

### Confidence Chips
- Compact 20px height, pill-shaped, containing a 6px status dot and bold metric percentage.
- **High:** Green indicator (`#059669`), green text, `#ECFDF5` container.
- **Review:** Amber indicator (`#D97706`), amber text, `#FFFBEB` container.
- **Draft/Empty:** Slate indicator (`#64748B`), slate text, `#F1F5F9` container.

### Data Tables
- Sticky header row with `#F8FAFC` background, 1px bottom border (`#E2E8F0`), uppercase `label-sm` column labels.
- Zebra striping is avoided; row states use subtle hover transitions (`#F8FAFC`) and full-row selection highlights via `#EFF6FF` with a 2px navy left-border mark.
- Row heights default to 40px (compact) with a toggle for 56px (expanded for asset thumbnails and multi-channel badges).

### Selection Controls (Checkbox & Radio)
- Checkboxes: 16x16px, 3px corner radius, `#CBD5E1` border on base. Checked state transitions to `#1E40AF` with a white checkmark icon.

### Attribute Enrichment Card
- White surface, 1px `#E2E8F0` border. Headers feature field name, channel availability indicators, and an AI confidence badge on the far right. Body accommodates side-by-side view comparing "Original Value" against "AI Suggested Value" with an instant accept/reject toggle.