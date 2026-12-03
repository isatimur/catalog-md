// Circuit: tech accessories. A spec-sheet look: Space Grotesk names, IBM Plex
// Sans text, JetBrains Mono data, white modules on a cool grey page, a black
// cover panel and one acid-lime signal colour.

export default {
  id: 'circuit',
  label: 'Circuit spec sheet',
  mood: 'Tech accessories: spec-sheet modules, mono data, a black cover panel and one lime signal.',
  fonts: ['Space+Grotesk:wght@400;500;700', 'IBM+Plex+Sans:wght@400;500', 'JetBrains+Mono:wght@400;600'],
  css: `
.theme-circuit{--paper:#eceef0;--ink:#0d0f12;--muted:#59616a;--line:#cdd2d8;--accent:#c6f432;--accent-ink:#0d0f12;--tile:#ffffff;
  --display:"Space Grotesk","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--text:"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--label:"JetBrains Mono",ui-monospace,Menlo,monospace}
.theme-circuit .page{font-size:calc(var(--fs,1) * 7.2pt)}
.theme-circuit .pg-head{background:var(--ink);color:#fff;margin:0 -12mm;padding:0 12mm;align-items:center;font-family:var(--label);font-size:.9em;letter-spacing:.06em;text-transform:uppercase}
.theme-circuit .pg-section::before{content:"";display:inline-block;width:2.2mm;height:2.2mm;background:var(--accent);margin-inline-end:2.4mm;vertical-align:.05mm}
.theme-circuit .pg-brand{color:#aab2bb}
.theme-circuit .pg-foot{font-family:var(--label);font-size:.84em;color:var(--muted)}
.theme-circuit .pg-num{background:var(--ink);color:var(--accent);padding:.35em .8em}
.theme-circuit .grid{gap:3mm}
.theme-circuit .card{background:var(--tile);border:.25mm solid var(--line);grid-template-rows:auto minmax(0,1fr) auto}
.theme-circuit .c-img{grid-row:2;background:
  linear-gradient(var(--line) .15mm,transparent .15mm) 0 0/5mm 5mm,linear-gradient(90deg,var(--line) .15mm,transparent .15mm) 0 0/5mm 5mm;background-color:#f7f8f9;margin:0 2.4mm;border:.2mm solid var(--line)}
.theme-circuit .c-text{display:contents}
.theme-circuit .c-sku{grid-row:1;padding:2mm 2.4mm;font-weight:600;color:var(--ink);font-size:.86em;border-bottom:.25mm solid var(--line);margin-bottom:2mm}
.theme-circuit .c-name,.theme-circuit .c-desc,.theme-circuit .swatches,.theme-circuit .sizes,.theme-circuit .prices{grid-row:auto;margin:0 2.4mm}
.theme-circuit .card > .c-text > *:not(.c-sku){grid-column:1}
.theme-circuit .c-name{font-weight:700;font-size:1.3em;margin-top:2mm;letter-spacing:-.01em}
.theme-circuit .c-desc{margin-top:.8mm}
.theme-circuit .swatches{margin-top:1.4mm}
.theme-circuit .sizes{margin-top:1.2mm}
.theme-circuit .sizes span{border-color:var(--ink);font-size:.8em}
.theme-circuit .prices{margin:1.6mm 0 0;padding:1.6mm 2.4mm;border-top:.25mm solid var(--line);background:#f7f8f9;font-family:var(--label)}
.theme-circuit .pr dd{font-weight:600}
.theme-circuit .pr-ws dd{background:var(--accent);padding:0 .3em}
.theme-circuit .badge{font-weight:600;letter-spacing:.04em}
.theme-circuit .badge.b-best{background:var(--ink);color:var(--accent)}
.theme-circuit .sw{border-radius:.4mm}
.theme-circuit .ph{background:transparent}
.theme-circuit .ph-mark{font-weight:700}
.theme-circuit .page.cover{background:var(--ink);color:#fff}
.theme-circuit.or-landscape .page.cover{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);grid-template-areas:"text art" "meta art"}
.theme-circuit .cv-art{background:linear-gradient(rgba(13,15,18,.08) .2mm,transparent .2mm) 0 0/8mm 8mm,linear-gradient(90deg,rgba(13,15,18,.08) .2mm,transparent .2mm) 0 0/8mm 8mm;background-color:#f2f4f6;padding:16mm}
.theme-circuit .cv-fig{background:#fff;border:.25mm solid var(--line);padding:4mm}
.theme-circuit .cv-text{padding:16mm 12mm 6mm}
.theme-circuit .cv-kind{color:var(--accent);font-weight:600;letter-spacing:.1em}
.theme-circuit .cv-brand{font-weight:700;font-size:5em;letter-spacing:-.04em;line-height:.92}
.theme-circuit .cv-collection{font-family:var(--label);font-size:1.15em;color:var(--accent);margin-top:5mm}
.theme-circuit .cv-tagline{color:#c5ccd3}
.theme-circuit .cv-meta{padding:6mm 12mm 12mm}
.theme-circuit .cv-meta .terms dl{border-top:.25mm solid #3a4048;padding-top:3mm}
.theme-circuit .cv-meta .terms dt,.theme-circuit .cv-meta .contact,.theme-circuit .cv-intro{color:#9aa3ad}
.theme-circuit .cv-meta .terms dd{font-family:var(--label);font-size:.95em}
.theme-circuit .terms dt{font-size:.74em}
.theme-circuit .ct-title{font-weight:700;letter-spacing:-.04em}
.theme-circuit .ct-list li{background:var(--tile);border:.25mm solid var(--line);margin-bottom:1.6mm;padding:3mm 3.4mm}
.theme-circuit .ct-n{font-weight:600;color:var(--ink);background:var(--accent);text-align:center;padding:.2em 0}
.theme-circuit .ct-name{font-weight:500}
.theme-circuit .ct-page{font-family:var(--label)}
.theme-circuit .page.opener{background:var(--ink);color:#fff}
.theme-circuit .op-fig{background:#f2f4f6;margin:0}
.theme-circuit .op-n{color:var(--accent);font-size:1.3em}
.theme-circuit .op-title{font-weight:700;letter-spacing:-.04em}
.theme-circuit .op-intro{color:#c5ccd3}
.theme-circuit .op-label{color:#9aa3ad}
.theme-circuit .op-list li{border-bottom-color:#3a4048;font-family:var(--label);font-size:.92em}
.theme-circuit .lb-item{background:var(--tile);border:.25mm solid var(--line);padding:5mm}
.theme-circuit .lb-fig{background:#f7f8f9;border:.2mm solid var(--line)}
.theme-circuit .lb-name{font-weight:700;letter-spacing:-.03em}
.theme-circuit .lb-sku{font-weight:600;color:var(--ink)}
.theme-circuit .lb-text .prices{padding:2mm 0 0;margin:0;background:none;border-top:.25mm solid var(--line)}
.theme-circuit .page.back{background:var(--ink);color:#fff}
.theme-circuit .bk-kind{color:var(--accent)}
.theme-circuit .bk-brand{font-weight:700;letter-spacing:-.04em}
.theme-circuit .back .terms dt,.theme-circuit .back .contact{color:#9aa3ad}
.theme-circuit .pl-table,.theme-circuit .of-table{background:var(--tile)}
.theme-circuit .pl-table thead th,.theme-circuit .of-table thead th{background:var(--ink);color:#fff;border:0;padding-inline:1.6mm}
.theme-circuit .pl-sec th,.theme-circuit .of-sec th{font-weight:700 !important;background:var(--paper)}
.theme-circuit .pl-money,.theme-circuit .of-num{font-family:var(--label)}
.theme-circuit .pl-brand,.theme-circuit .of-brand{font-weight:700;letter-spacing:-.03em}
.theme-circuit .flag{color:var(--ink)}
.theme-circuit .flag.f-best{color:var(--accent)}
.theme-circuit .box{border-radius:0}
.theme-circuit .sum.grand i{border-bottom-color:var(--ink)}
`,
};
