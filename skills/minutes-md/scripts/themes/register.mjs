// Register: a legal minute register. All monospace, boxed form header, a
// black bar per clause, every paragraph numbered 1.1, 1.2, grid-ruled tables.

const INK = '#111111';
const GREY = '#ecece8';
const MID = '#6b6b66';
const RED = '#b3261e';
const MONO = '"IBM Plex Mono",ui-monospace,"SF Mono",Menlo,Consolas,"Noto Sans Arabic",monospace';

export default {
  id: 'register',
  label: 'Legal register',
  mood: 'Legal minute register: all monospace, boxed form, numbered clauses and paragraphs, ruled grid tables.',
  numerals: 'decimal',
  fonts: ['IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400', 'Noto+Sans+Arabic:wght@400..700'],
  pageCss: (p) => `@page{@bottom-left{content:"${p.left}";font:400 6.8pt "IBM Plex Mono",monospace;color:${MID};text-transform:uppercase;letter-spacing:.06em}@bottom-right{content:"${p.page} " counter(page) " / " counter(pages);font:600 7pt "IBM Plex Mono",monospace;color:${INK}}}`,
  css: `
.theme-register{font-family:${MONO};font-size:8.6pt;line-height:1.55;color:${INK};counter-reset:item}
.theme-register .m-head{position:relative;border:1.5px solid ${INK};margin-bottom:5mm}
.theme-register .m-org{background:${INK};color:#fff;font-size:7.2pt;font-weight:500;letter-spacing:.16em;text-transform:uppercase;padding:1.7mm 4mm}
.theme-register .m-title{display:block;padding:5mm 4mm 4.6mm}
.theme-register .m-word{display:block;font-size:7.4pt;font-weight:500;letter-spacing:.24em;text-transform:uppercase;color:${MID};margin-bottom:1.4mm}
.theme-register .m-meeting{display:block;font-size:17pt;font-weight:600;line-height:1.14;letter-spacing:-.025em;max-width:118mm}
.theme-register .m-status{position:absolute;inset-inline-end:5mm;top:13mm;border:1.5px solid ${RED};color:${RED};padding:1mm 3mm;font-size:7.6pt;font-weight:600;letter-spacing:.16em;text-transform:uppercase;transform:rotate(-5deg);background:#fff}
.theme-register .m-status-approved{border-color:${INK};color:${INK}}
.theme-register .m-meta{display:grid;grid-template-columns:repeat(3,1fr);border-top:1.5px solid ${INK}}
.theme-register .m-meta div{padding:1.8mm 4mm 2mm;border-inline-end:1px solid ${INK};border-bottom:1px solid ${INK};margin-bottom:-1px}
.theme-register .m-meta div:nth-child(3n){border-inline-end:0}
.theme-register .m-meta dt{font-size:6.2pt;letter-spacing:.14em;text-transform:uppercase;color:${MID}}
.theme-register .m-meta dd{font-size:8.6pt;font-weight:500;margin-top:.4mm}
.theme-register .m-people{border:1px solid ${INK};margin-bottom:2mm}
.theme-register .m-list{flex:1 1 50%;min-width:0}
.theme-register .m-present{flex:1 1 100%}
.theme-register .m-list h2{background:${GREY};border-bottom:1px solid ${INK};padding:1.1mm 4mm;font-size:6.6pt;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.theme-register .m-apol,.theme-register .m-also{border-top:1px solid ${INK}}
.theme-register .m-apol{border-inline-end:1px solid ${INK}}
.theme-register .m-count{color:${MID};font-weight:400;margin-inline-start:2mm}
.theme-register .m-list ul{columns:2;column-gap:0}
.theme-register .m-present li{border-inline-end:1px solid ${GREY}}
.theme-register .m-list li{display:flex;justify-content:space-between;gap:3mm;padding:.8mm 4mm;border-bottom:1px dotted #b5b5ae;break-inside:avoid}
.theme-register .m-apol ul,.theme-register .m-also ul{columns:1}
.theme-register .m-pr{color:${MID};font-size:7.4pt;text-align:end}
.theme-register .m-quorum{flex:1 1 100%;border-top:1px solid ${INK};padding:1.4mm 4mm;font-size:7.4pt;color:${MID}}
.theme-register .m-quorum .m-k{text-transform:uppercase;letter-spacing:.14em;color:${INK};font-weight:600}
.theme-register .m-items{counter-reset:item}
.theme-register .m-item{counter-increment:item;margin-top:6mm}
.theme-register .m-item-h{display:flex;align-items:baseline;gap:3mm;background:${INK};color:#fff;padding:1.7mm 4mm;font-weight:600;text-transform:uppercase;letter-spacing:.07em;font-size:8.4pt}
.theme-register .m-no::after{content:"."}
.theme-register .m-body{counter-reset:para;padding-inline-start:14mm;padding-top:2mm}
.theme-register .m-disc,.theme-register .m-motion,.theme-register .m-decs,.theme-register .m-acts{margin-top:2mm}
.theme-register .m-disc{margin-top:0}
.theme-register .m-disc p,.theme-register .m-disc li,.theme-register .m-motion,.theme-register .m-decs li,.theme-register .m-acts li{position:relative;counter-increment:para}
.theme-register .m-disc p::before,.theme-register .m-disc li::before,.theme-register .m-motion::before,.theme-register .m-decs li::before,.theme-register .m-acts li::before{content:counter(item) "." counter(para);position:absolute;inset-inline-start:-14mm;top:0;width:11.5mm;color:${MID};font-size:7.6pt;font-weight:500;background:none;border-radius:0;opacity:1;height:auto}
.theme-register .m-disc ul li{padding-inline-start:0}
.theme-register .m-disc p+p,.theme-register .m-disc p+ul,.theme-register .m-disc ul+p{margin-top:1.6mm}
.theme-register .m-disc li+li{margin-top:1.6mm}
.theme-register .m-motion{border:1px solid ${INK};margin-top:2.4mm;margin-bottom:1mm}
.theme-register .m-motion::before{top:1.6mm}
.theme-register .m-motion-t{padding:1.8mm 3mm .6mm}
.theme-register .m-tag{font-size:6.4pt;font-weight:600;letter-spacing:.16em;text-transform:uppercase;background:${GREY};border:1px solid ${INK};padding:.2mm 1.6mm;margin-inline-end:2.4mm}
.theme-register .m-motion-x{font-weight:500}
.theme-register .m-motion-by{padding:0 3mm;font-size:7.6pt;color:${MID}}
.theme-register .m-by{margin-inline-end:5mm}
.theme-register .m-by i{font-style:normal}
.theme-register .m-by b{color:${INK};font-weight:500}
.theme-register .m-vote{display:flex;flex-wrap:wrap;align-items:stretch;margin-top:1.8mm;border-top:1px solid ${INK}}
.theme-register .m-vote>span{padding:1.1mm 3mm;border-inline-end:1px solid ${INK}}
.theme-register .m-vote>.m-bar{border:0;padding:0}
.theme-register .m-result{font-weight:600;text-transform:uppercase;letter-spacing:.1em;font-size:7.4pt;background:${INK};color:#fff}
.theme-register .m-r-lost .m-result{background:${RED}}
.theme-register .m-r-tied .m-result,.theme-register .m-r-deferred .m-result,.theme-register .m-r-withdrawn .m-result{background:${MID}}
.theme-register .m-n{display:inline-flex;gap:2mm;align-items:baseline}
.theme-register .m-n i{font-style:normal;font-size:6.8pt;text-transform:uppercase;letter-spacing:.1em;color:${MID}}
.theme-register .m-n b{font-weight:600}
.theme-register .m-ref{font-weight:600;letter-spacing:.04em}
.theme-register .m-vote .m-ref{margin-inline-start:auto;border-inline-end:0;border-inline-start:1px solid ${INK};background:${GREY}}
.theme-register .m-bar{flex:1 1 100%;height:1.8mm;border-top:1px solid ${INK};order:10;display:flex}
.theme-register .m-bar .f{background:${INK}}
.theme-register .m-bar .x{background:repeating-linear-gradient(135deg,${MID} 0 .5mm,#fff .5mm 1mm)}
.theme-register .m-bar .a{background:${RED}}
.theme-register .m-decs li{display:flex;align-items:baseline;gap:3mm;border:1.5px solid ${INK};border-inline-start:5px solid ${INK};padding:1.8mm 3mm;margin-top:2mm}
.theme-register .m-decs li::before{top:1.9mm}
.theme-register .m-decs .m-ref{order:9;margin-inline-start:auto}
.theme-register .m-dec-t{font-weight:600;flex:1}
.theme-register .m-acts li{display:flex;flex-wrap:wrap;align-items:baseline;gap:.6mm 3mm;border-top:1px dashed ${MID};padding:1.8mm 0 0;margin-top:2mm}
.theme-register .m-acts li::before{top:1.9mm}
.theme-register .m-acts .m-ref{order:3;margin-inline-start:auto}
.theme-register .m-act-t{flex:1 1 60%}
.theme-register .m-act-who{order:4;flex-basis:100%;font-size:7.6pt;color:${MID}}
.theme-register .m-owner{color:${INK};font-weight:600;margin-inline-end:3mm}
.theme-register .m-act-who .m-due::before{content:"DUE ";letter-spacing:.1em;font-size:6.6pt}
.theme-register .m-missing{color:${RED};font-weight:600}
.theme-register .m-reg{margin-top:8mm}
.theme-register .m-reg h2{display:flex;gap:3mm;background:${INK};color:#fff;padding:1.7mm 4mm;font-weight:600;text-transform:uppercase;letter-spacing:.14em;font-size:8pt}
.theme-register .m-reg h2::before{content:"§"}
.theme-register .m-table{font-size:8pt;border:1px solid ${INK}}
.theme-register .m-table th{background:${GREY};font-size:6.4pt;font-weight:600;letter-spacing:.14em;text-transform:uppercase;padding:1.3mm 2.4mm;border:1px solid ${INK}}
.theme-register .m-table td{padding:1.7mm 2.4mm;vertical-align:top;border:1px solid ${INK}}
.theme-register .m-table .c-ref{width:12mm}
.theme-register .m-table .c-item{width:15mm;text-align:center}
.theme-register .m-table .c-owner{width:30mm}
.theme-register .m-table .c-due{width:27mm}
.theme-register .m-table .c-vote{width:31mm}
.theme-register .m-table .m-result{display:inline-block;padding:.3mm 1.6mm}
.theme-register .m-tally{display:block;font-size:7.2pt;color:${MID};margin-top:.6mm}
.theme-register .m-close{margin-top:8mm;border:1.5px solid ${INK}}
.theme-register .m-closed,.theme-register .m-next{padding:2mm 4mm;border-bottom:1px solid ${INK};font-size:8pt}
.theme-register .m-next .m-k{text-transform:uppercase;letter-spacing:.14em;font-weight:600;font-size:7pt;margin-inline-end:4mm}
.theme-register .m-sign{padding:3mm 4mm 4mm}
.theme-register .m-sign-h{font-size:6.8pt;letter-spacing:.16em;text-transform:uppercase;color:${MID}}
.theme-register .m-sigs{display:flex;gap:12mm;margin-top:2mm}
.theme-register .m-sig{flex:1;display:flex;flex-direction:column}
.theme-register .m-sigline{height:14mm;border-bottom:1px solid ${INK}}
.theme-register .m-signame{margin-top:1.4mm;font-weight:600;min-height:1.4em}
.theme-register .m-sigrole{font-size:6.8pt;letter-spacing:.14em;text-transform:uppercase;color:${MID}}
.theme-register .m-datebox{margin-top:3.6mm;font-size:6.6pt;letter-spacing:.12em;text-transform:uppercase;color:${MID}}
.theme-register .m-datebox i{font-style:normal}
.theme-register .m-datebox .m-sigline{height:6mm}
`,
};
