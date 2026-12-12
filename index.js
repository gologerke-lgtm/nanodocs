const fs = require('fs');
const path = require('path');
const { markdownToHtml, escapeHtml } = require('./src/markdown');

function renderPage({ title, siteTitle, navItems, contentHtml }) {
  const navHtml = navItems
    .map((item) => `<li><a href="${item.href}"${item.active ? ' class="active"' : ''}>${escapeHtml(item.title)}</a></li>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — ${escapeHtml(siteTitle)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 0; display: flex; min-height: 100vh; background: #0f172a; color: #e2e8f0; }
    aside { width: 250px; background: #1e293b; padding: 24px; border-right: 1px solid #334155; }
    aside h2 { font-size: 1.1rem; margin-top: 0; color: #38bdf8; }
    aside ul { list-style: none; padding: 0; margin: 0; }
    aside li { margin-bottom: 10px; }
    aside a { color: #cbd5e1; text-decoration: none; font-size: 0.95rem; }
    aside a.active, aside a:hover { color: #38bdf8; font-weight: 600; }
    main { flex: 1; max-width: 820px; padding: 40px; line-height: 1.65; }
    pre { background: #020617; padding: 16px; border-radius: 8px; overflow-x: auto; border: 1px solid #1e293b; }
    code { font-family: ui-monospace, monospace; background: #1e293b; padding: 2px 6px; border-radius: 4px; font-size: 0.9em; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 3px solid #38bdf8; margin: 16px 0; padding-left: 16px; color: #94a3b8; }
    a { color: #38bdf8; }
  </style>
</head>
<body>
  <aside>
    <h2>${escapeHtml(siteTitle)}</h2>
    <ul>${navHtml}</ul>
  </aside>
  <main>${contentHtml}</main>
</body>
</html>`;
}

function buildSite({ inputDir, outputDir, siteTitle = 'Documentation' }) {
  const srcRoot = path.resolve(inputDir);
  const outRoot = path.resolve(outputDir);
  fs.mkdirSync(outRoot, { recursive: true });

  const mdFiles = fs
    .readdirSync(srcRoot)
    .filter((f) => f.endsWith('.md'))
    .sort((a, b) => (a === 'index.md' ? -1 : b === 'index.md' ? 1 : a.localeCompare(b)));

  const pages = mdFiles.map((file) => {
    const raw = fs.readFileSync(path.join(srcRoot, file), 'utf8');
    const { meta, html } = markdownToHtml(raw);
    const slug = file.replace(/\.md$/, '.html');
    const title = meta.title || file.replace(/\.md$/, '').replace(/[-_]/g, ' ');
    return { file, slug, title, order: Number(meta.order || 99), html };
  });

  pages.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file));

  for (const page of pages) {
    const navItems = pages.map((p) => ({
      title: p.title,
      href: `./${p.slug}`,
      active: p.slug === page.slug
    }));
    const fullHtml = renderPage({ title: page.title, siteTitle, navItems, contentHtml: page.html });
    fs.writeFileSync(path.join(outRoot, page.slug), fullHtml);
  }

  return { pagesBuilt: pages.length, outputDir: outRoot };
}

module.exports = { buildSite, renderPage };
