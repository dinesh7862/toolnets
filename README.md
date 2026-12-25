# Toolnest

Phase 1 of a 560-tool plan. The category minimums add up to 560. Only the tools in lib/registry.ts appear on the site.

## Run locally

Use Node 24 and npm. Install with `npm ci`. Run `npm run dev` for development. For release checks, stop dev, run `npm run build`, then `npm start`. Open http://localhost:3000/.

With the production server running, use another terminal for `npm run count` and `npm test`. Override TEST_URL for another server. Set CHROME to a Chromium executable if it is outside /usr/bin/chromium. Tests use synthetic data and local files. Use a secure context such as HTTPS or localhost for the clipboard.

## Project map

- app/page.tsx, app/layout.tsx and app/style.css define the home page, shared navigation and theme.
- app/tools/[slug] builds tool pages, metadata and FAQ structured data.
- app/category/[slug] and app/[slug] handle category, directory, favorites and information pages.
- app/robots.ts and app/sitemap.ts publish crawl instructions.
- components/Directory.tsx renders search, favorites, categories and recent history.
- components/Workbench.tsx handles input, preview, clipboard and local download.
- lib/registry.ts holds all published tool metadata and relationships. IDs follow row order. Append new entries without reordering.
- lib/run.ts defines fields and browser processing. lib/questions.ts supplies FAQ questions in the same order.
- tests/count.mjs checks route status, sitemap and metadata. tests/browser.mjs exercises sample inputs at 360px. tests/licenses.mjs generates LICENSES.md.
- public/pdf.worker.min.mjs is copied from node_modules/pdfjs-dist/build. Refresh it whenever upgrading PDF.js.

## Before public launch

Set NEXT_PUBLIC_SITE_URL to the final HTTPS origin without a trailing slash and NEXT_PUBLIC_CONTACT_EMAIL to a monitored inbox before building. Review legal copy and host logging. The contact page shows an explicit local notice until configured. No analytics, paid APIs, affiliate tracking or ad scripts are installed. The empty between-section ad slot is hidden. Revisit consent, disclosures and privacy before monetization. Popular tools are editorial picks, not measured traffic.

The background remover uses colour distance, not subject recognition. PDF compression rasterizes pages and is intended for scans. Check output size and preserve originals. PDF merge is for unlocked files. The passport maker only crops. The unit converter currently covers lengths. The document builders export text with a browser print option. Test print layouts and PDF compatibility on the target devices before launch.

## Next batch

Use the first 25 unchecked image entries in TOOLS-CHECKLIST.md. Extend the processing code, registry, FAQs and browser cases together. Run the production checks before marking any batch complete. Count complete when the category requirements, output checks, route audit and final Lighthouse review are satisfied.
