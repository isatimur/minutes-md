// Startup: a crisp board memo. Big tight sans title, mono numbers and labels,
// lime highlighter on decisions, black pills for owners, a vote bar.

const INK = '#0d1117';
const MUT = '#5b636e';
const LINE = '#e1e4e8';
const LIME = '#d3f53c';
const PANE = '#f5f6f3';
const RED = '#ec4a2c';
const MONO = '"JetBrains Mono",ui-monospace,"SF Mono",Menlo,monospace';

export default {
  id: 'startup',
  label: 'Startup board',
  mood: 'Crisp board memo: tight sans title, mono numbers, lime-highlighted decisions, vote bars.',
  numerals: 'padded',
  fonts: ['Instrument+Sans:wdth,wght@75..100,400..700', 'JetBrains+Mono:wght@400;500;700', 'Noto+Sans+Arabic:wght@400..700'],
  pageCss: (p) => `@page{@bottom-left{content:"${p.left}";font:500 7.5pt "JetBrains Mono",monospace;color:${MUT}}@bottom-right{content:"${p.page} " counter(page) " ${p.of} " counter(pages);font:500 7.5pt "JetBrains Mono",monospace;color:${INK}}}`,
  css: `
.theme-startup{font-family:"Instrument Sans","Noto Sans Arabic",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:9.8pt;line-height:1.48;color:${INK}}
.theme-startup .m-head{padding-bottom:6.5mm;margin-bottom:6mm;border-bottom:2.5px solid ${INK}}
.theme-startup .m-org{display:inline-flex;align-items:center;gap:2.2mm;font-family:${MONO};font-size:7.8pt;font-weight:500;letter-spacing:.09em;text-transform:uppercase;margin-bottom:6mm}
.theme-startup .m-org::before{content:"";width:2.8mm;height:2.8mm;background:${LIME};border:1.5px solid ${INK}}
.theme-startup .m-title{display:block}
.theme-startup .m-word{display:block;font-weight:700;font-size:42pt;letter-spacing:-.04em;line-height:.92}
.theme-startup .m-meeting{display:block;font-size:15pt;font-weight:500;color:${MUT};letter-spacing:-.012em;margin-top:2.6mm;line-height:1.2}
.theme-startup .m-status{display:inline-block;margin-top:4mm;font-family:${MONO};font-size:7.5pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase;background:${LIME};border:1.5px solid ${INK};padding:.9mm 2.4mm}
.theme-startup .m-status-approved{background:${INK};color:#fff}
.theme-startup .m-meta{display:grid;grid-template-columns:1.35fr .9fr 1.45fr;gap:4mm 5mm;margin-top:7mm}
.theme-startup .m-meta div{border-top:1.5px solid ${INK};padding-top:1.6mm}
.theme-startup .m-meta dt{font-family:${MONO};font-size:6.8pt;letter-spacing:.1em;text-transform:uppercase;color:${MUT}}
.theme-startup .m-meta dd{font-weight:600;font-size:10pt;margin-top:.6mm}
.theme-startup .m-people{gap:5mm 8mm;margin-bottom:5mm}
.theme-startup .m-list{flex:1 1 42%}
.theme-startup .m-present{flex:1 1 100%}
.theme-startup .m-list h2{font-family:${MONO};font-size:7pt;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:${MUT};margin-bottom:2mm}
.theme-startup .m-count{display:inline-block;min-width:4.6mm;text-align:center;background:${LIME};color:${INK};border-radius:99px;padding:0 1.3mm;margin-inline-start:1mm;font-weight:700}
.theme-startup .m-list ul{display:flex;flex-wrap:wrap;gap:1.5mm}
.theme-startup .m-list li{display:inline-flex;align-items:baseline;gap:1.6mm;border:1px solid ${LINE};border-radius:99px;padding:.7mm 3mm;font-size:9.2pt;background:#fff}
.theme-startup .m-pn{font-weight:600}
.theme-startup .m-pr{color:${MUT};font-size:8.2pt}
.theme-startup .m-quorum{flex:1 1 100%;font-family:${MONO};font-size:7.5pt;color:${MUT};margin-top:1mm}
.theme-startup .m-quorum .m-k{text-transform:uppercase;letter-spacing:.08em;color:${INK}}
.theme-startup .m-item{position:relative;padding:5mm 0 1mm;padding-inline-start:18mm;margin-top:4.5mm;border-top:1px solid ${LINE}}
.theme-startup .m-no{position:absolute;inset-inline-start:0;top:4.2mm;font-family:${MONO};font-weight:700;font-size:21pt;line-height:1;letter-spacing:-.06em}
.theme-startup .m-item-t{display:block;font-weight:700;font-size:13pt;letter-spacing:-.018em;line-height:1.2;margin-bottom:1.8mm}
.theme-startup .m-disc{color:#262c34}
.theme-startup .m-motion{background:${PANE};border-radius:2.2mm;padding:3mm 3.6mm;margin-top:3mm}
.theme-startup .m-tag{display:inline-block;font-family:${MONO};font-size:6.6pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase;background:${INK};color:#fff;padding:.5mm 1.8mm;border-radius:.8mm;margin-inline-end:2.4mm;vertical-align:.12em}
.theme-startup .m-motion-x{font-weight:600}
.theme-startup .m-motion-by{font-size:8.8pt;color:${MUT};margin-top:1mm}
.theme-startup .m-by{margin-inline-end:5mm}
.theme-startup .m-by i{font-style:normal}
.theme-startup .m-by b{color:${INK};font-weight:600}
.theme-startup .m-vote{display:flex;flex-wrap:wrap;align-items:center;gap:1.5mm 4.5mm;margin-top:2.4mm}
.theme-startup .m-result{font-family:${MONO};font-size:7.4pt;font-weight:700;letter-spacing:.09em;text-transform:uppercase;background:${LIME};border:1.5px solid ${INK};padding:.5mm 2.2mm}
.theme-startup .m-r-lost .m-result{background:#ffd8d0}
.theme-startup .m-r-tied .m-result,.theme-startup .m-r-deferred .m-result,.theme-startup .m-r-withdrawn .m-result{background:#fff}
.theme-startup .m-n{display:inline-flex;align-items:baseline;gap:1.4mm}
.theme-startup .m-n i{font-style:normal;font-size:8.3pt;color:${MUT}}
.theme-startup .m-n b{font-family:${MONO};font-weight:700;font-size:10pt}
.theme-startup .m-ref{font-family:${MONO};font-size:7pt;font-weight:700;letter-spacing:.05em;background:${INK};color:#fff;border-radius:99px;padding:.5mm 2.3mm;margin-inline-start:auto;flex:none}
.theme-startup .m-bar{flex:1 1 100%;height:2mm;gap:.7mm;margin-top:.8mm;order:10}
.theme-startup .m-bar i{border-radius:1mm}
.theme-startup .m-bar .f{background:${INK}}
.theme-startup .m-bar .x{background:#c3c8ce}
.theme-startup .m-bar .a{background:${RED}}
.theme-startup .m-decs li{display:flex;align-items:baseline;gap:2.4mm;margin-top:2.6mm}
.theme-startup .m-decs .m-ref{order:-1;margin:0}
.theme-startup .m-decs .m-tag{display:none}
.theme-startup .m-dec-t{font-weight:600;background:linear-gradient(to top,${LIME} 42%,transparent 42%);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:0 .6mm}
.theme-startup .m-acts li{display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;gap:2.4mm;margin-top:2.6mm;padding:1.8mm 0 0;border-top:1px dashed #cdd1d6}
.theme-startup .m-acts .m-ref{margin:0;background:#fff;color:${INK};border:1.5px solid ${INK}}
.theme-startup .m-acts .m-tag{display:none}
.theme-startup .m-act-who{display:inline-flex;align-items:baseline;gap:2.4mm}
.theme-startup .m-owner{background:${INK};color:#fff;border-radius:99px;padding:.4mm 2.5mm;font-size:8pt;font-weight:600}
.theme-startup .m-due{font-family:${MONO};font-size:7.8pt;color:${MUT}}
.theme-startup .m-missing{background:#fff1ee;color:${RED};border:1px solid ${RED};border-radius:99px;padding:.3mm 2.4mm;font-family:${MONO};font-size:7.2pt;font-weight:500}
.theme-startup .m-reg{margin-top:9mm}
.theme-startup .m-reg h2{display:flex;align-items:center;gap:2.4mm;font-family:${MONO};font-size:8pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin-bottom:2.6mm}
.theme-startup .m-reg h2::before{content:"";width:2.8mm;height:2.8mm;background:${LIME};border:1.5px solid ${INK}}
.theme-startup .m-table{font-size:9.2pt}
.theme-startup .m-table th{font-family:${MONO};font-size:6.6pt;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:${MUT};padding:1.4mm 2mm;border-bottom:1.5px solid ${INK}}
.theme-startup .m-table td{padding:2.2mm 2mm;vertical-align:top;border-bottom:1px solid ${LINE}}
.theme-startup .m-table .c-ref{width:13mm}
.theme-startup .m-table .c-item{width:13mm;font-family:${MONO};color:${MUT}}
.theme-startup .m-table .c-owner{width:30mm}
.theme-startup .m-table .c-due{width:27mm}
.theme-startup .m-table .c-vote{width:33mm}
.theme-startup .m-table .m-ref{margin:0}
.theme-startup .m-table .c-text{font-weight:500}
.theme-startup .m-tally{display:block;font-family:${MONO};font-size:7.5pt;color:${MUT};margin-top:.6mm}
.theme-startup .m-close{margin-top:9mm}
.theme-startup .m-closed{font-family:${MONO};font-size:8pt;color:${MUT};margin-bottom:2.4mm}
.theme-startup .m-next{display:flex;flex-wrap:wrap;align-items:baseline;gap:1mm 5mm;background:${LIME};border:1.5px solid ${INK};padding:3mm 4mm;margin-bottom:6mm}
.theme-startup .m-next .m-k{font-family:${MONO};font-size:7pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
.theme-startup .m-next .m-v{font-weight:600}
.theme-startup .m-sign-h{font-family:${MONO};font-size:7pt;letter-spacing:.1em;text-transform:uppercase;color:${MUT}}
.theme-startup .m-sigs{display:flex;gap:10mm;margin-top:2mm}
.theme-startup .m-sig{flex:1;display:flex;flex-direction:column}
.theme-startup .m-sigline{height:15mm;border-bottom:1.5px solid ${INK}}
.theme-startup .m-signame{margin-top:1.6mm;font-weight:700;font-size:10.5pt;min-height:1.4em}
.theme-startup .m-sigrole{font-family:${MONO};font-size:7pt;letter-spacing:.08em;text-transform:uppercase;color:${MUT}}
.theme-startup .m-datebox{margin-top:4mm;font-family:${MONO};font-size:6.8pt;letter-spacing:.08em;text-transform:uppercase;color:${MUT}}
.theme-startup .m-datebox i{font-style:normal}
.theme-startup .m-datebox .m-sigline{height:7mm;border-bottom:1px solid ${MUT}}
`,
};
