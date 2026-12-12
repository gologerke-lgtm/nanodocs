const CR = String.fromCharCode(13);

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function parseFrontmatter(raw) {
  const normalized = raw.replaceAll(CR + '\n', '\n');
  if (!normalized.startsWith('---\n')) {
    return { meta: {}, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---', 3);
  if (endIdx === -1) return { meta: {}, body: normalized };

  const headerBlock = normalized.slice(4, endIdx).trim();
  const meta = {};
  for (const line of headerBlock.split('\n')) {
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    let val = line.slice(colon + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    meta[key] = val;
  }
  const body = normalized.slice(endIdx + 4).startsWith('\n')
    ? normalized.slice(endIdx + 5)
    : normalized.slice(endIdx + 4);
  return { meta, body };
}

function replaceDelim(str, open, close, renderFn) {
  let res = '';
  let i = 0;
  while (i < str.length) {
    const start = str.indexOf(open, i);
    if (start === -1) {
      res += str.slice(i);
      break;
    }
    const end = str.indexOf(close, start + open.length);
    if (end === -1) {
      res += str.slice(i);
      break;
    }
    res += str.slice(i, start) + renderFn(str.slice(start + open.length, end));
    i = end + close.length;
  }
  return res;
}

function renderInline(text) {
  let out = escapeHtml(text);
  out = replaceDelim(out, '`', '`', (c) => `<code>${c}</code>`);
  out = replaceDelim(out, '**', '**', (b) => `<strong>${b}</strong>`);
  out = replaceDelim(out, '*', '*', (em) => `<em>${em}</em>`);
  return out;
}

function markdownToHtml(md) {
  const { meta, body } = parseFrontmatter(md);
  const lines = body.split('\n');
  const html = [];
  let inCode = false;
  let codeLang = '';
  let codeBuf = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.startsWith('```')) {
      closeList();
      if (!inCode) {
        inCode = true;
        codeLang = line.slice(3).trim();
        codeBuf.length = 0;
      } else {
        const cls = codeLang ? ` class="language-${escapeHtml(codeLang)}"` : '';
        html.push(`<pre><code${cls}>${escapeHtml(codeBuf.join('\n'))}</code></pre>`);
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      codeBuf.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    let hashes = 0;
    while (hashes < 4 && trimmed[hashes] === '#') hashes++;
    if (hashes > 0 && trimmed[hashes] === ' ') {
      closeList();
      html.push(`<h${hashes}>${renderInline(trimmed.slice(hashes + 1))}</h${hashes}>`);
      continue;
    }

    if (trimmed.startsWith('> ')) {
      closeList();
      html.push(`<blockquote>${renderInline(trimmed.slice(2))}</blockquote>`);
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) {
        html.push('<ul>');
        inList = true;
      }
      html.push(`<li>${renderInline(trimmed.slice(2))}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${renderInline(trimmed)}</p>`);
  }

  closeList();
  return { meta, html: html.join('\n') };
}

module.exports = { escapeHtml, parseFrontmatter, markdownToHtml };
