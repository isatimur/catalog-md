// Atelier: fashion editorial. A high-contrast Didone (Bodoni Moda) in huge
// capitals and italics, a narrow grotesk (Archivo Narrow) for captions, white
// paper, black ink and one vermilion mark. Magazine scale and tension.

export default {
  id: 'atelier',
  label: 'Atelier editorial',
  mood: 'Fashion editorial: giant Didone capitals, narrow captions, white space and one red mark.',
  fonts: ['Bodoni+Moda:ital,opsz,wght@0,6..96,400..800;1,6..96,400..700', 'Archivo+Narrow:wght@400;500;600'],
  css: `
.theme-atelier{--paper:#ffffff;--ink:#0b0b0b;--muted:#6f6f6f;--line:#e2e2e2;--accent:#e2341d;--accent-ink:#ffffff;--tile:#f0efed;
  --display:"Bodoni Moda","Didot","Bodoni 72",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--text:"Archivo Narrow","Arial Narrow","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;--label:"Archivo Narrow","Arial Narrow",sans-serif}
.theme-atelier .page{font-size:calc(var(--fs,1) * 7.9pt)}
.theme-atelier .pg-head{align-items:baseline}
.theme-atelier .pg-section{font-family:var(--display);font-style:italic;font-size:2.1em;line-height:1}
.theme-atelier .pg-brand{font-family:var(--label);text-transform:uppercase;letter-spacing:.22em;font-size:.86em}
.theme-atelier .pg-foot{font-family:var(--label);text-transform:uppercase;letter-spacing:.2em;font-size:.82em;border-top:.5mm solid var(--ink);padding-top:1.6mm}
.theme-atelier .pg-num{color:var(--accent)}
.theme-atelier .card{grid-template-rows:minmax(0,1fr) auto}
.theme-atelier .c-text{gap:.8mm;padding-top:2.6mm;border-top:.5mm solid var(--ink);margin-top:2mm}
.theme-atelier .c-sku{order:-1;font-size:.82em;letter-spacing:.2em;color:var(--accent)}
.theme-atelier .c-name{font-style:italic;font-size:1.5em;line-height:1.05}
.theme-atelier .c-desc{font-size:.96em}
.theme-atelier .badge{background:var(--paper);color:var(--accent);border:.3mm solid var(--accent)}
.theme-atelier .badge.b-best{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.theme-atelier .sizes span{border:0;border-bottom:.25mm solid var(--ink);padding-inline:.2em;min-width:0;font-weight:500}
.theme-atelier .pr dd{font-family:var(--display);font-weight:600;font-size:1.12em}
.theme-atelier .page.cover{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1.45fr) auto auto;grid-template-areas:"art art" "text text" "meta meta"}
.theme-atelier .cv-art{padding:12mm 12mm 0;background:var(--paper)}
.theme-atelier .cv-art.n3{grid-template-columns:1.3fr 1fr 1fr;grid-template-rows:1fr}
.theme-atelier .cv-art.n3 .cv-fig:first-child{grid-column:auto}
.theme-atelier .cv-fig{background:var(--tile);padding:4mm}
.theme-atelier .cv-text{padding:6mm 12mm 0;align-self:start}
.theme-atelier .cv-brand{font-size:9.4em;font-weight:500;line-height:.86;letter-spacing:-.035em;text-transform:uppercase}
.theme-atelier .cv-collection{font-style:italic;font-size:2.4em;margin-top:2mm}
.theme-atelier .cv-kind{color:var(--accent);margin-bottom:3mm;letter-spacing:.3em}
.theme-atelier .cv-tagline{font-size:1.2em;color:var(--ink);max-width:none}
.theme-atelier .cv-meta{padding:5mm 12mm 12mm;grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:end;border-top:0}
.theme-atelier .terms dl{grid-template-columns:repeat(3,minmax(0,1fr));border-top:.5mm solid var(--ink);padding-top:2.4mm}
.theme-atelier .terms dt{letter-spacing:.2em}
.theme-atelier .contact{flex-direction:column;align-items:flex-end;text-align:end;color:var(--ink)}
.theme-atelier .ct-title{font-size:6.2em;font-style:italic;letter-spacing:-.02em}
.theme-atelier .ct-list li{border-bottom:.5mm solid var(--ink)}
.theme-atelier .ct-name{font-size:2.6em;text-transform:uppercase;letter-spacing:-.02em}
.theme-atelier .ct-n,.theme-atelier .ct-page{color:var(--accent);font-family:var(--display);font-size:1.6em}
.theme-atelier .op-fig{padding:10mm;background:var(--tile)}
.theme-atelier .op-title{font-size:6.4em;text-transform:uppercase;letter-spacing:-.03em;line-height:.88}
.theme-atelier .op-n{font-family:var(--display);font-style:italic;font-size:3em;color:var(--accent);letter-spacing:0}
.theme-atelier .op-intro{font-family:var(--display);font-style:italic;font-size:1.5em;line-height:1.3}
.theme-atelier .op-list li{border-bottom:.25mm solid var(--ink)}
.theme-atelier .lb-fig{padding:4mm}
.theme-atelier .lb-name{font-style:italic;font-size:3em;line-height:1}
.theme-atelier .lb-sku{color:var(--accent);letter-spacing:.22em}
.theme-atelier .lb-text{border-top:.5mm solid var(--ink);padding-top:3mm;justify-content:flex-start}
.theme-atelier .bk-brand{font-size:7em;text-transform:uppercase;letter-spacing:-.03em;font-weight:500}
.theme-atelier .bk-collection{font-family:var(--display);font-style:italic;font-size:2em}
.theme-atelier .bk-inner .contact{flex-direction:row;align-items:center}
.theme-atelier .pl-brand,.theme-atelier .of-brand{text-transform:uppercase;letter-spacing:-.02em;font-weight:500}
.theme-atelier .pl-sec th,.theme-atelier .of-sec th{font-style:italic;border-bottom-width:.5mm !important}
.theme-atelier .pl-table thead th,.theme-atelier .of-table thead th{border-bottom-width:.5mm}
.theme-atelier .sum.grand i{border-bottom-color:var(--accent)}
`,
};
