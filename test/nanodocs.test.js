const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { markdownToHtml } = require('../src/markdown');
const { buildSite } = require('../index');

test('markdownToHtml parses frontmatter, headings, lists, and escapes HTML', () => {
  const md = '---\ntitle: Quickstart\n---\n# Welcome\nHello **world** and <script>alert(1)</script>\n- Item A\n- Item B\n';
  const { meta, html } = markdownToHtml(md);
  assert.equal(meta.title, 'Quickstart');
  assert.match(html, /<h1>Welcome<\/h1>/);
  assert.match(html, /<strong>world<\/strong>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /<ul>\n<li>Item A<\/li>/);
});

test('buildSite compiles a folder of Markdown files into linked HTML pages', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nanodocs-'));
  const src = path.join(tmp, 'docs');
  const out = path.join(tmp, 'dist');
  fs.mkdirSync(src);
  fs.writeFileSync(path.join(src, 'index.md'), '---\ntitle: Home\norder: 1\n---\n# Home Page\nWelcome!');
  fs.writeFileSync(path.join(src, 'api.md'), '---\ntitle: API Reference\norder: 2\n---\n# API\n`GET /health`');

  const res = buildSite({ inputDir: src, outputDir: out, siteTitle: 'TestDocs' });
  assert.equal(res.pagesBuilt, 2);

  const indexHtml = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  assert.match(indexHtml, /TestDocs/);
  assert.match(indexHtml, /href="\.\/api\.html"/);
});
