# nimble files

**List:**

1. Spectral Inequality For Period Translates - [Article](https://seer09.github.io/nimble-files/articles/spectral-inequality-for-period-translates)


**Description:**

A small, quiet home for articles. Everything is plain text in `txt/`, media sits
beside it in `media/`, and a zero-dependency Node script builds the site into
`_site/`.

The design uses the Bookerly family from `Font/`, optimised into
`site/fonts/*.woff2` for the web, on a warm paper background (`#EDE8D0`) with
black ink.

## Local preview

```bash
npm run dev
```

Then open <http://localhost:4173>. The server rebuilds automatically when you
change an article, a media file, or anything in `site/`.

To build once:

```bash
npm run build
```

The finished site is written to `_site/`. There is nothing to install; the build
uses only Node's standard library.

## Writing an article

Create a Markdown file in `txt/`:

```md
## The title can be the first heading

The first paragraph becomes the excerpt on the index page.

{add photo r1 | An optional caption}
```

- The first heading becomes the article title and is removed from the body.
- If there is no heading, the filename becomes the title.
- The first paragraph becomes the excerpt and the page description.
- `#` headings inside the body become section headings.

Optional frontmatter goes at the very top:

```md
---
title: A custom title
subtitle: A short standfirst, set in italics
description: Used for search engines and previews
date: 2026-11-21
slug: a-custom-url
tags: [mathematics, notes]
order: 1
hideDate: true
draft: true
media: custom-folder
---
```

- `date` is optional. Without it, the last git commit date is used; outside git,
  the file's modification time is used.
- `order` pins an article to the top (lower numbers first). Otherwise articles
  are newest first.
- `draft: true` keeps a file out of the site.
- `hideDate: true` hides the date while keeping it for sorting.
- `media` points at a custom folder in `media/` if the folder name does not
  match the article.

## Media

Each article gets its own folder inside `media/`. Folder matching ignores case,
spaces, hyphens and punctuation, so all of these work for
`txt/_.md`:

```text
media/_/r1.webp
```

The file name is the key you use in the article:

```md
{add photo r1}
{add gif y1}
{add video v1}
{add audio a1}
{add link r1 | Download the file}
{add link https://example.com | Read the original}
{add embed https://www.youtube.com/watch?v=... | An optional caption}
```

Every placeholder accepts an optional caption after `|`:

```md
{add photo r1 | The critical strip}
{add GIF y1 | Contours of the action}
```

Supported placeholders:

| Placeholder | Renders |
| --- | --- |
| `{add photo key}` / `{add image key}` | An image (JPG, PNG, WebP, AVIF, SVG) |
| `{add gif key}` | An animated image, with a quieter frame style |
| `{add video key}` | A video player (MP4, WebM, MOV) |
| `{add audio key}` | An audio player |
| `{add link key}` | A link card to a media file |
| `{add link https://…}` | A link card to an external page |
| `{add embed https://…}` | A 16:9 embed; YouTube and Vimeo links are converted automatically |

Placeholders should sit on their own line. If a key is missing, the build prints
a warning and leaves the placeholder out rather than producing a broken image.
Media can also be referenced with ordinary Markdown images:

```md
![Alt text](media/My%20Article/photo.webp)
```

A bare URL in braces also becomes a link card, which is handy for plain-text
notes:

```md
{https://www.claymath.org/millennium/yang-mills-the-maths}
{https://example.com/paper.pdf | Read the paper}
```

GIFs are often much larger than video. For long animations, an MP4 or WebM with
`{add video …}` will load faster.

## Mathematics

Inline and display LaTeX are rendered with [KaTeX](https://katex.org/), which
is bundled locally in `site/vendor/katex/` so equations also work offline.
Inline math can use `$...$` or `\(...\)`; display math can use `$$...$$` or
`\[...\]`.

```md
Inline math, like $E = mc^2$, sits in the sentence.

$$
\mathcal{L}_{\text{QCD}} = \sum_{f}\bar{\psi}_f\left(i\gamma^\mu D_\mu - m_f\right)\psi_f
\; - \; \frac{1}{4}G^a_{\mu\nu}G^{a\,\mu\nu}
$$
```

Display equations use the text measure and scroll horizontally when they are
too wide, instead of breaking the page. Equations pasted from chat
with doubled backslashes are forgiven, and the common draft form `\f` is read as
`_f` when it appears after a symbol.

KaTeX's own math fonts are used for symbols so the notation stays correct; text
inside `\text{...}` is set in Bookerly where possible.

`txt/Equation Test.md` is a live test file covering inline equations, aligned
systems, matrices, integrals and Greek letters. Delete it when you no longer
need it.

## Search

The front page includes live full-text search. The build writes a small
`search.json` index, and the search field filters titles, excerpts, tags and
article text as you type. Press `/` anywhere on the archive page to focus the
search box; press `Escape` to clear it.

The archive header also has a sort button. It starts at **Newest first**; each
click reverses the list between newest first and oldest first.

## Ordinary Markdown

The builder supports headings, paragraphs, bold, italic, strikethrough, links,
images, blockquotes, ordered and unordered lists, inline code, fenced code
blocks, and horizontal rules. Raw HTML is escaped rather than executed.

A few plain-text conveniences are built in, so a first draft written without
Markdown still looks composed:

- Lines beginning with `-`, `*`, `+`, `•` or `·` become lists, even when the
  items are separated by blank lines.
- A short, standalone title-cased line after the opening paragraph becomes a
  section heading. For example, `Core Concepts` on its own line becomes an
  `<h2>`. Use `## Core Concepts` when you want to be explicit.
- `{https://…}` on its own line becomes a link card.

## Configuration

Edit `site.config.json`:

```json
{
  "title": "nimble files",
  "tagline": "Essays, notes and fragments of truth.",
  "description": "A personal archive of essays, notes and fragments of truth.",
  "author": "",
  "footer": "Exploring truth.",
  "url": ""
}
```

`url` is optional. Set it to the final address (for example
`https://example.github.io/nimble-files`) to emit canonical URLs and richer
metadata. All internal links are relative, so the site also works from a
project subpath.

## Fonts

The web fonts in `site/fonts/` are generated from `Font/` with a useful Latin,
Greek and mathematical subset. If you replace the source fonts, regenerate them
with [fontTools](https://fonttools.readthedocs.io/) and Brotli:

```bash
python scripts/build-fonts.py
```

Otherwise the site can be built without Python.

## License

The site code is released under the MIT License: you may use, copy, modify and
distribute it, including commercially, as long as the copyright notice and
permission notice travel with it.

> Copyright (c) 2026 Seer09

The full text is in [LICENSE](LICENSE).

The essays and notes in `txt/`, along with the images and media in `media/`,
are © 2026 Seer09 and are not covered by the MIT grant.

Third-party work keeps its own terms:

- **KaTeX** in `site/vendor/katex/` is MIT licensed (© 2013–2020 Khan Academy
  and other contributors). Its text is in `site/vendor/katex/LICENSE` and is
  copied into the built site as `assets/vendor/katex/LICENSE`.
- **Bookerly** in `Font/` is Amazon's proprietary typeface. It is kept only so
  `scripts/build-fonts.py` can regenerate `site/fonts/*.woff2`, and is not
  redistributed under this project's license.
