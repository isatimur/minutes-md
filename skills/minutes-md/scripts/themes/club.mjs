// Club: a secretary's minute book. A navy band with a gold monogram ring,
// run-in lists of members, and marginal headings beside every item.

const NAVY = '#14284b';
const GOLD = '#a98532';
const INK = '#1c2230';
const NOTE = '#58627a';
const RULE = 'rgba(20,40,75,.22)';
const CREAM = '#f6f1e4';
const CINZEL = '"Cinzel","Libre Caslon Text",Georgia,serif';
const CASLON = '"Libre Caslon Text","Noto Naskh Arabic","Iowan Old Style",Georgia,serif';

export default {
  id: 'club',
  label: 'Club minute book',
  mood: 'Classic club minute book: navy band, gold monogram ring, marginal headings, run-in member lists.',
  numerals: 'decimal',
  monogram: true,
  fonts: ['Libre+Caslon+Text:ital,wght@0,400;0,700;1,400', 'Cinzel:wght@500;600;700', 'Noto+Naskh+Arabic:wght@400..700'],
  pageCss: (p) => `@page{@bottom-left{content:"${p.left}";font:italic 8.4pt "Libre Caslon Text",Georgia,serif;color:${NOTE}}@bottom-right{content:"${p.page} " counter(page) " ${p.of} " counter(pages);font:600 7.4pt "Cinzel",Georgia,serif;letter-spacing:.1em;color:${GOLD}}}`,
  css: `
.theme-club{font-family:${CASLON};font-size:10pt;line-height:1.58;color:${INK}}
.theme-club .m-head{position:relative;background:${NAVY};color:${CREAM};padding:9mm 10mm 8mm;padding-inline-end:38mm;margin-bottom:7mm;outline:1px solid ${GOLD};outline-offset:-2.4mm}
.theme-club .m-mono{position:absolute;inset-inline-end:10mm;top:9mm;width:21mm;height:21mm;border-radius:50%;border:1px solid ${GOLD};box-shadow:inset 0 0 0 1.5mm ${NAVY},inset 0 0 0 1.9mm rgba(169,133,50,.7);display:grid;place-items:center;font-family:${CINZEL};font-weight:600;font-size:11pt;letter-spacing:.04em;color:${GOLD}}
.theme-club .m-org{font-family:${CINZEL};font-size:8.2pt;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:${GOLD};margin-bottom:3.4mm}
.theme-club .m-title{display:block}
.theme-club .m-word{display:block;font-style:italic;font-size:31pt;line-height:1;letter-spacing:-.01em}
.theme-club .m-meeting{display:block;font-size:13pt;line-height:1.25;margin-top:2.6mm;color:#e3dcc8}
.theme-club .m-status{display:inline-block;margin-top:3.4mm;font-family:${CINZEL};font-size:7pt;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:${GOLD};border:1px solid ${GOLD};padding:.8mm 3mm}
.theme-club .m-status-approved{background:${GOLD};color:${NAVY}}
.theme-club .m-meta{display:grid;grid-template-columns:1.6fr .75fr 1.3fr;gap:2.4mm 7mm;margin-top:5.6mm;margin-inline-end:-28mm;padding-top:3mm;border-top:1px solid rgba(169,133,50,.6)}
.theme-club .m-meta dt{font-family:${CINZEL};font-size:6.2pt;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:${GOLD}}
.theme-club .m-meta dd{font-size:9.4pt;margin-top:.4mm}
.theme-club .m-people{display:block;margin:0 0 3mm;font-size:10.2pt}
.theme-club .m-list{margin-bottom:2.4mm}
.theme-club .m-list h2,.theme-club .m-list ul,.theme-club .m-list li{display:inline}
.theme-club .m-list h2{font-family:${CINZEL};font-size:7.6pt;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:${NAVY};margin-inline-end:2.4mm}
.theme-club .m-count{display:none}
.theme-club .m-list li:not(:last-child)::after{content:";  "}
.theme-club[dir=rtl] .m-list li:not(:last-child)::after{content:"؛  "}
.theme-club .m-list li:last-child::after{content:"."}
.theme-club .m-pn{font-weight:700}
.theme-club .m-pr{font-style:italic;color:${NOTE}}
.theme-club .m-pr::before{content:" ("}
.theme-club .m-pr::after{content:")"}
.theme-club .m-quorum{font-style:italic;color:${NOTE};margin-top:1mm}
.theme-club .m-quorum .m-k{font-style:normal;font-family:${CINZEL};font-size:7.2pt;letter-spacing:.18em;text-transform:uppercase;color:${NAVY}}
.theme-club .m-item{position:relative;padding-top:4.6mm;padding-inline-start:41mm;margin-top:5mm;border-top:1px solid ${RULE};min-height:19mm}
.theme-club .m-item-h{position:absolute;inset-inline-start:0;top:4.6mm;width:35mm;display:block}
.theme-club .m-no{display:block;font-family:${CINZEL};font-size:15pt;font-weight:600;line-height:1;color:${GOLD};margin-bottom:1.6mm}
.theme-club .m-item-t{display:block;font-style:italic;font-size:9.6pt;line-height:1.3;color:${NAVY};padding-inline-end:2mm}
.theme-club .m-disc>p:first-child::first-line{font-variant:small-caps;letter-spacing:.05em}
.theme-club .m-disc li::before{background:${GOLD}!important}
.theme-club .m-motion{margin-top:3mm;padding:.4mm 0 .4mm 4.4mm;border-inline-start:2px solid ${GOLD}}
.theme-club .m-tag{font-family:${CINZEL};font-size:6.8pt;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:${GOLD};margin-inline-end:2.4mm}
.theme-club .m-motion-x{font-style:italic}
.theme-club .m-motion-by{font-size:9.2pt;color:${NOTE};margin-top:.6mm}
.theme-club .m-by{margin-inline-end:5mm}
.theme-club .m-by i{font-style:italic}
.theme-club .m-by b{font-weight:400;color:${INK}}
.theme-club .m-vote{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 4.4mm;margin-top:1.2mm;font-size:9.6pt}
.theme-club .m-result{font-variant:small-caps;font-weight:700;letter-spacing:.1em;color:${NAVY};font-size:10.6pt}
.theme-club .m-r-lost .m-result{color:#8b2a24}
.theme-club .m-n i{font-style:italic;color:${NOTE};margin-inline-end:1.2mm}
.theme-club .m-n b{font-weight:700}
.theme-club .m-bar{display:none}
.theme-club .m-ref{order:3;margin-inline-start:auto;font-family:${CINZEL};font-size:7.4pt;font-weight:600;letter-spacing:.1em;color:${GOLD}}
.theme-club .m-decs li,.theme-club .m-acts li{display:flex;flex-wrap:wrap;align-items:baseline;margin-top:2.8mm;padding-top:2mm;border-top:1px solid rgba(169,133,50,.45)}
.theme-club .m-decs .m-tag{order:1;color:${NAVY}}
.theme-club .m-dec-t{order:2;font-weight:700;flex:1 1 60%}
.theme-club .m-acts .m-tag{order:1}
.theme-club .m-act-t{order:2;flex:1 1 60%}
.theme-club .m-act-who{order:4;flex-basis:100%;font-size:9.4pt;font-style:italic;color:${NOTE}}
.theme-club .m-owner{font-style:normal;font-weight:700;color:${INK}}
.theme-club .m-act-who .m-due::before{content:", "}
.theme-club .m-missing{color:#a3281f;font-weight:400;font-style:italic}
.theme-club .m-reg{margin-top:10mm}
.theme-club .m-reg h2{font-family:${CINZEL};font-size:10pt;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:${NAVY};padding-bottom:1.8mm;margin-bottom:3mm;border-bottom:2px solid ${NAVY};position:relative}
.theme-club .m-reg h2::after{content:"";position:absolute;inset-inline-start:0;bottom:-3.6px;width:18mm;height:1.5px;background:${GOLD}}
.theme-club .m-table{font-size:9.6pt}
.theme-club .m-table th{background:${NAVY};color:${CREAM};font-family:${CINZEL};font-size:6.8pt;font-weight:600;letter-spacing:.18em;text-transform:uppercase;padding:1.9mm 2.4mm}
.theme-club .m-table td{padding:2.2mm 2.4mm;vertical-align:top;border-bottom:1px solid ${RULE}}
.theme-club .m-table .c-ref{width:13mm}
.theme-club .m-table .c-item{width:15mm;text-align:center}
.theme-club .m-table .c-owner{width:31mm}
.theme-club .m-table .c-due{width:28mm}
.theme-club .m-table .c-vote{width:33mm}
.theme-club .m-table .m-ref{margin:0}
.theme-club .m-table .m-result{font-size:10pt}
.theme-club .m-tally{display:block;font-size:8.6pt;color:${NOTE}}
.theme-club .m-close{margin-top:11mm;padding-top:5mm;border-top:2px solid ${NAVY}}
.theme-club .m-closed,.theme-club .m-next{font-style:italic;margin-bottom:1.6mm}
.theme-club .m-next .m-k{font-style:normal;font-family:${CINZEL};font-size:7pt;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:${NAVY};margin-inline-end:3mm}
.theme-club .m-sign{margin-top:7mm}
.theme-club .m-sign-h{font-family:${CINZEL};font-size:7.4pt;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:${GOLD}}
.theme-club .m-sigs{display:flex;gap:16mm;margin-top:2mm}
.theme-club .m-sig{flex:1;display:flex;flex-direction:column}
.theme-club .m-sigline{height:15mm;border-bottom:1px solid ${NAVY}}
.theme-club .m-signame{margin-top:1.6mm;font-weight:700;min-height:1.4em}
.theme-club .m-sigrole{font-style:italic;color:${NOTE};font-size:9.4pt}
.theme-club .m-datebox{margin-top:4.6mm;font-size:8.6pt;font-style:italic;color:${NOTE}}
.theme-club .m-datebox .m-sigline{height:7mm}
`,
};
