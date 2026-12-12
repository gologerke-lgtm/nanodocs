#!/usr/bin/env node
const { buildSite } = require('../index');

const [, , inputDir = './docs', outputDir = './dist', siteTitle = 'NanoDocs'] = process.argv;
if (inputDir === '--help' || inputDir === '-h') {
  console.log(`
NanoDocs v1.0.0 - Zero-Dependency Markdown Static Site Generator

Usage:
  nanodocs <inputDir> <outputDir> [siteTitle]
`);
  process.exit(0);
}

const res = buildSite({ inputDir, outputDir, siteTitle });
console.log(`[NanoDocs] Built ${res.pagesBuilt} page(s) into ${res.outputDir}`);
