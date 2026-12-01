# SEO lib: best practices

## How the apps use it

`apps/web` does three things with the lib:

- The app's `src/lib/seo/` folder calls `createSeo` once with the site's values, and exports `buildPageMeta` and `buildDefaultMeta`.
- The root route sets the site's defaults in its `head` with `buildDefaultMeta`.
- `vite.config.ts` registers `seoPrerender` with the same `seo` and the site URL of the build.

The `/app` route sets `NO_INDEX` in its `head`, so the private area stays out of search engines.

`packages/web/server` uses the `head` entry to build the tags of pages with data. The template has no such page yet.

## Recipes

### Keep the site's values in one place

Put the brand, the title, the description and the image in `createSeo` only. The root route, the pages and the build all read them from
there, so a change is made once.

### Use the same `seo` object for the build and the browser

Call `buildPageMeta` with the page's `seo` in the route's `head`, and give the same object to `staticData.seo` for the build. Then the
crawler's HTML and the browser's head agree.

### Prerender only the pages a crawler should read

Set `prerender: true` on static pages that have a fixed address. Leave it out for pages with parameters, pages that are only for
signed-in users, or pages with data: those cannot be written at build time.

```tsx
staticData: { prerender: true, seo: { title: "Pricing" } },
```

### Keep a private page out of the index

Set `noIndex: true` in `seo` for a page the search engines must not show. The page is still written, but it is left out of
`sitemap.xml`. For a whole area, set `robots` to `NO_INDEX` in the route's `head`, as the `/app` route does.

### Write the tags of a server page with `injectHead`

Build the tags with `buildMeta`, then `injectHead` into the shell. Never write a `<meta>` by hand in the server response: the lib
escapes the values, and it keeps one tag per key.

## Recommended configuration

| Option                      | Recommendation                                                                                                               |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `siteUrl` of `seoPrerender` | The public address of the site, without a trailing slash. It must match the address the crawler uses.                        |
| `imagePath`                 | A path of the site. The lib makes it absolute with the site URL. Use an image of at least 1200 x 630 px for a large preview. |
| `routesDirectory`           | Keep the default (`src/routes`) unless the routes live elsewhere.                                                            |
| `description`               | Short, and true for the home page. Each page should set its own.                                                             |

## Common mistakes

- **A value that needs code in `staticData`.** The plugin reads the route file without running it. A variable, a call, a template
  with a value or `as const` fails the build and names the node. Write literal values.
- **`prerender: true` on a route with parameters** (`$postId`) fails the build: it has no single address.
- **`prerender: true` without `seo`** fails the build: there is nothing to write.
- **A `seo` without a `title`** fails the schema check.
- **Running the build on an `index.html` that already has the tags.** `seoPrerender` refuses it and asks for a clean build. Build again
  from the source.
- **Two routes that resolve to the same address** fail the build.
- **Writing a `<meta>` by hand in `head`** for a value that `buildPageMeta` already sets. Use the lib, so the tag is keyed and replaced.
- **Forgetting `removeSeoHeadTags()`** at boot when the build wrote tags into `index.html`. Without it, the router's tags sit next to
  the build's, and the first page's description stays after navigation. The SEO rule notes that the template does not call it yet.
- **Importing `vite` in the runtime entry or in `head`.** The browser and the server bundle those entries.

## Edge cases

- **Route group and pathless folders** (`_landing-pages`, `_redirect`) do not appear in the address. The page's address is its path
  without them and without the trailing slash.
- **Files whose name starts with `-`** are ignored, the same as the router ignores them.
- **Routes without `prerender: true`** are not written. Their `seo` only gives tags to the browser.
- **A Nitro-style build** runs the plugin for the client and the server environments. The plugin writes only for the client, so the pages
  are not written twice.
- **Empty values** (an empty description) produce no tag. Only given values are written.
- **Values with quotes or angle brackets** (a post's title written by a user) are escaped before they reach the HTML.
- **`buildMeta` with no options** returns no tags.
- **`sitemap.xml`** always lists the home page, even when no page is prerendered.

## Testing tips

- The `head` entry is pure: test it with plain values. No DOM is needed.
- For the plugin, use a temporary folder with an `index.html` and a small route file, then check the written files. The existing tests
  do this.
- Test one route for each rule the build reads: prerender on and off, a missing `seo`, a parameter, a `noIndex` page, and a value that
  needs code.
- Test that an escaped title (`<`, `&`, quotes) is written as text, not as markup.
- A shared test site fixture (`test/site.ts`) gives the tests a site with fixed values.
