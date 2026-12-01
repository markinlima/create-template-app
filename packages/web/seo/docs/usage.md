# SEO lib: usage

## Install

Declare the lib in the consuming workspace's `package.json`:

```json
"@web/seo": "workspace:*"
```

The three entries come from the same package: `@web/seo`, `@web/seo/head` and `@web/seo/vite`.

Then run `bun install` at the repo root.

## Public API

### Runtime entry (`@web/seo`)

| Export               | Kind     | Purpose                                                                                                  |
| -------------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `createSeo`          | function | Binds the site to the page functions. Returns `buildPageMeta`, `buildDefaultMeta`, `buildStaticPageHtml` |
| `Seo`                | type     | What `createSeo` returns                                                                                 |
| `SeoSite`            | type     | The site: `name`, `title`, `description`, `keywords`, `imagePath`, `locale`                              |
| `pageSeoSchema`      | Zod      | The schema of a page's SEO: `title`, `description?`, `noIndex?`                                          |
| `PageSeo`            | type     | The type inferred from `pageSeoSchema`                                                                   |
| `removeSeoHeadTags`  | function | Removes, from the document, the tags the build or the server wrote                                       |
| `NO_INDEX`           | constant | `robots` value that keeps a page out of search engines                                                   |
| `SEO_TAG_ATTRIBUTE`  | constant | The attribute (`data-seo-tag`) on every written tag                                                      |
| `MetaTag`, `LinkTag` | types    | One meta tag, one link tag                                                                               |

### Head entry (`@web/seo/head`)

| Export                                                | Kind            | Purpose                                                                                  |
| ----------------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------- |
| `buildMeta`                                           | function        | Builds the tags of a page from the options it passes                                     |
| `BuildMetaOptions`                                    | type            | The options of `buildMeta`                                                               |
| `mergeMeta`                                           | function        | Puts lists of meta tags together; a later tag with the same key replaces the earlier one |
| `getMetaKey`                                          | function        | The key that identifies a meta tag                                                       |
| `injectHead`                                          | function        | Writes the tags into an HTML string, replacing the ones with the same key                |
| `renderHeadTags`                                      | function        | Renders the tags as HTML                                                                 |
| `HeadTags`                                            | type            | `{ meta: MetaTag[]; links: LinkTag[] }`                                                  |
| `NO_INDEX`, `SEO_TAG_ATTRIBUTE`, `MetaTag`, `LinkTag` | constant, types | As in the runtime entry                                                                  |

### Vite entry (`@web/seo/vite`)

| Export                | Kind     | Purpose                                                                                          |
| --------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `seoPrerender`        | function | The Vite plugin: writes the site's tags, the prerendered pages and `sitemap.xml` after the build |
| `SeoPrerenderOptions` | type     | Options of `seoPrerender`: `seo`, `siteUrl`, `routesDirectory?`                                  |

### `createSeo(site)`

| Member                                                  | Returns     | Use                                                                            |
| ------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------ |
| `site`                                                  | `SeoSite`   | The site as given                                                              |
| `buildPageMeta(page)`                                   | `MetaTag[]` | The tags a page changes: title (with the brand), description, `robots`         |
| `buildDefaultMeta({ siteUrl })`                         | `MetaTag[]` | The tags every page shares: the site's title, description, Open Graph, Twitter |
| `buildStaticPageHtml({ shell, siteUrl, path?, page? })` | `string`    | The shell with the site's tags, and the page's tags when `page` is given       |

### `buildMeta(options)`

Returns `HeadTags`. Each option is written only when it has a value.

| Option                                                                      | Written as                                                                    |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `title`                                                                     | `<title>`, `og:title`, `twitter:title`                                        |
| `description`                                                               | `description`, `og:description`, `twitter:description`                        |
| `url`                                                                       | `og:url`, `twitter:url`                                                       |
| `image`                                                                     | `og:image`, `twitter:image` (absolute address)                                |
| `imageWidth`, `imageHeight`                                                 | `og:image:width`, `og:image:height`                                           |
| `siteName`, `locale`, `type`                                                | `og:site_name`, `og:locale`, `og:type`                                        |
| `twitterCard`, `twitterCreator`                                             | `twitter:card`, `twitter:creator`                                             |
| `keywords`, `author`, `applicationName`, `referrer`, `robots`, `themeColor` | `keywords`, `author`, `application-name`, `referrer`, `robots`, `theme-color` |
| `articleAuthor`, `articlePublishedTime`, `articleModifiedTime`              | `article:author`, `article:published_time`, `article:modified_time`           |
| `canonical`                                                                 | `<link rel="canonical">`                                                      |

## Examples

### Define the site once

```ts
import { createSeo } from "@web/seo";

export const seo = createSeo({
  name: "Example App",
  title: "Example App",
  description: "FIXME: what the site is about.",
  keywords: "FIXME, keywords",
  imagePath: "/images/opengraph.webp",
  locale: "pt_BR",
});

export const { buildPageMeta, buildDefaultMeta } = seo;
```

The values are placeholders. `imagePath` is a path of the site; the lib makes it absolute.

### Set the site's defaults on the root route

```tsx
export const Route = createRootRouteWithContext<RouteContext>()({
  head: () => ({
    meta: seo.buildDefaultMeta({ siteUrl: env.VITE_FRONTEND_URL }),
  }),
});
```

### Give a page its own tags

```tsx
export const Route = createFileRoute("/about-us/")({
  staticData: {
    prerender: true,
    seo: { title: "About us", description: "FIXME: what the page is about." },
  },
  head: () => ({
    meta: buildPageMeta({ title: "About us", description: "FIXME: what the page is about." }),
  }),
});
```

The `seo` in `staticData` is what the build reads to write the page. The `head` is what the router writes in the browser. Keep the
two the same. The SEO rule in `.agents/rules/web/structure/seo.md` describes a `pageHead` helper that would read `staticData.seo` for
you; the template does not have it yet.

### Prerender the pages at build time

```ts
// vite.config.ts
import { seoPrerender } from "@web/seo/vite";
import { seo } from "./src/lib/seo/seo.ts";

export default defineConfig({
  plugins: [seoPrerender({ seo, siteUrl: "https://example.test" })],
});
```

Import `seo` with a relative path: the Vite config loads it before the `@` alias exists.

### Build the tags for a server response

```ts
import { buildMeta, injectHead } from "@web/seo/head";

const tags = buildMeta({
  title: "Post",
  description: "A short text",
  url: postUrl,
  image: postImage,
  canonical: postUrl,
});

const html = injectHead(shell, tags);
```

`buildMeta` returns `HeadTags` (`{ meta, links }`), which is what `injectHead` takes. `injectHead` replaces the tags of the shell that
have the same key, and adds the new ones before `</head>`. To combine two sets of tags, use `mergeMeta` on the `meta` lists; a later tag
with the same key replaces the earlier one.

### Remove the build's tags when the app boots

```ts
import { removeSeoHeadTags } from "@web/seo";

removeSeoHeadTags();
```

Call it once, before the app mounts, so the router writes the tags of each page itself.
