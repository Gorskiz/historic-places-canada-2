# Redesign verification

The design follows the Canadian heritage journal brief in `2026-10-21-redesign.md`.

## Observed results
- Production Vite build and the unified Worker asset build complete successfully.
- Existing integration suite: 10 tests pass, covering API structures, rate limits, and complete map results.
- English and French homepage layouts checked at 320, 390, 768, 1440, and 1920 pixels. The 320px plate controls initially overflowed by 3px; wrapping the controls fixes it. Final checks compare scroll width with document client width.
- Search submission finds Halifax records. Province selection updates the query. Filter panel opens, retains visible fields, and uses labelled controls.
- All map locations load (13,419 in the checked French dataset); typing Halifax filters the count to 23.
- Direct record navigation loads real photographs, record copy, and a Leaflet map. Photograph buttons open a native modal; Escape closes it. The same record fits mobile without horizontal overflow.
- Mobile menu opens, language switching closes it, and French markup uses `fr-CA`. Language choice persists locally.
- Keyboard Tab reaches the visible skip link; Enter focuses the main landmark.
- About, search, API documentation, map, record, and missing-route layouts checked. Narrow 320px checks cover the information pages and map. No image is missing an alt attribute on the homepage.
- API overview does not request ReDoc. Reference, examples, and dictionary tabs work. Browser testing caught a pre-existing incompatibility in the CDN `latest` alias (ESM v3); pinning the existing classic API to ReDoc 2.5.3 restores the interactive reference.
- Shared reduced-motion rules disable animation, transitions, and smooth scrolling. The renderer's custom navigation also consults reduced-motion preference. A browser-level reduced-motion emulation was not available in the connected surface.
- Independent code review found no important regressions.

## Payload and limits
The production entry is approximately 41.4KB JavaScript (14.3KB gzip), shared React 164.8KB (53.8KB gzip), and main CSS 29.5KB (6.7KB gzip). Maps, record maps, search, and API documentation are separate route chunks. No font download or homepage documentation-renderer download is required. Existing archive photographs are used locally; no stock imagery was introduced.

Field LCP, CLS, INP, CPU-throttled FPS, and Lighthouse scores were not measured by the connected browser surface. Do not interpret visual checks or bundle sizes as a verified performance score. Existing tooling emits an ES2024 target warning and Vite CommonJS deprecation warning; the tests emit Windows temporary-directory cleanup notices after passing.

## Design self-assessment (subjective)
Design 7.5, usability 7.0 pending throttled performance/accessibility audit, creativity 7.0, content 8.0: weighted design estimate 7.3. This is an internal estimate, not an award, submission, or measured audit score.
