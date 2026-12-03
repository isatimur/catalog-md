// Structure shared by every theme. Themes set the variables below and add
// their own type, colour and layout on top, scoped to .theme-<id>.
//   --paper --ink --muted --line --accent --accent-ink --tile
//   --display --text --label     font stacks
// The frame numbers (11/9 mm padding, 10 mm head, 6 mm foot, 4 mm gaps) match
// FRAME in render.mjs, which plans the pages.

// Row and block heights in mm. render.mjs plans pages with the same numbers.
export const ROW = { plHead: 7, plRow: 6.2, plSection: 8, plIntro: 34, ofHead: 8, ofRow: 10.4, ofSection: 8, ofBuyer: 38, ofTotals: 46 };

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#cfd0cc;padding:36px 16px;font-family:system-ui,sans-serif}
.doc{display:flex;flex-direction:column;align-items:center;gap:32px}
.page{position:relative;flex:none;width:var(--pw);height:var(--ph);overflow:hidden;display:grid;grid-template-rows:10mm minmax(0,1fr) 6mm;gap:4mm;
  padding:11mm 12mm 9mm;background:var(--paper);color:var(--ink);font-family:var(--text);font-size:calc(var(--fs,1) * 7.6pt);line-height:1.38;
  overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 40px rgba(0,0,0,.18)}
