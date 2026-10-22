# Map photography — 2026-10-22

Concept: Explore Canada as a photographic field guide, where every selected pin opens a window into the preserved place.

Art direction: retain the existing paper/ink/vermilion tokens and display serif. Use a compact editorial heading, an aligned search field, restrained cluster markers, and a paper postcard with a 3:2 photograph. Keep labels and controls in the existing sans serif. Spacing follows 8/16/24px. No new fonts, libraries, tile providers, or scroll effects.

Signature: selecting a pin reveals its archive photograph, then allows previous/next photographs with a visible counter and caption. Fetch the existing place detail endpoint only when its popup opens; cache successful responses for this map visit. Keep text and the record link available when images fail or are absent. On mobile the same card fits within the viewport with 44px controls; reduce photo height on short screens. Reduced motion disables map and popup transitions.

Implementation: introduce a focused photo popup component, update map layout and controls, remove superseded map overrides from the shared editorial sheet, build and exercise real photos, navigation, search, language, and responsive layouts in the browser.
