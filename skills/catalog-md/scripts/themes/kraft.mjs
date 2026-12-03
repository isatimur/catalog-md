// Kraft: craft and maker goods. Brown kraft paper, a soft wonky serif
// (Fraunces) for names, typewriter text (Courier Prime), cards cut like hang
// tags with a punched hole, and round ink-blue stamps for badges.

export default {
  id: 'kraft',
  label: 'Kraft maker',
  mood: 'Craft and maker goods: kraft paper, hang-tag cards, typewriter text, blue rubber stamps.',
  fonts: ['Fraunces:ital,opsz,wght,SOFT@0,9..144,400..800,100;1,9..144,400..700,100', 'Courier+Prime:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-kraft{--paper:#cfae84;--ink:#2a1c10;--muted:#5d4630;--line:#a9875f;--accent:#24408f;--accent-ink:#f3e9da;--tile:#e7d4b6;
  --display:"Fraunces","Cooper Black","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--text:"Courier Prime","Courier New","Noto Naskh Arabic","Noto Sans JP",monospace;--label:"Courier Prime","Courier New",monospace}
.theme-kraft .page{font-size:calc(var(--fs,1) * 7.3pt);background-color:var(--paper);
  background-image:radial-gradient(circle at 20% 30%,rgba(255,255,255,.12),transparent 40%),radial-gradient(circle at 80% 75%,rgba(70,40,10,.12),transparent 45%),repeating-linear-gradient(97deg,rgba(80,50,20,.035) 0 .4mm,transparent .4mm 1.3mm)}
.theme-kraft .pg-head{border-bottom:.35mm dashed var(--ink);padding-bottom:2mm}
.theme-kraft .pg-section{font-family:var(--display);font-weight:700;font-size:1.9em;line-height:1;font-variation-settings:"SOFT" 100}
.theme-kraft .pg-brand{text-transform:uppercase;letter-spacing:.12em;font-size:.88em}
.theme-kraft .pg-foot{text-transform:uppercase;letter-spacing:.1em;font-size:.84em}
.theme-kraft .pg-num{background:var(--ink);color:var(--paper);padding:.3em .7em;border-radius:3mm}
.theme-kraft .card{background:var(--tile);border-radius:2.6mm;padding:5mm 3mm 3mm;box-shadow:0 .5mm 0 rgba(60,35,10,.25)}
.theme-kraft .card::before{content:"";position:absolute;top:1.8mm;left:50%;width:2.2mm;height:2.2mm;margin-left:-1.1mm;border-radius:50%;background:var(--paper);box-shadow:inset 0 .3mm .4mm rgba(0,0,0,.35)}
.theme-kraft .card{position:relative}
.theme-kraft .c-img{background:transparent}
.theme-kraft .c-text{border-top:.3mm dashed var(--ink);margin-top:1.6mm;padding-top:2mm}
.theme-kraft .c-name{font-weight:700;font-size:1.42em;font-variation-settings:"SOFT" 100}
.theme-kraft .c-sku{color:var(--accent);font-weight:700}
.theme-kraft .c-desc{color:var(--ink);opacity:.82}
.theme-kraft .badges{top:5mm;inset-inline-start:auto;inset-inline-end:3mm;flex-direction:column;align-items:flex-end}
.theme-kraft .badge{width:12mm;height:12mm;border-radius:50%;display:grid;place-items:center;text-align:center;padding:1mm;font-size:.62em;font-weight:700;line-height:1.05;background:transparent;color:var(--accent);border:.45mm solid var(--accent);transform:rotate(-12deg);box-shadow:inset 0 0 0 .5mm var(--tile),inset 0 0 0 .75mm var(--accent)}
.theme-kraft .badge.b-best{background:transparent;color:#8e2a1c;border-color:#8e2a1c;box-shadow:inset 0 0 0 .5mm var(--tile),inset 0 0 0 .75mm #8e2a1c;transform:rotate(9deg)}
.theme-kraft .sizes span{border:.25mm solid var(--ink);border-radius:.6mm}
.theme-kraft .pr dt{color:var(--muted)}
.theme-kraft .pr-ws dd{color:var(--accent)}
.theme-kraft .ph{background:transparent}
.theme-kraft .ph-mark{font-family:var(--display);font-weight:800;color:var(--accent);opacity:.9}
.theme-kraft .page.cover{padding:12mm;gap:0 10mm}
.theme-kraft.or-landscape .page.cover{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"text art" "meta art"}
.theme-kraft .cv-art{background:var(--tile);border-radius:3mm;padding:10mm;box-shadow:0 .8mm 0 rgba(60,35,10,.3)}
.theme-kraft .cv-text{padding:4mm 0 6mm;align-self:end}
.theme-kraft .cv-kind{display:inline-block;color:var(--accent);border:.45mm solid var(--accent);padding:1.2mm 2.4mm;transform:rotate(-3deg);font-weight:700}
.theme-kraft .cv-brand{font-weight:800;font-size:5em;line-height:.94;font-variation-settings:"SOFT" 100,"WONK" 1}
.theme-kraft .cv-collection{font-style:italic;font-size:1.9em}
.theme-kraft .cv-tagline{color:var(--ink)}
.theme-kraft .cv-meta{padding:6mm 0 0;border-top:.35mm dashed var(--ink)}
.theme-kraft .terms dt{color:var(--accent);font-weight:700}
.theme-kraft .contact{color:var(--ink)}
.theme-kraft .ct-title{font-weight:800;font-variation-settings:"SOFT" 100}
.theme-kraft .ct-list li{border-bottom:.35mm dashed var(--ink)}
.theme-kraft .ct-name{font-weight:600}
.theme-kraft .ct-n{color:var(--accent);font-weight:700}
.theme-kraft .ct-page{font-family:var(--display);font-weight:700}
.theme-kraft .page.opener{padding:12mm;gap:10mm}
.theme-kraft .op-fig{border-radius:3mm;box-shadow:0 .8mm 0 rgba(60,35,10,.3)}
.theme-kraft .op-text{padding:4mm 0}
.theme-kraft .op-title{font-weight:800;font-variation-settings:"SOFT" 100}
.theme-kraft .op-n{color:var(--accent);font-weight:700;font-size:1.4em}
.theme-kraft .op-list li{border-bottom:.3mm dashed var(--ink)}
.theme-kraft .lb-fig{border-radius:2.6mm}
.theme-kraft .lb-name{font-weight:700;font-variation-settings:"SOFT" 100}
.theme-kraft .lb-sku{color:var(--accent);font-weight:700}
.theme-kraft .bk-inner{background:var(--tile);padding:14mm 12mm;border-radius:3mm;box-shadow:0 .8mm 0 rgba(60,35,10,.3)}
.theme-kraft .bk-brand{font-weight:800;font-variation-settings:"SOFT" 100}
.theme-kraft .bk-kind{color:var(--accent);font-weight:700}
.theme-kraft .pl-table td,.theme-kraft .of-table td{border-bottom:.25mm dashed var(--line)}
.theme-kraft .pl-sec th,.theme-kraft .of-sec th{font-weight:700 !important}
.theme-kraft .pl-brand,.theme-kraft .of-brand{font-weight:800}
.theme-kraft .box{background:#f1e4cf;border-radius:.6mm}
.theme-kraft .flag{background:transparent;color:var(--accent);border:.3mm solid var(--accent)}
.theme-kraft .flag.f-best{color:#8e2a1c;border-color:#8e2a1c;background:transparent}
`,
};