.page.bleed{display:grid;padding:0;gap:0;grid-template-rows:minmax(0,1fr)}
.pg-head{display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;min-width:0}
.pg-head p{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pg-section{flex:0 1 auto}
.pg-brand{flex:0 1 auto;text-align:end}
.pg-body{min-height:0;overflow:hidden;position:relative}
.pg-foot{display:flex;justify-content:space-between;align-items:center;gap:8mm;white-space:nowrap}
.pg-foot span{overflow:hidden;text-overflow:ellipsis}
.pg-num{flex:none;font-variant-numeric:tabular-nums}

/* pictures and placeholders */
.pic,.cv-img,.op-img{display:block;width:100%;height:100%;object-fit:contain}
.ph{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6em;background:var(--tile);color:var(--muted);text-align:center;padding:8%;overflow:hidden}
.ph-mark{font-family:var(--display);font-size:3.6em;line-height:1;color:var(--ink);opacity:.82}
.ph-name{font-family:var(--label);font-size:.78em;letter-spacing:.12em;text-transform:uppercase;max-width:100%;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.badges{position:absolute;top:2mm;inset-inline-start:2mm;display:flex;flex-wrap:wrap;gap:1mm}
.badge{font-family:var(--label);font-size:.72em;line-height:1;letter-spacing:.1em;text-transform:uppercase;padding:.55em .7em .5em;background:var(--accent);color:var(--accent-ink)}
.badge.b-best{background:var(--ink);color:var(--paper)}

/* swatches, sizes, prices */
.swatches{display:flex;align-items:center;gap:1.1mm;min-width:0}
.sw{flex:none;display:inline-block;width:3mm;height:3mm;border-radius:50%;background:var(--sw);box-shadow:inset 0 0 0 .2mm rgba(0,0,0,.22)}
.sw-none{background:repeating-linear-gradient(45deg,var(--line) 0 .5mm,transparent .5mm 1mm)}
.sw-names{margin-inline-start:.8mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted);min-width:0}
.sizes{display:flex;flex-wrap:nowrap;gap:.9mm;overflow:hidden}
.sizes span{flex:none;font-family:var(--label);font-size:.84em;line-height:1;padding:.4em .45em .35em;border:.2mm solid var(--line);min-width:1.9em;text-align:center}
.prices{display:flex;flex-wrap:wrap;gap:.6mm 3.2mm;align-items:baseline}
.pr{display:flex;gap:1.2mm;align-items:baseline}
.pr dt{font-family:var(--label);font-size:.74em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.pr dd{font-variant-numeric:tabular-nums;font-weight:600}

/* line sheet grid */
.grid{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));grid-template-rows:repeat(var(--rows),minmax(0,1fr));gap:5mm;height:100%}
.card{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0;min-width:0;overflow:hidden}
.c-img{position:relative;min-height:0;overflow:hidden;background:var(--tile)}
.c-img .ph{height:100%}
.c-text{display:flex;flex-direction:column;gap:1mm;padding-top:2.2mm;min-width:0;height:13.2em;overflow:hidden}
.c-text .prices{margin-top:auto}
.g-note{grid-column:1 / -1;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:0 10mm;align-items:end;padding:2mm 0 3mm;min-height:0;overflow:hidden}
.g-head{min-width:0}
.g-n{font-family:var(--label);font-size:1em;letter-spacing:.16em;color:var(--muted);margin-bottom:2mm}
.g-title{font-family:var(--display);font-weight:400;font-size:7.4em;line-height:1.02;padding-bottom:.06em}
.g-side{display:grid;gap:2.4mm;align-self:end;padding-bottom:1mm}
.g-intro{font-size:1.25em;line-height:1.4}
.g-count{font-family:var(--label);font-size:.8em;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.c-sku{font-family:var(--label);font-size:.78em;letter-spacing:.08em;color:var(--muted)}
.c-name{font-family:var(--display);font-size:1.32em;line-height:1.12;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.c-desc{color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}

/* covers, openers, back page */
.page.cover{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;grid-template-areas:"art text" "art meta"}
.or-portrait .page.cover{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto;grid-template-areas:"art" "text" "meta"}
.or-portrait .cv-art.n3{grid-template-columns:1.4fr 1fr;grid-template-rows:1fr 1fr}
.or-portrait .cv-art.n3 .cv-fig:first-child{grid-column:1;grid-row:1 / span 2}
.or-portrait .cv-text{padding-top:10mm}
.cv-art{grid-area:art;position:relative;min-height:0;display:grid;gap:4mm;padding:14mm;background:var(--tile)}
.cv-art.n2{grid-template-rows:1fr 1fr}
.cv-art.n3{grid-template-columns:1fr 1fr;grid-template-rows:1.3fr 1fr}
.cv-art.n3 .cv-fig:first-child{grid-column:1 / -1}
.cv-fig{min-height:0;min-width:0}
.cv-art-empty{place-items:center}
.cv-mono{font-family:var(--display);font-size:60mm;line-height:1;color:var(--ink);opacity:.12}
.cv-text{grid-area:text;align-self:end;padding:16mm 14mm 8mm;min-width:0;overflow:hidden}
.cv-kind{font-family:var(--label);letter-spacing:.16em;text-transform:uppercase;font-size:.9em;color:var(--muted);margin-bottom:5mm}
.cv-brand{font-family:var(--display);font-size:4.6em;line-height:1;font-weight:400}
.cv-collection{font-family:var(--display);font-size:1.7em;margin-top:3mm}
.cv-tagline{margin-top:4mm;font-size:1.15em;color:var(--muted);max-width:110mm}
.cv-meta{grid-area:meta;padding:6mm 14mm 14mm;display:grid;gap:6mm;align-content:end;min-width:0;overflow:hidden}
.cv-intro{font-size:1.15em;max-width:105mm;color:var(--muted)}
.terms dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3mm 6mm}
.terms dt{font-family:var(--label);font-size:.76em;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-bottom:.6mm}
.terms dd{font-size:1.02em}
.terms-note{margin-top:3mm;color:var(--muted);font-size:.92em}
.contact{font-style:normal;display:flex;flex-wrap:wrap;gap:1mm 5mm;color:var(--muted)}
.page.opener{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"fig text"}
.or-portrait .page.opener{grid-template-columns:1fr;grid-template-rows:minmax(0,1.45fr) minmax(0,1fr);grid-template-areas:"fig" "text"}
.op-fig{grid-area:fig;min-height:0;background:var(--tile);padding:12mm}
.op-fig .ph{height:100%}
.op-text{grid-area:text;padding:14mm;display:flex;flex-direction:column;gap:3mm;min-height:0;overflow:hidden}
.op-n{font-family:var(--label);letter-spacing:.14em;color:var(--muted)}
.op-title{font-family:var(--display);font-size:4em;line-height:1;font-weight:400}
.op-intro{font-size:1.2em;max-width:120mm}
.op-label{margin-top:auto;font-family:var(--label);font-size:.78em;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.op-list{list-style:none;columns:2;column-gap:6mm}
.op-list li{break-inside:avoid;padding:.6mm 0;border-bottom:.2mm solid var(--line);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.page.back{place-items:center}
.bk-inner{width:min(150mm,80%);display:grid;gap:6mm;text-align:center;justify-items:center}
.bk-kind{font-family:var(--label);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.bk-brand{font-family:var(--display);font-size:4em;line-height:1;font-weight:400}
.bk-collection{font-size:1.3em}
.bk-inner .terms dl{text-align:start}
.bk-inner .contact{justify-content:center}

/* contents */
.ct{height:calc(100% - 1mm);display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);grid-template-rows:auto 1fr;gap:6mm 14mm;grid-template-areas:"title title" "list side"}
.fmt-lookbook .ct{grid-template-columns:1fr;grid-template-rows:auto auto minmax(0,1fr);grid-template-areas:"title" "list" "side"}
.fmt-lookbook .ct-side{align-self:end;max-width:120mm}
.fmt-lookbook .ct-intro{font-family:var(--display);font-size:1.9em;line-height:1.25}
.or-portrait .page.opener{grid-template-rows:minmax(0,1.7fr) minmax(0,1fr)}
.ct-title{grid-area:title;font-family:var(--display);font-size:4em;line-height:1;font-weight:400}
.ct-list{grid-area:list;list-style:none;align-self:start}
.ct-list li{display:grid;grid-template-columns:12mm minmax(0,1fr) auto 14mm;align-items:baseline;gap:4mm;padding:3.2mm 0;border-bottom:.25mm solid var(--line)}
.ct-n{font-family:var(--label);color:var(--muted)}
.ct-name{font-family:var(--display);font-size:1.9em;line-height:1.1}
.ct-count{color:var(--muted);font-size:.92em}
.ct-page{text-align:end;font-variant-numeric:tabular-nums;font-size:1.3em}
.ct-side{grid-area:side;display:grid;gap:5mm;align-content:start}
.ct-intro{font-size:1.2em;line-height:1.45}
.ct-prices{color:var(--muted)}

/* lookbook item pages */
.lb{height:100%;display:grid;grid-template-rows:repeat(2,minmax(0,1fr));gap:7mm}
.or-landscape .lb{grid-template-rows:1fr;grid-template-columns:repeat(2,minmax(0,1fr))}
.lb-item{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:7mm;min-height:0}
.or-landscape .lb-item{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}
.lb-fig{position:relative;background:var(--tile);min-height:0;padding:6mm}
.lb-fig .ph{height:100%}
.lb-text{display:flex;flex-direction:column;gap:2.2mm;justify-content:center;min-width:0;min-height:0;overflow:hidden}
.lb-sku{font-family:var(--label);font-size:.82em;letter-spacing:.1em;color:var(--muted)}
.lb-name{font-family:var(--display);font-size:2.3em;line-height:1.05;font-weight:400}
.lb-desc{font-size:1.12em;line-height:1.45}
.lb-text .prices{font-size:1.2em}
.lb-tags{display:flex;flex-wrap:wrap;gap:1.2mm;color:var(--muted)}
.lb-tags span::before{content:"#"}

/* price list */
.pl-intro{height:${ROW.plIntro - 2}mm;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:8mm;align-items:start;overflow:hidden}
.pl-intro .terms dl{grid-template-columns:repeat(3,minmax(0,1fr))}
.pl-kind{font-family:var(--label);letter-spacing:.14em;text-transform:uppercase;font-size:.8em;color:var(--muted)}
.pl-brand{font-family:var(--display);font-size:2.6em;line-height:1.05;font-weight:400}
.pl-collection{color:var(--muted)}
.pl-table,.of-table{width:100%;border-collapse:collapse;table-layout:fixed}
.pl-table th,.pl-table td{height:6.2mm;padding:0 1.6mm;text-align:start;vertical-align:middle;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:.2mm solid var(--line)}
.pl-table thead th{height:7mm;font-family:var(--label);font-weight:400;font-size:.78em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);border-bottom:.35mm solid var(--ink)}
.pl-table .pl-sec th{height:8mm;vertical-align:bottom;padding-bottom:1mm;font-family:var(--display);font-weight:400;font-size:1.35em;border-bottom:.3mm solid var(--ink)}
.pl-num{text-align:end !important;font-variant-numeric:tabular-nums}
.pl-sku{font-family:var(--label);color:var(--muted);font-size:.9em}
.pl-col .sw{width:2.4mm;height:2.4mm;margin-inline-end:.6mm;vertical-align:-.3mm}
.pl-col span:not(.sw){color:var(--muted);margin-inline-start:.6mm}
.flag{font-family:var(--label);font-size:.7em;letter-spacing:.08em;text-transform:uppercase;margin-inline-start:1.6mm;padding:.2em .45em;background:var(--accent);color:var(--accent-ink)}
.flag.f-best{background:var(--ink);color:var(--paper)}
.w-sku{width:10%}.w-name{width:30%}.w-col{width:22%}.w-size{width:12%}.w-moq{width:6%}.w-money{width:10%}
.or-landscape .w-name{width:25%}

/* order form */
.of-top{height:${ROW.ofBuyer - 2}mm;display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,2fr);gap:8mm;align-items:start;overflow:hidden}
.of-kind{font-family:var(--label);letter-spacing:.14em;text-transform:uppercase;font-size:.8em;color:var(--muted)}
.of-brand{font-family:var(--display);font-size:2.3em;line-height:1.05;font-weight:400}
.of-collection{color:var(--muted)}
.of-buyer{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2.4mm 5mm}
.field{display:flex;flex-direction:column;gap:.6mm;min-width:0}
.field.wide{grid-column:span 2}
.field span{font-family:var(--label);font-size:.74em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.field i{display:block;height:5.4mm;border-bottom:.25mm solid var(--ink)}
.of-table th,.of-table td{height:10.4mm;padding:0 1.4mm;text-align:start;vertical-align:middle;border-bottom:.2mm solid var(--line);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.of-table thead th{height:8mm;font-family:var(--label);font-weight:400;font-size:.72em;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);border-bottom:.35mm solid var(--ink)}
.of-table .of-sec th{height:8mm;vertical-align:bottom;padding-bottom:1mm;font-family:var(--display);font-weight:400;font-size:1.25em;border-bottom:.3mm solid var(--ink)}
.of-sku{font-family:var(--label);font-size:.88em;color:var(--muted)}
.of-name span{display:block;overflow:hidden;text-overflow:ellipsis}
.of-name small{display:block;color:var(--muted);font-size:.8em}
.of-more .of-name span{opacity:.45}
.of-col .sw{width:2.6mm;height:2.6mm;margin-inline-end:1mm;vertical-align:-.3mm}
.of-num{text-align:end !important;font-variant-numeric:tabular-nums}
.of-blank{border-inline-start:.2mm solid var(--line)}
.boxes{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:1mm;max-width:calc(var(--n) * 8.5mm)}
.box{position:relative;display:block;height:7.4mm;border:.25mm solid var(--ink);background:var(--paper)}
.box small{position:absolute;top:.4mm;inset-inline-start:.7mm;font-family:var(--label);font-size:.66em;line-height:1;color:var(--muted)}
.of-table .w-sku{width:12%}.of-table .w-name{width:21%}.of-table .w-col{width:15%}.of-table .w-boxes{width:28%}.of-table .w-money{width:9.5%}.of-table .w-qty{width:5%}
.of-totals{height:${ROW.ofTotals - 2}mm;margin-top:2mm;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:10mm;align-items:start;overflow:hidden}
.of-sign{display:grid;gap:4mm}
.of-sign .terms dl{grid-template-columns:repeat(2,minmax(0,1fr))}
.of-sig{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5mm}
.of-sums{display:grid;gap:1.6mm}
.sum{display:grid;grid-template-columns:minmax(0,1fr) 34mm;align-items:end;gap:3mm}
.sum span{font-family:var(--label);font-size:.8em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);text-align:end}
.sum i{display:block;height:6.6mm;border-bottom:.25mm solid var(--ink)}
.sum.grand span{color:var(--ink);font-weight:700}
.sum.grand i{border-bottom-width:.6mm}
.of-cur{text-align:end;color:var(--muted);font-size:.85em}
.muted{color:var(--muted)}

/* preview */
.preview{display:flex;flex-direction:column;gap:36px;align-items:center}
.pv{display:flex;flex-direction:column;gap:10px;align-items:center}
.pv figcaption{font:500 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1e2024}
.pv figcaption span{color:#555a60;font-weight:400}
.pv-pages{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:24px}
.pv-pages .page{zoom:.42}

@media print{
  body{background:none;padding:0}
  .doc{display:block}
  .page{box-shadow:none;break-after:page;page-break-after:always}
  .page:last-child{break-after:auto;page-break-after:auto}
}`;

// Check every page for clipped text. When a page overflows, shrink its type in
// small steps (to 80% at most). Sets data-fit and data-min-scale on <html>.
export const FIT_SCRIPT = `(function(){var BOX='.pg-body,.card,.c-text,.g-note,.lb-text,.cv-text,.cv-meta,.op-text,.bk-inner,.of-top,.pl-intro,.of-totals';
function over(p){var bad=false;p.querySelectorAll(BOX).forEach(function(b){if(b.scrollHeight>b.clientHeight+1)bad=true;});return bad;}
function fit(){var bad=0,min=1;document.querySelectorAll('.page').forEach(function(p){var s=1;p.style.setProperty('--fs','1');while(over(p)&&s>0.81){s=Math.round((s-0.04)*100)/100;p.style.setProperty('--fs',String(s));}
p.setAttribute('data-scale',String(s));if(s<min)min=s;if(over(p))bad++;});var h=document.documentElement;h.setAttribute('data-min-scale',String(min));h.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;
