# Panagiotis Theodoropoulos

Academic site served by GitHub Pages. Plain HTML, CSS and a little JavaScript, with no production
dependencies or third-party requests.

## Preview and build

```sh
npm run dev      # http://127.0.0.1:4173
npm run build    # copies the site to dist/client
```

Content lives in `index.html` and styles in `assets/site.css`. `assets/site.js` handles the current
section, the Oral explanation, the Abstract and BibTeX panels and copying. `assets/bridge.js` draws
the hero illustration.

## Updating a paper

Each entry in Selected Publications has its venue, title, authors, a figure, Abstract, PDF, Code
(when public), OpenReview and BibTeX. Abstracts come from arXiv or OpenReview, and BibTeX entries
from the conference record on OpenReview. Figures are 720 px WebP files in `assets/figures/`, taken
from each paper (the ICLR 2024 one from its ICLR poster). Without JavaScript, abstracts and BibTeX
show expanded.

When you add or change a paper, update three places; the tests compare them with the page:
its `ScholarlyArticle` in the JSON-LD, its section in `index.md`, and its line in `llms.txt`.

## Design

The page is built for a reader from a research lab who has a minute: who he is, his first-author
papers and how to reach him are on the first screen. Colors, the focus ring and motion follow the
Carbon dark preset of [dtheo/ui](https://ui.dtheo.dev). Newsreader sets the display type, Public Sans
the text, and a system mono the labels.

The hero illustration draws samples from Gaussian noise along Brownian bridges to a ring around the
portrait. It plays once for about 2.6 seconds, then rests on a fixed, seeded frame. Reduced motion,
a hidden tab or a scrolled page draws the final frame at once. The grain is a 341-byte SVG; no
image asset was added.

References, from Mobbin: [Waabi](https://mobbin.com/sites/sections/9aaa2fb5-80ec-483f-98b3-e3dcf5217ffb)
and [Anthropic](https://mobbin.com/sites/sections/d5bb06da-6fc9-42c0-a989-28c0b7321375) for the
publication rows, [OpenAI](https://mobbin.com/sites/sections/1e4d6891-db02-4b62-8ae8-8addb56aa87e)
for the label and list columns, [Grok](https://mobbin.com/sites/sections/92706881-cc9a-40f8-a3d4-c491bd0c364b)
for a single warm light on black. Grainient's grainy gradients informed the grain, which is
redrawn here in CSS and SVG.

## For agents and search

- `llms.txt` describes the site and says when an agent should use it.
- `index.md` is the home page as Markdown, linked from the page head.
- `about/`, `contact/` and `privacy/` are short pages listed in the sitemap and the footer.
- `404.html` points to the home page, the sitemap and `llms.txt`.
- `.nojekyll` makes GitHub Pages serve the files as they are, so `index.md` is not rendered over
  `index.html`.
- The JSON-LD nests the Person in the ProfilePage and adds the update date and a contact point.

GitHub Pages serves files as they are and cannot set headers, so two things need a different host
or a proxy in front (for example Cloudflare): a Markdown answer to `Accept: text/markdown` on the
home page, with `Vary: Accept`, and a Markdown body for 404s.

## Content preservation

`tests/fixtures/original-content.json` records every text block, link, metadata tag and asset hash
of the original site. The tests check the page against it and list each intended change: the
renamed CV, the removed header shortcuts, research directions that now lead to their paper, and
the new paper, venue and GitHub links.

## Verification

```sh
npm ci
npx playwright install chromium webkit
npm test
```

63 Playwright checks run in desktop Chromium, Pixel 7 Chromium and iPhone 13 WebKit; one is
skipped in WebKit, which cannot grant clipboard access in tests. They cover
content and link preservation, structured data, the crawler files, keyboard and menu behavior, axe
(WCAG 2.2 AA), reflow from 320 to 1920 px and at 200% text, the page without JavaScript, motion or
web fonts, the Oral explanation, the paper panels, figures and BibTeX copy, the illustration under
reduced motion, `llms.txt`, `index.md`, the About, Contact, Privacy and 404 pages. Screenshots and
results are in [review/](review/).
