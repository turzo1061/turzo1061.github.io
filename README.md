# Shovan Samanta Turzo: portfolio website

Live at https://turzo1061.github.io/

Plain HTML, CSS and JavaScript, published with GitHub Pages from the `main` branch. There is nothing to install or build. A change committed to `main` goes live after a minute or two.

## Update it

| To change | Edit |
| --- | --- |
| ResearchGate and Scholar numbers | `index.html`, the block marked `METRICS` (number, `data-count` and date) |
| A paper | `publications.html`: copy an `<article class="pub">` block, give it a new `id`, change the text. Then update the totals at the top of the page. |
| A mark in the research map | `index.html`: copy an `<li>` in the right row. `--m` is the month (0 = July 2025, 17 = December 2026). |
| A certificate | Put the full image in `assets/certificates/full` and a copy about 520 px wide in `assets/certificates/thumb`, then copy a `<figure class="cert">` block in `certificates.html`. |
| The CV | Replace `assets/cv/Shovan-Samanta-Turzo-CV.pdf` and keep the same file name. |
| Colors and fonts | The variables at the top of `assets/css/style.css` |

After a change, update the date in `sitemap.xml`.

Keep `google5b198ece496f1357.html`. It proves to Google Search Console who owns the site.
