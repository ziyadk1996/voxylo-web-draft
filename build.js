#!/usr/bin/env node
/* ==========================================================================
   VOXYLO site build (no dependencies, needs Node 16+)

   Run after editing anything in /partials or adding a page:
       node build.js            build every page + sitemap.xml
       node build.js --check    only report problems, change nothing

   What it does for every *.html page:
     1. Writes partials/head.html   between <!-- site:head -->   ... <!-- /site:head -->
        (use <!-- site:head standalone --> on one-off designs to skip components.css)
     2. Writes SEO tags             between <!-- site:seo -->    ... <!-- /site:seo -->
        (canonical, Open Graph, Twitter) from the page's <title>,
        <meta name="description"> and optional <meta property="og:image">
     3. Writes partials/header.html between <!-- site:header --> ... <!-- /site:header -->
     4. Writes partials/footer.html between <!-- site:footer --> ... <!-- /site:footer -->
     5. Checks SEO basics and internal links, then writes sitemap.xml
   The header/footer HTML is written into each page, so search engines see
   it without JavaScript.
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://voxylo.cloud';   // no trailing slash
const SITE_NAME = 'VOXYLO';
const DEFAULT_OG_IMAGE = '/assets/brand/og-default.png';
const ROOT = __dirname;
const IGNORE_DIRS = new Set(['.git', 'node_modules', 'partials', 'assets', '.claude']);
const CHECK_ONLY = process.argv.includes('--check');

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const partial = { head: read('partials/head.html'), header: read('partials/header.html'), footer: read('partials/footer.html') };
const stripComment = (s) => s.replace(/^<!--[\s\S]*?-->\n?/, '').trim();

function findPages(dir = ROOT, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!IGNORE_DIRS.has(entry.name)) findPages(full, out); }
    else if (entry.name.endsWith('.html')) out.push(path.relative(ROOT, full));
  }
  return out.sort();
}

const esc = (s) => String(s).replace(/&(?!amp;|lt;|gt;|quot;|#\d+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

function urlPath(rel) {                       // contact/index.html -> /contact/
  const p = '/' + rel.split(path.sep).join('/');
  return p.replace(/index\.html$/, '');
}
function rootPrefix(rel) {                    // contact/index.html -> ../
  const depth = rel.split(path.sep).length - 1;
  return depth ? '../'.repeat(depth) : './';
}
function fill(tpl, root) {
  return stripComment(tpl).replace(/\{\{root\}\}/g, root).replace(/\{\{year\}\}/g, String(new Date().getFullYear()));
}
function replaceBlock(html, name, content, file, problems) {
  const re = new RegExp(`(<!-- site:${name}(?: [a-z-]+)? -->)[\\s\\S]*?(<!-- /site:${name} -->)`);
  if (!re.test(html)) { problems.push(`${file}: missing <!-- site:${name} --> markers`); return html; }
  return html.replace(re, `$1\n${content}\n$2`);
}
const meta = (html, attr, key) => {
  const m = html.match(new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`, 'i'));
  return m ? m[1] : '';
};

function seoBlock(html, rel, problems) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const desc = meta(html, 'name', 'description');
  const noindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  let img = meta(html, 'property', 'og:image') || DEFAULT_OG_IMAGE;
  if (img.startsWith('/')) img = SITE_URL + img;
  const url = SITE_URL + urlPath(rel);
  const ogTitle = title.split(' | ')[0].trim() || title;

  if (!title) problems.push(`${rel}: missing <title>`);
  else if (unesc(title).length > 65) problems.push(`${rel}: title is ${unesc(title).length} chars (aim for 65 or less)`);
  if (!desc && !noindex) problems.push(`${rel}: missing meta description`);
  else if (unesc(desc).length > 165) problems.push(`${rel}: description is ${unesc(desc).length} chars (aim for 165 or less)`);
  if ((html.match(/<h1[\s>]/gi) || []).length !== 1 && !noindex) problems.push(`${rel}: should have exactly one <h1>`);

  return [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta property="og:title" content="${ogTitle}">`,
    desc && `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image:alt" content="${esc(unesc(ogTitle))}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${ogTitle}">`,
    desc && `<meta name="twitter:description" content="${desc}">`,
    `<meta name="twitter:image" content="${img}">`,
  ].filter(Boolean).join('\n');
}

function checkLinks(html, rel, problems) {
  const dir = path.dirname(path.join(ROOT, rel));
  const body = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  for (const [, attr, raw] of body.matchAll(/\b(href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:|javascript:|#|\{\{)/.test(raw)) continue;
    const clean = decodeURIComponent(raw.split('#')[0].split('?')[0]);
    if (!clean) continue;
    let target = clean.startsWith('/') ? path.join(ROOT, clean) : path.join(dir, clean);
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) problems.push(`${rel}: broken ${attr} -> ${raw}`);
  }
}

const pages = findPages();
const problems = [];
const sitemap = [];
const placeholders = [];   // [confirm: …] facts still to supply
let changed = 0;

for (const rel of pages) {
  const file = path.join(ROOT, rel);
  const original = fs.readFileSync(file, 'utf8');
  if (/http-equiv="refresh"/i.test(original)) continue;          // redirect stubs
  const root = rootPrefix(rel);
  let html = original;
  // Pages with their own one-off design use <!-- site:head standalone --> to skip components.css
  let head = fill(partial.head, root);
  if (/<!-- site:head standalone -->/.test(html)) head = head.split('\n').filter(l => !l.includes('components.css')).join('\n');
  html = replaceBlock(html, 'head', head, rel, problems);
  // global.css must load AFTER the page's own <style>, so global rules win
  if (!html.includes('<!-- site:late -->')) html = html.replace('</head>', '<!-- site:late -->\n<!-- /site:late -->\n</head>');
  html = replaceBlock(html, 'late', `<link rel="stylesheet" href="${root}assets/css/global.css">`, rel, problems);
  html = replaceBlock(html, 'seo', seoBlock(html, rel, problems), rel, problems);
  html = replaceBlock(html, 'header', fill(partial.header, root), rel, problems);
  html = replaceBlock(html, 'footer', fill(partial.footer, root), rel, problems);
  checkLinks(html, rel, problems);
  const ph = (html.match(/class="ph"/g) || []).length;
  if (ph) placeholders.push(`${rel}: ${ph}`);

  const noindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  if (!noindex) sitemap.push({ loc: SITE_URL + urlPath(rel), lastmod: fs.statSync(file).mtime.toISOString().slice(0, 10), depth: urlPath(rel).split('/').length - 2 });

  if (html !== original && !CHECK_ONLY) { fs.writeFileSync(file, html); changed++; }
}

const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemap.sort((a, b) => a.depth - b.depth || a.loc.localeCompare(b.loc)).map(u =>
    `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${Math.max(0.5, 1 - u.depth * 0.2).toFixed(1)}</priority></url>`).join('\n') +
  '\n</urlset>\n';
if (!CHECK_ONLY) fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);

console.log(`${pages.length} pages scanned, ${changed} updated, ${sitemap.length} in sitemap.xml`);
if (placeholders.length) {
  const total = placeholders.reduce((n, p) => n + +p.split(': ').pop(), 0);
  console.log(`\n${total} [confirm] placeholder(s) still to fill in (highlighted yellow on the page):`);
  placeholders.forEach(p => console.log('  - ' + p));
}
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  problems.forEach(p => console.log('  - ' + p));
  process.exitCode = CHECK_ONLY ? 1 : 0;
} else console.log('No problems found.');
