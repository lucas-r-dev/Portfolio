# Lucas R. Ruiz — Career Portfolio

A static website (plain HTML and CSS, plus one small script for the image viewer; no frameworks). It runs and publishes on its own, separately from the Task Tracker app. The finished site is in the **`docs/`** folder; that is the folder you publish.

```
portfolio-site/
├─ docs/                      ← BUILT SITE: publish this folder (don't edit by hand; the build overwrites it)
├─ src/
│  ├─ layout.html             shared page shell: <head>, header + navigation, footer
│  ├─ site.json               name, email, LinkedIn URL, navigation order
│  ├─ projects.json           project list (cards on Projects; "featured" one on Home)
│  ├─ partials/
│  │  ├─ featured-project.html   Home page featured-project block
│  │  └─ project-card.html       one card on the Projects page
│  ├─ pages/                  page content: index, projects, task-tracker, resume, contact
│  └─ assets/
│     ├─ css/theme.css        ← THEME: colors, fonts, spacing, motion
│     ├─ css/site.css         layout and component styles
│     ├─ js/lightbox.js       image viewer (screenshots and résumé open over the page)
│     ├─ files/               résumé, cover letter, and certificate PDFs
│     └─ img/                 page images of those PDFs, Task Tracker screenshots
├─ build.js                   builds src/ → docs/
└─ package.json
```

## Preview

Double-click `docs/index.html` to open it in your browser. All links work straight from the folder.

## Edit and rebuild

1. Edit files in `src/` only.
2. Install [Node.js](https://nodejs.org) 18 or newer (one time).
3. In this folder, run:
   ```
   node build.js
   ```
   (or `npm run build`). It rebuilds `docs/` and stops with an error if a page has a typo in a `{{token}}`.

## Where to change things

**Theme (colors, typography, spacing, motion)**: `src/assets/css/theme.css`. Every value is a named variable (`--color-bg`, `--color-accent`, `--font-sans`, `--space-6`, `--motion-page`, …). `site.css` only uses these variables, so changing a value there restyles the whole site. The blues are grouped under "Blue accents": `--color-accent` (main blue), `--color-accent-2` (sky blue from Task Tracker), `--color-button`, and the background glows `--glow-blue` / `--glow-sky`.

**Featured project on Home**
- *Which* project is featured: in `src/projects.json`, set `"featured": true` on one entry.
- *Layout* of the featured block: markup in `src/partials/featured-project.html`; styles under `/* Featured project (Home) */` in `src/assets/css/site.css` (`.feature`, `.card--with-image`, `.card-media`).
- *Screenshot* on a project card: in `src/projects.json`, `"image"`, `"imageWidth"`, `"imageHeight"`, `"imageAlt"`, and `"imageCaption"`. Leave `"image"` empty for a text-only card. The screenshot links to the full-size file so it can be read on a phone.
- Task Tracker's screenshots are `src/assets/img/task-tracker-*.webp`. They show the app's real pages and stylesheet with sample tasks; replace them with your own captures any time (keep the names, or update the paths in `projects.json` and `src/pages/task-tracker.html`).

**Add another project**
1. Add an entry to `src/projects.json` (copy the Task Tracker entry; give it a new `slug`, `title`, `context`, `summary`, `tags`, `page`, `linkLabel`, and `"featured": false`).
2. Copy `src/pages/task-tracker.html` to `src/pages/<your-page>.html` (same name as `page` above). Edit the `<!--page {...} -->` header (title and description) and the content. Keep `"nav": "projects"` so Projects stays highlighted and the page keeps its Back to Projects link.
3. Run `node build.js`.

**Contact details / navigation**: `src/site.json`.

**Update the résumé**: replace `src/assets/files/Lucas-Ruiz-Resume.pdf` (keep the name), export the page as a PNG (about 150 dpi) to `src/assets/img/resume-page-1.png`, update the page count, image `width`/`height`, and alt text in `src/pages/resume.html` if they changed, then rebuild.

**Cover letter and certificate**: both live on the Résumé page (`src/pages/resume.html`), each in its own section reached from the "On this page" links. To swap one, replace its PDF in `src/assets/files/` and its image in `src/assets/img/`, keeping the names, then rebuild.

**Image viewer**: any link with `data-lightbox` (screenshots, the résumé page) opens its image over the page. Clicking outside the image, pressing Esc, or Close returns to the page; on phones, Zoom (or tapping the image) enlarges it for reading. The zoom size is `ZOOM_MAX` in `src/assets/js/lightbox.js`; the viewer's look is under `/* Image viewer */` in `site.css`.

## Publish with GitHub Pages (free, public URL, no sign-in needed to view)

No build is needed to publish; `docs/` is already built.

1. Sign in at github.com and create a **public** repository (e.g. `portfolio`). On a free account, Pages works only with public repositories.
2. On the repository page, choose **Add file → Upload files** and drag in the **contents** of this `portfolio-site` folder (so `docs/` sits at the top level of the repository). Commit the upload to the `main` branch.
3. Open **Settings → Pages** (in the "Code and automation" section of the sidebar).
4. Under **Build and deployment → Source**, choose **Deploy from a branch**. Set the branch to **main** and the folder to **/docs**, then click **Save**.
5. After a minute or two, the page shows your live address, which looks like `https://<your-github-username>.github.io/portfolio/`. Submit that link.

To update the live site later: run `node build.js`, then upload the changed files in `docs/` (and `src/`) to the same places in the repository.

## Live check after publishing

Open the live link in a private/incognito window (signed out of everything), and confirm:
- Home, Projects, Task Tracker, Résumé, and Contact all open, and refreshing each one still works.
- The résumé page images show, and **Open my résumé (PDF)** opens the PDF.
- The email link opens a new message and the LinkedIn link opens your profile while signed out.
