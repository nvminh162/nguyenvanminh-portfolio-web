# Search and sharing

[Site configuration](../../src/data/config.ts) owns the public URL, name, role, descriptions and portrait URL. The profile always uses the [default portrait](../../public/assets/avatars/default.webp), including during seasonal previews. The [homepage](../../src/app/page.tsx) renders the canonical URL, Open Graph and Twitter cards, and a JSON-LD graph with WebSite and ProfilePage. The profile identifies a single person and references the GitHub and LinkedIn URLs in [contact data](../../src/data/contact.tsx).

The canonical URL is the homepage for every seasonal preview. Hash links identify sections within that document. Keep only indexable pages in the [sitemap](../../public/sitemap.xml) referenced by [robots.txt](../../public/robots.txt). The shared layout does not assign the homepage canonical or an index directive to errors.

When replacing the [sharing image](../../public/assets/seo/og-image.png), update its width and height to match the actual file. Check the initial HTML before hydration, including an error URL, and validate the structured data in the [Rich Results Test](https://search.google.com/test/rich-results). Keep claims consistent with the visible profile.

Use [Search Console](https://search.google.com/search-console/) to inspect the indexed URL and compare clicks, impressions, click-through rate and average position over comparable windows. Separate name and handle searches from role and project searches. Lighthouse tests page structure and cannot measure ranking.
