# Shovan Samanta Turzo: portfolio website

Plain HTML, CSS and JavaScript. There is nothing to install or build. Open `index.html` to view it.

## Publish on GitHub Pages (free)

1. Sign in to GitHub as **turzo1061** and create a **public** repository named exactly `turzo1061.github.io`.
2. Choose **Add file > Upload files**, drag in everything inside this folder (not the folder itself), and commit.
3. Open **Settings > Pages**. Under "Build and deployment", choose **Deploy from a branch**, then `main` and `/ (root)`.
4. After a few minutes the site is live at https://turzo1061.github.io/

## Get found on Google

1. Open https://search.google.com/search-console and add the URL prefix `https://turzo1061.github.io/`.
2. Choose the **HTML tag** method. Paste the tag into `index.html`, under the comment "Google Search Console", and upload the file again.
3. After verification, submit `sitemap.xml` under **Sitemaps**, and use **URL inspection > Request indexing** for the home page.
4. Add the website address to your LinkedIn, ResearchGate, Google Scholar and GitHub profiles. These links help Google connect the site with your name.

Google usually needs a few days to a few weeks to show a new site.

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
