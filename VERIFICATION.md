# Verification

The production build completed with `npm run build` (TypeScript and Vite). Playwright exercised the built preview in Microsoft Edge. Use [the verification script](scripts/verify.mjs) to repeat the checks.

| Area | Observed result |
| --- | --- |
| Homepage | SnowKenBurns loaded all three original CDN images. Browser checks observed canvas snowfall, horizontal shifts from pointer parallax, Ken Burns zoom and pan, and slide crossfades. The collection link scrolled to and focused the homepage product section. The secondary link opened Adventure Finder. Direction Aware Hover panned the real product image.
| Catalog | All 12 products displayed directly on the homepage and in the catalog. Search through both the header and catalog matched names and Greek descriptive text. Category, size and maximum price filters combined correctly. The empty state, reset and all three sort orders worked. |
| Product page | Photography and detail crop displayed. The size requirement blocked adding an unconfigured product, gave an inline error and focused the size group. |
| Cart | Size/color variants stayed separate. Add, increment, decrement and remove worked. Two units at €149.90 totaled €299.80. Cart contents and the count survived reload. A label identified the photographed color when it differed from the selected color. |
| Checkout | An empty cart was blocked. Blank fields and malformed email showed field errors. The fictional preset completed the flow, showed a confirmation and cleared the cart. The order summary identified the photographed color when it differed from the selected color. The test email was absent from browser storage. |
| Adventure Finder | Snow and winter preferences favored matching catalog items. The €150 budget produced two items totaling €149.80. Changing the budget produced a comparison, and returning from a product preserved results. Restart returned to step one. |
| Favorites | A saved product survived reload and was removable from the favorites page. |
| Responsive | Home, shop and product views rendered at 390, 768 and 1440 pixels. All visible images decoded and the measured pages had no horizontal overflow. Mobile navigation and the mobile filter drawer worked at both smaller widths. Finder and checkout also rendered at 390 pixels. |
| Runtime | The browser run recorded no page errors or desktop HTTP errors. |

The browser automation uses reduced motion for stable screenshot captures. Vite emitted dependency-level notices about ignored `use client` directives in the retrieved hero and Vaul/Radix. The 21st.dev review found zero errors, flagged intentional focus on opening the modal drawer and suggested additional color-token extraction. Browser coverage was limited to Microsoft Edge using viewport emulation. Core Web Vitals, real-device performance and a full screen-reader audit were outside this verification run.
