const { performance } = require('perf_hooks');
const { markdownToHtml } = require('./src/markdown');

const sampleMd = '---\ntitle: Bench\n---\n# Heading\nParagraph with **bold**, *italic*, and `inline code`.\n- Item 1\n- Item 2\n';
const N = 50_000;
const t0 = performance.now();
for (let i = 0; i < N; i++) markdownToHtml(sampleMd);
const t1 = performance.now();

console.log(`Markdown -> HTML Compiler: ${Math.round(N / ((t1 - t0) / 1000)).toLocaleString()} pages/sec`);
