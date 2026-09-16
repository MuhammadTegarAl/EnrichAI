# Stitch export audit

Source: `stitch_catalog_enrich_ai_prototype (1).zip`, retrieved from the attachment to EAA 2026. The original `/mnt/data` path was not present on this Mac; the conversation attachment supplied the local archive.

## Inventory

| Export folder | Contents | Use |
|---|---|---|
| catalog_enrich_ai_logo | HTML + PNG | Original brand image |
| product_edit_ai_enrichment | HTML + PNG | Older, more complex editor retained as reference |
| product_edit_ai_enrichment_executive_demo | HTML + PNG | Primary editor source |
| review_ai_suggestions | HTML + PNG | Review layout and approval bar |
| backend_product_data | HTML + PNG | Two-column data cards / dark JSON panel |
| product_listing_search_experience | HTML + PNG | Separate LIFESTYLE storefront, facets and eight product cards |
| precision_catalog_intelligence_platform | DESIGN.md | Source palette, typography and component guidance |

Six static HTML pages, six screenshots and one design document. No package.json, application framework, reusable JS component system, API implementation, database or working application state was included. The HTML uses Tailwind's browser CDN with inline token configuration, Google Fonts (Inter / JetBrains Mono), Material Symbols, and external Google-hosted image assets. Most controls and links are static.

## Adaptation

The executable app uses React 19 and Vite, with Tailwind 3 compiled locally. It converts the Stitch sections into stateful components and preserves the original assets, palette, fixed 256px sidebar, compact header, editor split layout, confidence chips, review groups, dark JSON panel, storefront filter rail and four-column retail grid. Original exports remain unmodified under `reference/stitch`.

Tokens retained: background #faf8ff, white cards, secondary surfaces #f2f3ff, navy #00288e, violet #712ae2, green confidence treatments, Inter and JetBrains Mono. Material Symbols are installed locally. All 15 distinct source image URLs used by the four selected pages were downloaded successfully.

The supplied DESIGN.md prose and its frontmatter disagree in several places. The selected screens and their inline HTML configuration take precedence over prose for colors/layout. CSS adds responsive behavior where the desktop mock had none.

## Necessary behavior changes

- Initial editor starts before generation; the screenshot depicts the generated state.
- Sidebar active state follows the actual screen.
- Fixed invented operational KPIs and implied live integrations were replaced by honest prototype status.
- Generated and approved counts reflect real state; the static export used inconsistent totals.
- Bulk selection requires a separate Apply action. No prechecked automatic approvals on initial generation.
- Technical claims without source evidence remain empty. Source-required edits record a source note.
- The hero product's image and approved data stay consistent across editor, JSON and storefront.
- Eight actual product records replace fictitious 24-result pagination. Filtering changes the actual result set (8 to 6 for Mesh after the recommended approval flow).
- A small demo toolbar allows return to the catalog and a before/after enrichment comparison.
- Shopping checkout and unrelated PIM administration are not implemented. Existing navigation points to the four screens or compact taxonomy/config/history dialogs.

Taxonomy was extracted from the full EAA 2026 conversation, retaining all four families and the three policy identifiers. The default suggestion subset remains compact.
