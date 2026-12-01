#!/usr/bin/env node
/*
 * Builds the portfolio into ./docs (the folder you publish).
 * No dependencies: run `node build.js` (or `npm run build`) with Node 18+.
 *
 *   src/layout.html       shared page shell (head, header/nav, footer)
 *   src/site.json         name, email, LinkedIn, navigation order
 *   src/projects.json     project list; one entry has "featured": true
 *   src/partials/*.html   project card + featured-project templates
 *   src/pages/*.html      page content, each with a <!--page {...} --> header
 *   src/assets/           CSS, images, résumé PDF (copied as-is)
 */
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "src");
const OUT = path.join(__dirname, "docs");

const read = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
const site = JSON.parse(read("site.json"));
const projects = JSON.parse(read("projects.json"));
const layout = read("layout.html");
const partials = {
  card: read("partials/project-card.html"),
  featured: read("partials/featured-project.html"),
};

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Replace {{key}} tokens; unknown tokens are an error so nothing ships half-filled. */
function fill(template, values, where) {
  return template.replace(/\{\{([\w.]+)\}\}/g, (match, key) => {
    if (!(key in values)) throw new Error(`Unknown token ${match} in ${where}`);
    return values[key];
  });
}

const siteTokens = Object.fromEntries(
  Object.entries(site).filter(([, v]) => typeof v === "string").map(([k, v]) => [`site.${k}`, escapeHtml(v)])
);

// Display version of the LinkedIn URL that can wrap cleanly after each "/" on narrow screens.
siteTokens["site.linkedinDisplay"] = siteTokens["site.linkedin"].replace(/\/(?!\/)/g, "/<wbr>");

function projectTokens(p) {
  const hasImage = Boolean(p.image);
  return {
    slug: escapeHtml(p.slug),
    title: escapeHtml(p.title),
    context: escapeHtml(p.context),
    summary: escapeHtml(p.summary),
    page: escapeHtml(p.page),
    linkLabel: escapeHtml(p.linkLabel || `View ${p.title} details`),
    tags: (p.tags || []).map((t) => `<li>${escapeHtml(t)}</li>`).join(""),
    image_class: hasImage ? " card--with-image" : "",
    image_block: hasImage
      ? `  <figure class="card-media">
    <a href="${escapeHtml(p.image)}" data-lightbox><img src="${escapeHtml(p.image)}"${
          p.imageWidth && p.imageHeight ? ` width="${p.imageWidth}" height="${p.imageHeight}"` : ""
        } alt="${escapeHtml(p.imageAlt || "")}"></a>
    <figcaption>${p.imageCaption ? escapeHtml(p.imageCaption) + " " : ""}<span class="hint">Select the screenshot to enlarge it.</span></figcaption>
  </figure>`
      : "",
  };
}

const featuredProject = projects.find((p) => p.featured) || projects[0];
const blockTokens = {
  "projects.featured": featuredProject
    ? fill(partials.featured, projectTokens(featuredProject), "featured-project.html")
    : "",
  "projects.list": projects.map((p) => fill(partials.card, projectTokens(p), "project-card.html")).join("\n"),
};

function navHtml(current) {
  return site.nav
    .map((item) => {
      const cur =
        item.id === current.nav ? (current.isSectionChild ? ' aria-current="true"' : ' aria-current="page"') : "";
      return `          <li><a href="${item.href}"${cur}>${escapeHtml(item.label)}</a></li>`;
    })
    .join("\n");
}

// ---- Build --------------------------------------------------------------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(SRC, "assets"), path.join(OUT, "assets"), { recursive: true });
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");

const pageFiles = fs.readdirSync(path.join(SRC, "pages")).filter((f) => f.endsWith(".html"));
for (const file of pageFiles) {
  const raw = read(`pages/${file}`);
  const m = raw.match(/^<!--page\s*([\s\S]*?)-->\s*\n?/);
  if (!m) throw new Error(`pages/${file} is missing its <!--page {...} --> header`);
  const meta = JSON.parse(m[1]);
  const navItem = site.nav.find((n) => n.id === meta.nav);
  if (!navItem) throw new Error(`pages/${file}: "nav" must be one of ${site.nav.map((n) => n.id).join(", ")}`);
  meta.isSectionChild = navItem.href !== file; // e.g. a project detail page under Projects

  const content = fill(raw.slice(m[0].length), { ...siteTokens, ...blockTokens }, `pages/${file}`);
  const html = fill(
    layout,
    {
      ...siteTokens,
      title: escapeHtml(meta.title),
      description: escapeHtml(meta.description || ""),
      nav: navHtml(meta),
      content: content.replace(/\s+$/, ""),
    },
    "layout.html"
  );
  fs.writeFileSync(path.join(OUT, file), html);
  console.log(`built docs/${file}`);
}
console.log("Done. Publish the docs/ folder.");
