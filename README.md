# Catalog Enrich AI

A working executive prototype adapted from the supplied Stitch export. The four linked screens are Product Editor → Review AI Suggestions → Backend Product Data → Consumer PLP/Search.

## Run locally

Requires Node.js 22 or later and npm. No API key is needed.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
```

Open http://localhost:4173. Use this same hostname consistently: browser storage is separate for `localhost` and `127.0.0.1`.

```sh
npm test           # taxonomy, approval, evidence and search tests
npm run build     # production output in dist/client
npm run preview -- --host 127.0.0.1 --port 4174
```

The included Sites packaging helper also produces `dist/server/index.js`; it is inherited from the starter and is not a Gemini backend. Nothing has been deployed.

## Two-minute demo

1. Start in Product Editor with the Nike Pegasus sample. Click **Enrich with AI**.
2. Click **Review Suggestions**, then **Select All High Confidence**. Selection does not apply changes yet.
3. Review **Upper Material = Mesh** and **Surface / Terrain = Road**, and check those two rows. Leave Secondary Color and the three unknown technical fields unchecked.
4. Click **Apply 12 Suggestions**. Backend Product Data shows only the approved description and 11 attributes. Unapproved fields are listed as pending, not published as values.
5. Open **Consumer Preview**. Search `black men's running shoes`: 8 sample products match.
6. Select **Upper Material → Mesh**: results narrow to 6. Change sort, remove filter chips, or try an empty search.
7. Toggle **Use enriched attributes** in the demo toolbar to show the difference when the structured attributes are unavailable.

To start over, use the reset icon beside Sarah Jenkins in the sidebar. Drafts, suggestions and approvals persist in the current browser. Changing title, brand, category, type or images invalidates suggestions and the current approved snapshot, preventing stale data from appearing downstream.

## What works

- Editable product title, brand, category and type.
- Local JPG/PNG/WebP upload, image URLs, and pasted JSON arrays of image URLs. Up to eight images, each local upload under 1 MB. URL images require network access; default Stitch assets and fonts are local.
- Asynchronous mock enrichment with a loading state.
- Human selection, bulk high-confidence selection, editing, evidence notes and approval.
- Source-required fields cannot be selected through the editor without a value and evidence note; application validation also rejects them without evidence.
- Approved JSON, copy action, download action, SEO fields derived from approved content, and a small local history.
- Search, compound filters, counts, chips, sorting, wishlist, product details and a no-results state.
- Global, Footwear, Clothing and Accessories taxonomies from the referenced EAA conversation. Product-type applicability excludes irrelevant bag/eyewear/headwear fields and clothing top/bottom fields.
- Responsive layouts and keyboard-operable controls.

## Deliberate demo limits

This is a frontend prototype with one editable hero SKU and seven other pre-enriched footwear samples. Clothing and Accessories have schemas and category-aware sample suggestions, but the seeded storefront photography remains footwear. Replace images/title/brand when testing another category. Sample values and confidence scores are deterministic fixtures: uploaded images are **not analyzed** and no Gemini request is made. Values must be reviewed even when marked high confidence. Source notes are recorded, not independently fetched or verified.

Only a focused subset of the master taxonomy is suggested per product. Browser storage is not a production database. Local uploaded images use data URLs and share browser storage capacity. The backend view is a live structured frontend payload, not an external service. Feeds, PIM integrations, authentication, purchasing and real publishing are outside scope. Prices are demo fixtures, not current retail prices.

**Embedded browser export caveat:** the JSON download action runs without a console error, but this Codex in-app browser did not emit a download event or confirm a saved file during testing. Use Copy JSON, open the app in a regular browser, or use the included `qa/sample-approved-product.json`. The copy action reported success in the browser. This limitation is not presented as a verified file download.

## Project structure

- `src/App.jsx`: four screens and their focused UI components.
- `src/styles.css`: responsive components using Stitch's palette, typography, density and layout.
- `src/taxonomy.json`: complete master attribute configuration transcribed from EAA 2026.
- `src/domain.js`: applicability, enum/type validation, approval payload and search matching.
- `src/enrichment.js`: mock provider and prepared same-origin HTTP adapter.
- `src/catalog.js`: seeded product records and hero-record replacement.
- `public/assets`: 15 locally cached original Stitch image assets.
- `reference/stitch`: unmodified export HTML, screenshots and design document.
- `STITCH-AUDIT.md`: source audit and implementation decisions.
- `design-qa.md`, `qa/`: visual and interaction verification.

## Connecting Gemini later

The UI calls `enrichmentProvider.enrich(draft, { signal })`. Keep that contract.

1. Implement a server endpoint, for example `POST /api/enrich`. Store the Gemini API key on that server; do not add it to browser code or a `VITE_` environment variable.
2. Receive the product draft and load the authoritative taxonomy server-side. Treat title, images and source text as product data. Resolve permitted image inputs and verified source excerpts on the server.
3. Ask Gemini for a structured response using the schema below. Return null when source-required evidence is unavailable. Do not accept model-supplied policy declarations as authoritative.
4. Validate category/type applicability, enum values, multi-value arrays, numeric units, confidence ranges and source evidence server-side. Also preserve the client validation and approval step for UX.
5. Set `enrichmentProvider = createHttpProvider('/api/enrich')` in `src/enrichment.js`. The adapter handles cancellation, HTTP failures, JSON parsing and response validation. Add your backend proxy configuration or serve the API on the same origin.
6. Update provider metadata in the approved payload and the visible mock labels, then test with representative labeled products. Confidence should not be described as measured accuracy.

Expected response:

```json
{
  "suggestions": [
    {
      "key": "primary_color",
      "value": "Black",
      "confidence": 0.98,
      "evidence": "Product image 1",
      "reason": "Dominant visible upper color."
    },
    {
      "key": "water_protection",
      "value": null,
      "confidence": 0,
      "evidence": "",
      "reason": "No verified supplier specification."
    }
  ]
}
```

`description` is a special string suggestion. Other keys come from the active taxonomy; multi-value fields must use arrays. Provider output cannot auto-approve a value: the client validator always initializes `selected: false`.

## Deploy on Vercel

Import `MuhammadTegarAl/EnrichAI` and use the repository root as Root Directory. `vercel.json` sets the Vite framework, `npm ci`, `npm run build`, and output directory `dist/client`. No environment variables are required for this mock demo. Routes use URL hashes, so no server-side route rewrite is needed.

All visitors get their own browser-local draft and approvals. Sharing the URL does not share a user's saved catalog state.
