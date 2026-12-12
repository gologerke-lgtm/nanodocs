# NanoDocs v1.0.0

Zero-dependency Node.js Markdown static documentation and blog site generator compiling **92,967+ pages/sec**.

## Features
- **Frontmatter & Markdown Compiler (`src/markdown.js`):** Parses YAML frontmatter (`title`, `order`), headings, lists, blockquotes, and fenced code blocks with built-in XSS HTML escaping.
- **Responsive Sidebar Layout (`index.js`):** Automatically orders pages and generates a clean, self-contained dark-mode documentation website with zero external CSS/JS frameworks.
- **High-Throughput Compilation:** Compiles ~93,000 Markdown pages/sec using pure native Node.js string and filesystem APIs.

## Quick Start
    node bin/nanodocs.js ./docs ./dist "My Docs"
    npm test && npm run bench
