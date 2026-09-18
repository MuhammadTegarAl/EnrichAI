# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

Demo infrastructure must use free plans only. Do not enable billing, paid fallbacks, paid models, or paid add-ons. Keep API credentials server-side. All category × age × gender seed combinations must remain covered.

Generated product descriptions must be at least 800 characters, comprehensive and grounded in supported attributes. Generate separate e-commerce SEO meta titles and descriptions; do not reuse a truncated product description. Keep all three copy fields editable and subject to human approval.

Product media supports three distinct inputs: local upload, multiple direct image URLs (one per line), and one JSON Set URL whose response contains multiple image records. JSON Set URLs are endpoint URLs, not pasted JSON arrays.
