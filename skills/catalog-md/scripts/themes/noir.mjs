// Noir: luxury on black. Cormorant Garamond in light italics and spaced
// capitals, Tenor Sans for small text, warm black paper, gold hairlines,
// arched frames and a centred, symmetric page.

export default {
  id: 'noir',
  label: 'Noir luxury',
  mood: 'Luxury dark: warm black paper, gold hairlines, arched frames, spaced capitals, centred calm.',
  fonts: ['Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400', 'Tenor+Sans'],
  css: `
.theme-noir{--paper:#12100e;--ink:#efe7d8;--muted:#a69c8b;--line:#3b342c;--accent:#c9a45c;--accent-ink:#12100e;--tile:#1c1915;
  --display:"Cormorant Garamond","Cormorant","Didot",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--text:"Tenor Sans","Gill Sans","Optima",sans-serif;--label:"Tenor Sans","Gill Sans","Optima",sans-serif}
.theme-noir .page{font-size:calc(var(--fs,1) * 7.3pt);box-shadow:inset 0 0 0 4mm var(--paper),inset 0 0 0 4.25mm rgba(201,164,92,.55),0 18px 40px rgba(0,0,0,.3)}
.theme-noir .pg-head{justify-content:center;flex-direction:column;align-items:center;gap:1mm;text-align:center}
.theme-noir .pg-section{font-family:var(--display);font-style:italic;font-size:1.9em;line-height:1;color:var(--accent)}
.theme-noir .pg-brand{font-size:.78em;letter-spacing:.34em;text-transform:uppercase;color:var(--muted)}
.theme-noir .pg-foot{justify-content:center;gap:6mm;font-size:.78em;letter-spacing:.24em;text-transform:uppercase;color:var(--muted)}
.theme-noir .pg-num{color:var(--accent)}
.theme-noir .card{text-align:center}
.theme-noir .c-img{border-radius:50% 50% 0 0 / 34% 34% 0 0;background:var(--tile);box-shadow:inset 0 0 0 .25mm rgba(201,164,92,.45)}
.theme-noir .c-img .pic{padding:8% 10% 4%}
.theme-noir .c-text{align-items:center;gap:.9mm}
.theme-noir .c-sku{letter-spacing:.3em;font-size:.72em;color:var(--accent)}
.theme-noir .c-name{font-weight:400;font-size:1.62em;line-height:1.05}
.theme-noir .c-desc{font-size:.94em}
.theme-noir .swatches,.theme-noir .sizes,.theme-noir .prices{justify-content:center}
.theme-noir .sw{box-shadow:0 0 0 .2mm rgba(239,231,216,.4)}
.theme-noir .sizes span{border-color:var(--line)}
.theme-noir .pr dd{font-family:var(--display);font-size:1.3em;font-weight:500}
.theme-noir .pr dt{font-size:.66em;letter-spacing:.22em}
.theme-noir .badges{inset-inline-start:50%;transform:translateX(-50%);top:auto;bottom:2mm;flex-wrap:nowrap}
.theme-noir .badge{background:var(--paper);color:var(--accent);border:.2mm solid var(--accent);letter-spacing:.24em;font-size:.6em;white-space:nowrap}
.theme-noir .badge.b-best{background:var(--accent);color:var(--paper)}
.theme-noir .ph{background:transparent;color:var(--muted)}
.theme-noir .ph-mark{font-style:italic;font-weight:300;color:var(--accent);font-size:4.4em}
.theme-noir .page.cover{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto auto;grid-template-areas:"art" "text" "meta";text-align:center;padding:14mm 18mm 12mm}
.theme-noir.or-landscape .page.cover{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;grid-template-areas:"art text" "art meta";padding:14mm}
.theme-noir .cv-art{background:transparent;padding:0 6mm}
.theme-noir .cv-fig{background:var(--tile);border-radius:50% 50% 0 0 / 30% 30% 0 0;box-shadow:inset 0 0 0 .25mm rgba(201,164,92,.5);padding:14% 0 4%}
.theme-noir .g-note{text-align:center;grid-template-columns:1fr;justify-items:center;gap:3mm}
.theme-noir .g-n{color:var(--accent)}
.theme-noir .g-title{font-weight:300;letter-spacing:.06em}
.theme-noir .g-side{max-width:110mm}
.theme-noir .cv-art.n3{grid-template-columns:1fr 1.3fr 1fr;grid-template-rows:1fr;align-items:end}
.theme-noir .cv-art.n3 .cv-fig:first-child{grid-column:2;grid-row:1}
.theme-noir .cv-art.n3 .cv-fig{height:78%}
.theme-noir .cv-art.n3 .cv-fig:first-child{height:100%}
.theme-noir .cv-text{padding:8mm 0 4mm;align-self:center}
.theme-noir .cv-kind{color:var(--accent);letter-spacing:.42em;font-size:.8em}
.theme-noir .cv-brand{font-weight:300;font-size:5em;letter-spacing:.14em;text-transform:uppercase;line-height:1}
.theme-noir .cv-collection{font-style:italic;font-size:2em;color:var(--accent)}
.theme-noir .cv-tagline{margin-inline:auto}
.theme-noir .cv-meta{padding:4mm 0 0;justify-items:center}
.theme-noir .terms dl{border-top:.2mm solid var(--accent);border-bottom:.2mm solid var(--accent);padding:3mm 0;text-align:center}
.theme-noir .terms dt{letter-spacing:.24em;font-size:.66em}
.theme-noir .terms dd{font-family:var(--display);font-size:1.25em}
.theme-noir .contact{justify-content:center;letter-spacing:.06em}
.theme-noir .ct{text-align:center}
.theme-noir .ct-title{font-style:italic;font-weight:300;color:var(--accent)}
.theme-noir .ct-list li{border-bottom:.2mm solid var(--line);text-align:start}
.theme-noir .ct-name{font-weight:400;letter-spacing:.04em}
.theme-noir .ct-n,.theme-noir .ct-page{color:var(--accent);font-family:var(--display);font-size:1.5em}
.theme-noir .ct-side{text-align:start}
.theme-noir .page.opener{padding:14mm}
.theme-noir .op-fig{border-radius:50% 50% 0 0 / 30% 30% 0 0;box-shadow:inset 0 0 0 .25mm rgba(201,164,92,.5);padding:14mm 10mm 8mm}
.theme-noir .op-text{text-align:center;align-items:center;justify-content:center}
.theme-noir .op-n{color:var(--accent);letter-spacing:.4em}
.theme-noir .op-title{font-weight:300;letter-spacing:.12em;text-transform:uppercase;font-size:3.8em}
.theme-noir .op-intro{font-family:var(--display);font-style:italic;font-size:1.6em;line-height:1.3;color:var(--ink)}
.theme-noir .op-label{margin-top:4mm;color:var(--accent)}
.theme-noir .op-list li{border-bottom-color:var(--line)}
.theme-noir .lb-fig{border-radius:50% 50% 0 0 / 30% 30% 0 0;box-shadow:inset 0 0 0 .25mm rgba(201,164,92,.5);padding:8mm 6mm 4mm}
.theme-noir .lb-text{align-items:center;text-align:center}
.theme-noir .lb-name{font-weight:300;font-size:2.7em}
.theme-noir .lb-sku{color:var(--accent);letter-spacing:.3em}
.theme-noir .lb-tags{justify-content:center}
.theme-noir .bk-brand{font-weight:300;letter-spacing:.14em;text-transform:uppercase}
.theme-noir .bk-kind{color:var(--accent);letter-spacing:.4em}
.theme-noir .bk-collection{font-family:var(--display);font-style:italic;color:var(--accent);font-size:1.8em}
.theme-noir .pl-table thead th,.theme-noir .of-table thead th{border-bottom:.2mm solid var(--accent)}
.theme-noir .pl-sec th,.theme-noir .of-sec th{color:var(--accent);font-style:italic;border-bottom:.2mm solid var(--line) !important}
.theme-noir .pl-brand,.theme-noir .of-brand{font-weight:300;letter-spacing:.1em;text-transform:uppercase}
.theme-noir .pl-money,.theme-noir .of-num{font-family:var(--display);font-size:1.15em}
.theme-noir .field i,.theme-noir .sum i{border-bottom-color:var(--accent)}
.theme-noir .box{background:transparent;border-color:rgba(201,164,92,.7)}
.theme-noir .flag{background:transparent;color:var(--accent);border:.2mm solid var(--accent)}
.theme-noir .flag.f-best{background:var(--accent);color:var(--paper)}
`,
};
