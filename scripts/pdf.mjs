// Markdown to PDF for the spec documents, using a local Chromium:  node scripts/pdf.mjs specs/online-setup.md
// Handles only what those files use: headings, lists, tables, bold, code, links.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright');
const file = process.argv[2], esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const line = s => esc(s).replace(/&lt;(https?:[^>]+)>/g, '<a href="$1">$1</a>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
const html = readFileSync(file, 'utf8').trim().split(/\n\n+/).map(block => block.split(/\n(?=[-|#])/)).map(rows => {
  const out = []; let kind = null;
  const close = () => { if (kind) out.push(kind === 'ul' ? '</ul>' : '</table>'); kind = null; };
  for (const r of rows) {
    const head = r.match(/^(#+) (.*)/);
    if (head) { close(); out.push(`<h${head[1].length}>${line(head[2])}</h${head[1].length}>`); }
    else if (r.startsWith('- ')) { if (kind !== 'ul') { close(); out.push('<ul>'); kind = 'ul'; } out.push(`<li>${line(r.slice(2))}</li>`); }
    else if (/^\|[-| ]+\|$/.test(r)) continue;
    else if (r.startsWith('|')) { const t = kind === 'table' ? 'td' : 'th'; if (t === 'th') { close(); out.push('<table>'); kind = 'table'; } out.push(`<tr>${r.slice(1, -1).split('|').map(c => `<${t}>${line(c.trim())}</${t}>`).join('')}</tr>`); }
    else { close(); out.push(`<p>${line(r)}</p>`); }
  }
  close(); return out.join('');
}).join('\n');
const css = 'body{font:10.5pt/1.45 Georgia,serif;color:#241a10}h1{font-size:21pt;margin:0 0 6pt;border-bottom:3px double #8c7248;padding-bottom:6pt}h2{font-size:14pt;margin:16pt 0 4pt;color:#7c1c1c}h3{font-size:11.5pt;margin:10pt 0 2pt}h2,h3{break-after:avoid}ul{margin:3pt 0;padding-left:16pt}li{margin:2pt 0}table{border-collapse:collapse;width:100%;margin:6pt 0}tr,li{break-inside:avoid}th,td{border:1px solid #b9a67f;padding:4pt 7pt;text-align:left;vertical-align:top}th{background:#ecdfc0}code{font:9pt monospace;background:#f5ecd6;padding:0 2pt}a{color:#1f4a7a;overflow-wrap:anywhere}';
const b = await chromium.launch(), p = await b.newPage();
await p.setContent(`<meta charset="utf-8"><style>${css}</style>${html}`);
await p.pdf({ path: file.replace(/\.md$/, '.pdf'), format: 'A4', margin: { top: '16mm', bottom: '16mm', left: '17mm', right: '17mm' } });
await b.close();
