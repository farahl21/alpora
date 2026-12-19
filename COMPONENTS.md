# 21st.dev components

The connected 21st.dev MCP catalog was searched before interface work. Each source below was fetched in code mode by component ID and inspected. ALPORA uses an original page composition and styling. The Vaul drawer composition was adapted from the retrieved source. The other entries supplied interaction and layout patterns, reimplemented in local React and CSS. No paid component generation was used.

| Retrieved source | Application and adaptation |
| --- | --- |
| [Responsive Hero Banner](https://21st.dev/@sensewood8/components/responsive-hero-banner) · 9904 | `Home` uses an isolated full-bleed cover image, readability overlay, staggered entrance, and paired actions. ALPORA provides its own image, left-aligned two-line display and independent navigation. |
| [Drawer · Shopping Cart](https://21st.dev/@shaban/components/drawer) · 4485 | `Panel` adapts the Vaul portal, overlay, right-side content, header and footer composition. Used for cart, filters, search and mobile navigation, with local state, focus behavior and Greek labels. Vaul itself is MIT-licensed. |
| [Product Listing Card](https://21st.dev/@shadcnstore/components/product-card-1) · 28227 | `ProductCard` uses consistent imagery, product metadata and an action surface. ALPORA adds favorites, variants, primary-color photography and mobile-accessible sizing links. |
| [Thumbnail Image Viewer](https://21st.dev/@ibrandify/components/thumbnail-image-viewer) · 37501 | `Detail` uses focused media and a selected thumbnail strip. It presents a full view and a detail crop of the available product photograph. |
| [Ecommerce Category Page](https://21st.dev/@mohammadshehadeh/components/ecommerce-04) · 29395 | `Shop` adapts the sticky filters, small-screen filter sheet, filter chip, result count, sorting and empty-state structure to ALPORA’s product metadata. The retrieved Hirael source declares MIT. |
| [Bento Grid 01](https://21st.dev/@avanishverma4/components/bento-grid-01) · 9594 | The adventure index adapts the responsive uneven grid to three photographic category panels that link directly to filtered collections. |
| [Animated Group](https://21st.dev/@ibelick/components/animated-group) · 1154 | The hero uses the retrieved parent/child stagger timing pattern with plain CSS, a single easing curve and reduced-motion support. |
| [Morphing Arrow Button](https://21st.dev/@arunachalam/components/morphing-arrow-button) · 3179 | The adventure panels adapt the directional circle-to-wide arrow hover and focus treatment, using CSS and keeping the entire panel as the click target. |
| [Scroll Reveal](https://21st.dev/@cnippet-dev/components/scroll-reveal) · 18675 | The Finder preview applies a small appearance-on-entry treatment using native CSS view timelines when supported. |

Editorial Image Hero (19077) and Motion Navigation Menu (47265) were also retrieved and reviewed during selection. No registry assets, demo copy or remote runtime dependencies were imported from these examples.

## Targeted visual upgrade

- [Snow Effect Hero Section](https://docs.21st.dev/%40Faisal-wahiduzzaman/components/snow-effect-hero-section) · 54191 · MIT. Retrieved the original SnowKenBurns source and demo after finding the supplied attachment contained the brief and image URLs. ALPORA uses its original animation code and defaults. The sole source edit points its class joiner import at a local utility. Scoped CSS maps the original Tailwind utilities in Vite, and a wrapper supplies the Greek content and links. This entry supersedes the homepage hero entry above.
- [Direction Aware Hover](https://21st.dev/@manuarora700/components/direction-aware-hover) · 963 · MIT. Adapted Aceternity UI's angular pointer entry and directional image pan for shared product cards. The implementation uses native images, CSS transforms, reduced-motion support and the existing product links, with no additional runtime dependencies. [License listing](https://mcp.21st.dev/%40manuarora700/components/direction-aware-hover)