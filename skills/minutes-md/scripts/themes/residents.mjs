// Residents: a warm, friendly newsletter. A deep green banner with a sun, soft
// rounded type, number badges, sage callouts for decisions, checkbox actions.

const PINE = '#1e5a4b';
const PINE_DK = '#143d33';
const SUN = '#f4b73b';
const SAGE = '#e7f0ea';
const SAGE_DK = '#c6dacf';
const INK = '#1f2b27';
const MUT = '#5a6c65';
const CORAL = '#df5b3b';
const SERIF = '"Fraunces","Noto Naskh Arabic",Georgia,serif';

export default {
  id: 'residents',
  label: 'Residents warm',
  mood: 'Warm community newsletter: green banner with a sun, rounded serif, badges and sage callouts.',
  numerals: 'decimal',
  fonts: ['Fraunces:opsz,wght@9..144,400..800', 'Nunito+Sans:wght@400;600;700;800', 'Noto+Naskh+Arabic:wght@400..700', 'Noto+Sans+Arabic:wght@400..700'],
  pageCss: (p) => `@page{@bottom-left{content:"${p.left}";font:600 8pt "Nunito Sans",sans-serif;color:${MUT}}@bottom-right{content:"${p.page} " counter(page) " ${p.of} " counter(pages);font:700 8pt "Nunito Sans",sans-serif;color:${PINE}}}`,
  css: `
.theme-residents{font-family:"Nunito Sans","Noto Sans Arabic",system-ui,"Segoe UI",sans-serif;font-size:10pt;line-height:1.56;color:${INK}}
.theme-residents .m-head{position:relative;overflow:hidden;background:${PINE};color:#fff;border-radius:7mm 7mm 7mm 1.8mm;padding:10mm 10mm 8mm;margin-bottom:7mm}
.theme-residents .m-head::before{content:"";position:absolute;inset-inline-end:-10mm;top:-10mm;width:38mm;height:38mm;border-radius:50%;background:${SUN}}
.theme-residents .m-head::after{content:"";position:absolute;inset-inline-end:22mm;top:21mm;width:15mm;height:15mm;border-radius:50%;border:2.4mm solid rgba(255,255,255,.14)}
.theme-residents .m-head>*{position:relative;z-index:1}
.theme-residents .m-org{display:inline-block;background:rgba(255,255,255,.14);color:${SUN};border-radius:99px;padding:.9mm 3.6mm;font-size:8.2pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin-bottom:5mm}
.theme-residents .m-title{display:block;max-width:132mm}
.theme-residents .m-word{display:block;font-family:${SERIF};font-weight:700;font-size:34pt;line-height:1;letter-spacing:-.02em}
.theme-residents .m-meeting{display:block;font-family:${SERIF};font-weight:400;font-style:italic;font-size:15pt;line-height:1.22;margin-top:2.4mm;color:#d9ece3}
.theme-residents .m-status{display:inline-block;margin-top:4mm;background:${SUN};color:${PINE_DK};font-weight:800;font-size:8pt;letter-spacing:.08em;text-transform:uppercase;border-radius:99px;padding:.9mm 3.6mm}
.theme-residents .m-status-approved{background:#fff}
.theme-residents .m-meta{gap:2.4mm;margin-top:6.5mm}
.theme-residents .m-meta div{background:rgba(255,255,255,.12);border-radius:3mm;padding:1.7mm 3.4mm}
.theme-residents .m-meta dt{font-size:6.8pt;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:${SUN}}
.theme-residents .m-meta dd{font-size:9.6pt;font-weight:700;margin-top:.2mm}
.theme-residents .m-people{gap:5mm 8mm;margin-bottom:3mm}
.theme-residents .m-list{flex:1 1 42%}
.theme-residents .m-present{flex:1 1 100%}
.theme-residents .m-list h2{display:flex;align-items:center;gap:2mm;font-family:${SERIF};font-size:12pt;font-weight:700;color:${PINE};margin-bottom:2mm}
.theme-residents .m-count{display:inline-grid;place-items:center;min-width:5.2mm;height:5.2mm;border-radius:99px;background:${SUN};color:${PINE_DK};font-family:"Nunito Sans",sans-serif;font-size:8pt;font-weight:800;padding:0 1.2mm}
.theme-residents .m-list ul{display:flex;flex-wrap:wrap;gap:1.6mm}
.theme-residents .m-list li{display:inline-flex;align-items:baseline;gap:1.8mm;background:${SAGE};border-radius:99px;padding:.9mm 3.4mm;font-size:9.4pt}
.theme-residents .m-pn{font-weight:700}
.theme-residents .m-pr{color:${MUT};font-size:8.4pt}
.theme-residents .m-quorum{flex:1 1 100%;font-size:9pt;color:${MUT}}
.theme-residents .m-quorum .m-k{font-weight:800;color:${PINE}}
.theme-residents .m-item{margin-top:7.5mm}
.theme-residents .m-item-h{display:flex;align-items:center;gap:3.2mm;margin-bottom:2.4mm}
.theme-residents .m-no{flex:none;display:grid;place-items:center;width:8.6mm;height:8.6mm;border-radius:50%;background:${SUN};color:${PINE_DK};font-family:${SERIF};font-weight:800;font-size:12pt;line-height:1}
.theme-residents .m-item-t{font-family:${SERIF};font-weight:700;font-size:14pt;line-height:1.18;color:${PINE};letter-spacing:-.01em}
.theme-residents .m-body{margin-inline-start:11.8mm}
.theme-residents .m-disc li::before{background:${PINE}!important}
.theme-residents .m-motion{margin-top:3.2mm;border:1.5px solid ${SAGE_DK};border-inline-start:2.2mm solid ${SUN};border-radius:3mm;padding:3mm 4mm}
.theme-residents .m-tag{font-size:7.2pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:${PINE};margin-inline-end:2.4mm}
.theme-residents .m-motion-x{font-weight:700}
.theme-residents .m-motion-by{font-size:9pt;color:${MUT};margin-top:.8mm}
.theme-residents .m-by{margin-inline-end:5mm}
.theme-residents .m-by i{font-style:normal}
.theme-residents .m-by b{color:${INK};font-weight:700}
.theme-residents .m-vote{display:flex;flex-wrap:wrap;align-items:center;gap:1.6mm 4.4mm;margin-top:2.4mm}
.theme-residents .m-result{background:${PINE};color:#fff;border-radius:99px;padding:.7mm 3.4mm;font-size:8pt;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.theme-residents .m-r-lost .m-result{background:${CORAL}}
.theme-residents .m-r-tied .m-result,.theme-residents .m-r-deferred .m-result,.theme-residents .m-r-withdrawn .m-result{background:${MUT}}
.theme-residents .m-n{display:inline-flex;align-items:baseline;gap:1.3mm}
.theme-residents .m-n i{font-style:normal;font-size:8.6pt;color:${MUT}}
.theme-residents .m-n b{font-family:${SERIF};font-size:12pt;color:${PINE}}
.theme-residents .m-ref{margin-inline-start:auto;flex:none;background:${SUN};color:${PINE_DK};border-radius:99px;padding:.3mm 2.6mm;font-size:7.6pt;font-weight:800}
.theme-residents .m-bar{flex:1 1 100%;order:10;height:2.4mm;gap:.8mm;border-radius:99px}
.theme-residents .m-bar .f{background:${PINE};border-radius:99px}
.theme-residents .m-bar .x{background:${SAGE_DK}}
.theme-residents .m-bar .a{background:${CORAL};border-radius:99px}
.theme-residents .m-decs li{position:relative;display:flex;align-items:baseline;gap:2.4mm;background:${SAGE};border-radius:3mm;margin-top:3mm;padding:2.6mm 3.6mm;padding-inline-start:12mm}
.theme-residents .m-decs li::before{content:"";position:absolute;inset-inline-start:3.6mm;top:2.7mm;width:5.4mm;height:5.4mm;border-radius:50%;background:${PINE}}
.theme-residents .m-decs li::after{content:"";position:absolute;inset-inline-start:5.7mm;top:3.7mm;width:1.4mm;height:2.7mm;border:solid #fff;border-width:0 .55mm .55mm 0;transform:rotate(45deg)}
.theme-residents .m-decs .m-ref{order:9}
.theme-residents .m-dec-t{font-weight:700;flex:1}
.theme-residents .m-acts li{display:flex;align-items:baseline;gap:1mm 2.6mm;margin-top:2.6mm;padding-inline-start:8mm;position:relative}
.theme-residents .m-acts li::before{content:"";position:absolute;inset-inline-start:0;top:.9mm;width:4.4mm;height:4.4mm;border:1.6px solid ${PINE};border-radius:1.2mm}
.theme-residents .m-acts .m-tag{display:none}
.theme-residents .m-acts .m-ref{order:9}
.theme-residents .m-act-t{flex:1 1 0;min-width:0;font-weight:600}
.theme-residents .m-act-who{flex:none;display:inline-flex;align-items:baseline;gap:2mm;font-size:9pt}
.theme-residents .m-owner{background:${SAGE};color:${PINE};border-radius:99px;padding:.4mm 2.8mm;font-weight:800}
.theme-residents .m-due{color:${MUT};font-weight:700}
.theme-residents .m-missing{background:#fde9e3;color:${CORAL};border-radius:99px;padding:.4mm 2.6mm;font-weight:800;font-size:8.4pt}
.theme-residents .m-reg{margin-top:10mm}
.theme-residents .m-reg h2{font-family:${SERIF};font-size:15pt;font-weight:700;color:${PINE};margin-bottom:3mm;letter-spacing:-.01em}
.theme-residents .m-table{font-size:9.6pt;border-collapse:separate;border-spacing:0}
.theme-residents .m-table th{background:${PINE};color:#fff;font-size:7.4pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:2mm 2.6mm}
.theme-residents .m-table th:first-child{border-radius:2.4mm 0 0 2.4mm}
.theme-residents .m-table th:last-child{border-radius:0 2.4mm 2.4mm 0}
.theme-residents .m-table td{padding:2.4mm 2.6mm;vertical-align:top;border-bottom:1px solid ${SAGE_DK}}
.theme-residents .m-table .c-ref{width:16mm}
.theme-residents .m-table .c-item{width:15mm;color:${MUT}}
.theme-residents .m-table .c-owner{width:40mm}
.theme-residents .m-table .c-due{width:30mm;white-space:nowrap}
.theme-residents .m-table .c-vote{width:34mm}
.theme-residents .m-table .m-ref{margin:0}
.theme-residents .m-table .c-text{font-weight:600}
.theme-residents .m-tally{display:block;font-size:8.4pt;color:${MUT}}
.theme-residents .m-result{display:inline-block}
.theme-residents .m-close{margin-top:10mm}
.theme-residents .m-closed{color:${MUT};margin-bottom:2.4mm}
.theme-residents .m-next{display:flex;flex-wrap:wrap;gap:1mm 4mm;align-items:baseline;background:#fcefcf;border-radius:3.4mm;padding:3.4mm 5mm;margin-bottom:7mm}
.theme-residents .m-next .m-k{font-size:7.4pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:${PINE}}
.theme-residents .m-next .m-v{font-weight:700}
.theme-residents .m-sign{background:${SAGE};border-radius:4mm;padding:4mm 6mm 5mm}
.theme-residents .m-sign-h{font-family:${SERIF};font-weight:700;font-size:11.5pt;color:${PINE}}
.theme-residents .m-sigs{display:flex;gap:12mm;margin-top:2mm}
.theme-residents .m-sig{flex:1;display:flex;flex-direction:column}
.theme-residents .m-sigline{height:14mm;border-bottom:1.6px dotted ${PINE}}
.theme-residents .m-signame{margin-top:1.6mm;font-weight:800;min-height:1.4em}
.theme-residents .m-sigrole{font-size:8pt;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${MUT}}
.theme-residents .m-datebox{margin-top:3.6mm;font-size:8pt;color:${MUT}}
.theme-residents .m-datebox i{font-style:normal}
.theme-residents .m-datebox .m-sigline{height:6mm}
`,
};
