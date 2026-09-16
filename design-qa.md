# Design and interaction QA

final result: passed

This is a visual/primary-flow acceptance result, not a claim of pixel identity or production readiness. The embedded-browser download confirmation gap is recorded below.

## Source and implementation evidence

Source truth: `reference/stitch/{product_edit_ai_enrichment_executive_demo,review_ai_suggestions,backend_product_data,product_listing_search_experience}/screen.png`, together with the corresponding `code.html` files.

Implementation: http://localhost:4173, observed in Codex's in-app browser.

Desktop CSS viewport: 1280 × 1000. Delivered viewport screenshots are 1280 × 1000 pixels (effective output density 1). The Stitch export screenshots are 891 × 1600 (editor), 1372 × 1600 (review), 1100 × 1600 (backend), and 1081 × 1600 (store). Those exported full-page images are rescaled to 1280px width, inferred from the 256px sidebar in source HTML, then cropped to the top 1000px. The source and current implementation are combined side by side in each comparison. This avoids claiming pixel-precise comparisons between differently scaled exports.

| Screen | State | Rendered evidence | Combined comparison | Focused comparison |
|---|---|---|---|---|
| Editor | Generated, before application | `qa/editor-viewport.png` | `qa/editor-comparison.jpg` | `qa/editor-focus-comparison.jpg` |
| Review | 12 suggestions selected; source-required fields unknown | `qa/review-viewport.png` | `qa/review-comparison.jpg` | `qa/review-focus-comparison.jpg` |
| Backend | Approved record | `qa/backend-viewport.png` | `qa/backend-comparison.jpg` | `qa/backend-focus-comparison.jpg` |
| Store | Search for black men's running shoes; 8 actual results | `qa/store-viewport.png` | `qa/store-comparison.jpg` | `qa/store-focus-comparison.jpg` |

The mock screenshots use different selected counts and fake operational totals. Exact count/copy identity is deliberately not a pass criterion. The source shows preselected approvals; the implementation starts unchecked. Some captures include the transient success toast, absent from the static mock.

Mobile CSS viewport: 390 × 844. Evidence: `qa/editor-mobile-viewport.png`, `qa/review-mobile-viewport.png`, `qa/store-mobile-viewport.png`, `qa/backend-empty-mobile-viewport.png`. DOM measurements showed document width 390px on all four screens; populated backend was checked as well. The mobile shell and toolbar remain usable. Both desktop and mobile primary actions were exercised.

Initial full-page capture attempts from the embedded browser produced incorrectly scaled/duplicated composites. Those files were discarded; only viewport screenshots and normalized combined comparisons are used as evidence.

## Findings and fixes

1. [P2, fixed] Extra desktop top padding shifted content from the Stitch header baseline. Reduced workspace top padding from 76px to 56px. Adjusted sidebar row density and first section spacing. Recaptured all four desktop routes; final evidence is in the table above.
2. [P2, fixed] Backend section titles were too large relative to the compact source cards. Matched 16px/24px heading scale in the backend. Final backend comparison shows the corrected typography while keeping the larger page title.
3. [P2, fixed] Narrow-layout CSS initially hid the lower facet groups. Removed the hiding rule so Material, Shoe Height and Terrain remain available on mobile. All tested viewport widths fit without horizontal document overflow.
4. [Functional, fixed] Both price-sort branches initially matched the words in "Low to High". Switched to exact option matching. Browser re-test confirmed ascending $130…$165 and descending $165…$130.
5. [P3, accepted] Source screenshots have a different image for the hero SKU in each stage. Implementation deliberately uses the editor's original image consistently across its record and storefront.
6. [P3, accepted] Source copy contains performance claims, live-pipeline percentages and suggested integration states. Implementation uses shorter, truthful demo copy. This changes some wrapping/section heights; the hierarchy and visual language remain intact.

No remaining actionable P0/P1/P2 visual findings.

## Required fidelity surfaces

- **Typography:** local Inter and JetBrains Mono match the source families. Compact header/labels, 24px page headings, 20px editor/review sections, and 16px backend sections preserve the hierarchy. Source raster scaling causes antialiasing differences; these are not interpreted as font mismatches.
- **Spacing/layout:** retained 256px admin sidebar, fixed 56px header, 20px cards/gaps, two-column editor, grouped review rows/fixed approval bar, equal backend columns, and four-column storefront grid. Mobile adapts with a navigation drawer and stacked layouts. Dynamic content has intentional length differences.
- **Color/tokens:** navy #00288e, violet #712ae2, lavender #f2f3ff, canvas #faf8ff and green confidence treatments retained. Store color swatches adjusted to the source's softer palette.
- **Images:** original Stitch image assets were reused, not recreated. Images rendered successfully during the eight-result storefront check. No custom-drawn logo or image replacement was introduced.
- **Copy/content:** screen names, product identity, key actions and taxonomy concepts retained. Mock status and real result counts replace misleading static numbers. Unknown source-required values remain visible but unavailable for approval without evidence.

## Primary interaction evidence

- Generated suggestions from editor; no values were auto-approved.
- Selected high-confidence rows, individually selected Mesh and Road, then applied 12 suggestions.
- Inspected actual JSON rendered in the browser: 11 attributes plus description; Secondary Color, Water Protection, Cushioning Level and Heel-to-Toe Drop remained pending.
- Attempted Water Protection = Waterproof with no evidence: visible validation error prevented saving.
- Verified 8 search results → 6 with Mesh; disabling enriched attributes produced no matches for that constrained query.
- Verified no-result search and Clear Search & Filters recovery.
- Verified both price sort directions after repair.
- Uploaded a real local source image via the browser file chooser: Upload (4) became Upload (5).
- Changed category to Clothing: previous suggestions/approval invalidated and relevant clothing suggestions generated.
- Reloaded backend: approved record persisted.
- Reset restored initial footwear draft.
- Browser logs checked: no warnings/errors in the final observed run.
- `npm run build`: passed.
- `npm test`: 9 domain tests passed (approval, source guards, schema rejection, search, applicability, every configured category/type preset).
- `npm run test:sites`: 4 inherited packaging/worker tests passed.

## Export verification limit

Copy JSON reported success. Download JSON executed without console errors but the in-app browser did not produce its download event or confirm a saved file, including on retry. Do not describe file download as browser-verified. README gives the limitation and an alternative; `qa/sample-approved-product.json` is a checked, concrete example of the observed approved payload. This does not block the four-screen demo or its visual acceptance.

## Implementation checklist

- [x] Compare normalized source/rendered views and focused regions.
- [x] Correct desktop spacing, backend type scale and mobile facet availability.
- [x] Verify editor → human review → JSON → storefront.
- [x] Check mobile layout, data persistence, image upload, policy guard and sorting.
- [x] Build, test, document and retain running preview.
- [x] Record unsupported verification instead of treating it as success.

Follow-up polish: source-specific decorative dots/metadata can be refined further if requested. Gemini and real PIM integration are intentionally future work.
