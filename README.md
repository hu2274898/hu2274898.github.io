# Xiaotian Hu · 胡小天

[Academic homepage](https://hu2274898.github.io/) · [Publications](https://hu2274898.github.io/#publications)

The homepage is a static document. Open `index.html` directly, or run `python3 -m http.server 8000 --bind 127.0.0.1` here and visit [the local preview](http://127.0.0.1:8000/). No package installation is needed. GitHub Pages serves the root of `main`.

## Updating the site

Edit [index.html](index.html) directly. Keep it free of Jekyll front matter so the BibTeX braces are copied verbatim. The old `/about/` and `/about.html` addresses redirect to the homepage.

- **News** — Prepend an `li` to `#news-list` and update its `time` and link. The full list opens by default. The header button’s `data-limit` sets the number left when a visitor collapses it.
- **Publications** — Copy an `article.paper` inside `#library`. Set `data-status` to `published`, `review`, or `planned`. Add `data-featured="true"` to show a paper in Selected. The All counter is automatic. A unique `id`, `data-name` and `data-question` let the rabbit recommend a featured paper. The BibTeX button and adjacent `template` are optional. Use the preprint ID in `data-record` and check the record when updating a citation.
- **Experience and honors** — Edit the entries under `#experience` and `#awards-list`. The first four awards are visible before expansion.
- **Contact details** — Update the hero, footer and JSON-LD together. The bilingual CVs, portrait and WeChat QR code live in [images](images/). Keep existing filenames to preserve inbound links.

The artwork, typography, [styles](assets/campus/site.css), and [interactions](assets/campus/site.js) are self-hosted in [assets/campus](assets/campus/). The original Jekyll theme files are retained for compatibility. Its navigation and author profile no longer render the homepage.

## Credits

- Original project based on [AcadHomepage](https://github.com/RayeRen/acad-homepage.github.io) and its upstream themes [Minimal Mistakes](https://github.com/mmistakes/minimal-mistakes) and [Academic Pages](https://github.com/academicpages/academicpages.github.io).
- [Font Awesome Free 5](https://fontawesome.com/) social marks, embedded as SVG paths from the repository’s brand font, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- DM Sans, Fraunces and Caveat via [Fontsource](https://fontsource.org/). The SIL Open Font License files accompany each local font.
