# SEO lib: overview

`@web/seo` gives a web app its search and link-preview tags: the `<title>`, `description`, `robots`, Open Graph, Twitter and canonical
links. It comes in three entries, each for one place where the tags are written.

## The problem it solves

- Crawlers that do not run JavaScript read only the HTML the server or the build sends. Without tags in that HTML, the site has no title
  and no preview.
- The same tags must come from one source, whether they are written by the build, by the server, or by the browser's router.
- A value written by a user (the title or text of a post) must never break the HTML. Tags must not be built by hand.

## The three entries

| Entry           | Where it runs                          | What it does                                                                                                                    |
| --------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `@web/seo`      | The browser (bundled), the app         | `createSeo(site)`: the site's defaults and per-page meta for the router. `removeSeoHeadTags()` removes the tags the build wrote |
| `@web/seo/head` | Anywhere: Bun, Node, the browser       | Pure functions: build the tags (`buildMeta`), merge them, render them and inject them into HTML                                 |
| `@web/seo/vite` | The Vite build (Node), not the browser | `seoPrerender()`: after `vite build`, writes the tags into `index.html` and a page per prerendered route, plus `sitemap.xml`    |

## What it does

- Holds what the site says about itself (name, title, description, keywords, image, locale) once, in `createSeo`.
- Builds the tags of a page from a small set of options. One option is written to every tag that carries it (`title` becomes
  `<title>`, `og:title` and `twitter:title`).
- Replaces a tag that already exists, so the same tag never appears twice in the HTML.
- Marks every written tag with an attribute, so the app can remove the build's tags when it boots.
- Reads the route files of the app at build time, without running them, to find the pages to prerender.

## What it does NOT do

- It does not run the app or fetch data. Pages with data (a shared post, a profile) get their tags from the server, which uses `@web/seo/head`.
- It does not write the per-network text of a preview. One set of tags serves all networks, on purpose.
- It does not run route files. Their SEO is read from literal values only.
- It does not decide the content of a page. The app writes the titles and descriptions.
- It does not generate a sitemap with dates or priorities. Only the addresses are listed.

## Where it sits

| Aspect      | Value                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------- |
| Scope       | `packages/web/*`: a frontend lib, used by `apps/web` (runtime and build) and `packages/web/server` (`head`) |
| Depends on  | `vite` (the `vite` entry only, for the parser and the plugin API), `zod` (the page schema)                  |
| Imported by | `apps/web` (`@web/seo`, `@web/seo/vite`), `packages/web/server` (`@web/seo/head`)                           |

The `head` entry must not import `vite`, and the runtime root must not import `vite/`, because the browser and the server bundle them.

## Layout of the code

- The root of `src/` is the runtime entry: `createSeo`, `utils/` (the site and page meta, the static page HTML, the removal of tags),
  `schemas/`, `types/`, and `test/` (a site fixture only the tests use).
- `head/` is the `@web/seo/head` entry, with its own `index.ts`: `utils/build/` (build, merge, keys, removal of existing tags),
  `utils/render/` (tags as HTML and their injection), `utils/strings/` (escaping), `types/` and `constants/`.
- `vite/` is the `@web/seo/vite` entry: the plugin, the prerender of the pages, and `utils/` (the sitemap and `read-routes/`).
- One function per file, named after it, with its test beside it.

## Vocabulary

- **Site**: what the app says about the whole site (`SeoSite`): the brand, the home title, the description and the default image.
- **Page SEO** (`PageSeo`): what a page says about itself: a title, an optional description and an optional `noIndex`.
- **Meta tag** (`MetaTag`): one tag of the head: a `title`, a `name` or a `property` with content.
- **Head tags** (`HeadTags`): the meta tags and the link tags of a page.
- **Shell**: the `index.html` the build produced, before the tags of the site are written into it.
- **Prerender**: writing a static HTML file for a route at build time, so the page has its tags without JavaScript.
- **Key** (`getMetaKey`): what makes two tags the same: `title`, `name:<name>` or `property:<property>`.
