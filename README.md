# Catalog Enrich AI

Stitch-based demo: Product Editor → human review → structured JSON → consumer search/filter.

Live demo: https://enrich-ai-gules.vercel.app/

## Run

Node 22+, `npm ci`, then `npm run dev -- --host 127.0.0.1 --port 4173 --strictPort`.
Open http://localhost:4173. Vite serves both the UI and `/api/service` locally.

- `npm test`: domain, seed coverage, server authentication, persistence contract, concurrency, AI policy and quota tests.
- `npm run build`: static UI in `dist/client`, plus preserved Sites packaging.
- `npm run test:sites`: inherited static Sites deployment checks.

Without server environment variables the demo explicitly stays in local/mock mode. Do not mistake the backend JSON screen for a database connection. Vercel runs `api/service.js`; the inherited Sites worker does not implement these APIs.

## Seed data

53 products: 8 original Stitch footwear examples plus 45 fictional Everyday Studio products covering every combination of:

- Footwear, Clothing, Accessories
- Newborn, Infant, Toddler, Kids, Adult
- Male, Female, Unisex

Use **Products** or **Choose product** to switch editor records. The new seed pictures are clearly labeled illustrative SVGs, not product photography. Gender and age are supplied catalog metadata, never inferred from colors. Search/filter includes age group and material. All product types from the master taxonomy are available in the editor; the seed collection covers demographic combinations, not every possible taxonomy value.

The initial search remains `black men's running shoes` for the original executive walkthrough. Clear it or choose Clothing/Accessories to explore the expanded catalog.

## Free server setup

Use **Supabase Free**, **Gemini Developer API Free**, and the existing Vercel project only if its plan permits the intended use. Vercel Hobby is restricted to personal/noncommercial use. A business demo needs an eligible hosting plan/provider; do not silently upgrade. Supabase Free currently includes 500 MB database storage and may pause after inactivity. Gemini free quotas vary by project/model and free-tier submitted content may be used to improve Google's products: use demo data only.

1. Create/select a Supabase **Free** project. Run `database/setup.sql`, then `database/seed.sql` in its SQL Editor. The seed is idempotent and never overwrites saved work. Regenerate with `node scripts/seed-sql.mjs` after changing fixtures.
2. In Google AI Studio create/select a Gemini project **without billing enabled**. Create an API key. Do not enable paid billing or automatic paid fallback.
3. Put the following **server-only** values in Vercel project Environment Variables (Production), then redeploy. For local development use ignored `.env.local` and restart Vite. Never paste keys in chat or commit them.

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server service-role key from the project API settings |
| `DEMO_ADMIN_PASSWORD` | A long random demo password (at least 24 characters) |
| `GEMINI_API_KEY` | API key from an unbilled Gemini project |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` (verify availability in your project's free tier) |
| `GEMINI_FREE_TIER_CONFIRMED` | `true` only after verifying that project's billing is disabled |

4. Open **Connect workspace** and enter the demo password. This loads the shared server copy, replacing the browser draft. Use the same password on another device.
5. **Save Draft** persists the current workspace; **Apply Suggestions** also attempts a server save. The status explicitly distinguishes server success, local-only saves, and failed saves. Editing alone does not automatically publish server changes. Browser storage is a recovery cache.
6. Test a save on device A and reload the server copy on device B. AI Configuration should show Gemini and configured database. Test one live enrichment and inspect the approved JSON provider `gemini`.

The app cannot inspect your Google billing account; the confirmation variable is an operator guard, not a billing API check. Free status depends on the external account settings. The database atomically caps live AI at 20 attempts/day and one per 10 seconds for the whole demo. Lower provider quotas can still return 429. Requests stop on quota exhaustion; there is no paid fallback, automatic retry, image generation, grounding, or background polling.

## Storage and safeguards

One small JSONB workspace holds drafts, suggestions, selected approvals and history for up to 100 products. This deliberately avoids production PIM complexity. Read-only consumers receive seeded/approved products; private drafts and source provenance are not returned by the public catalog endpoint. Database tables have RLS enabled with no anonymous/authenticated policies. Only the server service role can access them.

Editing and AI require an eight-hour HttpOnly, SameSite cookie obtained with the demo password. Changing the password invalidates existing sessions. This shared password is appropriate for a controlled demo, not production multi-user administration. Server saves use revision checks: simultaneous stale saves fail instead of overwriting another device. Use **Reload server copy** to resolve a conflict (this discards the current local edits).

The request/workspace limit is 3 MB. Keep uploaded images small, or use hosted HTTPS image URLs. Up to four images are resized to 1024 pixels and sent as inline JPEGs for each Gemini call. Remote images need CORS permission; otherwise upload directly. The server never fetches arbitrary user-supplied image URLs.

Gemini receives the authoritative taxonomy and supplied source notes. Suggestions are schema-validated and always start unselected. SOURCE_REQUIRED attributes without an exact supporting excerpt in supplied title/notes are nulled server-side. This checks evidence presence, not source truth. Human review remains mandatory, especially for descriptions and technical claims. Confidence is a model estimate, not calibrated accuracy. Source notes and text in images are untrusted input.

## Deployment

The GitHub repository is connected to Vercel. `vercel.json` uses `npm ci`, `npm run build`, and `dist/client`. Hash routes need no rewrite. Server keys must not use the `VITE_` prefix. Changes on `main` trigger Vercel builds; configure environment values before expecting live storage/AI.

## Files

- `src/App.jsx`, `src/styles.css`: Stitch visual language and four screens.
- `src/catalog.js`, `public/seeds`: seed products and illustrative images.
- `src/domain.js`, `src/taxonomy.json`: taxonomy, policies, validation and approval.
- `src/enrichment.js`, `src/storage.js`: mock/live adapters and image normalization.
- `server/service.js`, `api/service.js`: Gemini, database, auth, public catalog API.
- `database/setup.sql`, `database/seed.sql`: restricted schema, quota and safe initial seed.
- `reference/stitch`, `STITCH-AUDIT.md`: original source and design audit.

No checkout, payments, product feeds or third-party PIM integrations are enabled. All prices and added product claims are demo fixtures.

### Enriched copy
New enrichment produces a product description of at least 800 characters (prompt target: 1,000–1,500), a separate SEO meta title (maximum 60 characters), and a separately written SEO meta description (maximum 160 characters). Copy uses supported product attributes; unknown specifications must not become marketing claims. SEO keywords come from product identity and attributes, not search-volume research. All three fields have independent edit/approval controls and save to the approved JSON. Invalid generated copy returns a clear error without automatic AI retries. Existing saved content remains compatible; regenerate to get the new copy fields.

### Product image inputs

- **Upload** accepts local JPG, PNG, or WebP files.
- **Multiple URLs** accepts 1–8 direct image URLs, one per line.
- **JSON Set URL** accepts one public JSON endpoint, then extracts up to eight URLs from an `items` or `images` array. Each entry can be a URL string or an object with `src`, `url`, or `imageUrl`. HTTP image links in the response are normalized to HTTPS.

The JSON endpoint and image host must allow browser access (CORS). The JD Sports image-set shape `{ "items": [{ "src": "..." }] }` is supported.
