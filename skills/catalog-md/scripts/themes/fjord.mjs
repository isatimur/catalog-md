// Fjord: Scandinavian homeware. Light geometric sans (Jost) over a calm
// grotesk (Karla), cool off-white paper, ash tiles, one fjord-blue accent.
// Airy margins, hairline rules, tracked small capitals.

export default {
  id: 'fjord',
  label: 'Fjord homeware',
  mood: 'Scandinavian homeware: light geometric type, cool white paper, ash tiles, lots of air.',
  fonts: ['Jost:wght@300;400;500', 'Karla:wght@400;600'],
  css: `
.theme-fjord{--paper:#f7f7f4;--ink:#1d2a31;--muted:#6a767c;--line:#d6dad6;--accent:#3d6f87;--accent-ink:#ffffff;--tile:#eaece8;
  --display:"Jost","Futura","Century Gothic","Noto Sans Arabic","Noto Sans JP",sans-serif;--text:"Karla","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--label:"Jost","Futura",sans-serif}
.theme-fjord .page{font-size:calc(var(--fs,1) * 7.5pt)}
.theme-fjord .pg-head{border-bottom:.2mm solid var(--line);padding-bottom:2.4mm;font-family:var(--label);font-size:.86em;letter-spacing:.2em;text-transform:uppercase}
.theme-fjord .pg-section{color:var(--ink);font-weight:500}
.theme-fjord .pg-brand,.theme-fjord .pg-foot{color:var(--muted)}
.theme-fjord .pg-foot{font-family:var(--label);font-size:.82em;letter-spacing:.14em;text-transform:uppercase}
.theme-fjord .c-name,.theme-fjord .lb-name,.theme-fjord .cv-brand,.theme-fjord .op-title,.theme-fjord .ct-title,.theme-fjord .bk-brand,.theme-fjord .pl-brand,.theme-fjord .of-brand{font-weight:300;letter-spacing:-.01em}
.theme-fjord .c-name{font-size:1.36em;font-weight:400}
.theme-fjord .c-img{border-radius:1.4mm}
.theme-fjord .c-sku{letter-spacing:.18em}
.theme-fjord .badge{border-radius:10mm;padding:.55em .9em .5em;font-weight:500}
.theme-fjord .badge.b-best{background:var(--paper);color:var(--ink)}
.theme-fjord .sizes span{border-radius:.8mm;border-color:#c5cbc7}
.theme-fjord .pr-ws dd{color:var(--accent)}
.theme-fjord.or-landscape .page.cover{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}
.theme-fjord .cv-art{margin:12mm 12mm 0;border-radius:2mm}
.theme-fjord.or-landscape .cv-art{margin:12mm 0 12mm 12mm}
.theme-fjord .cv-brand{font-size:5.4em;line-height:.95}
.theme-fjord .cv-collection{font-family:var(--label);font-size:1.05em;letter-spacing:.24em;text-transform:uppercase;color:var(--accent);margin-top:5mm}
.theme-fjord .cv-kind{letter-spacing:.3em}
.theme-fjord .cv-meta{border-top:.2mm solid var(--line);margin:0 14mm 12mm;padding:6mm 0 0}
.theme-fjord .cv-text{padding-bottom:10mm}
.theme-fjord .terms dt{letter-spacing:.2em}
.theme-fjord .ct-name{font-weight:300}
.theme-fjord .ct-page{color:var(--accent)}
.theme-fjord .op-fig{margin:12mm;border-radius:2mm}
.theme-fjord .op-title{font-size:4.6em}
.theme-fjord .op-n{color:var(--accent);font-size:1.2em}
.theme-fjord .lb-fig{border-radius:1.6mm}
.theme-fjord .lb-name{font-size:2.5em}
.theme-fjord .bk-brand{font-size:4.6em}
.theme-fjord .pl-table thead th,.theme-fjord .of-table thead th{border-bottom-width:.2mm}
.theme-fjord .pl-sec th,.theme-fjord .of-sec th{font-weight:300 !important;border-bottom-width:.2mm !important}
.theme-fjord .box{border-radius:.8mm;border-color:#9aa4a8}
`,
};
