// Parish: a formal council register. Centred heading over a double rule,
// Roman numeral items hung in the margin, small capitals, wine-red accents.

const INK = '#211c1a';
const WINE = '#6c1e2f';
const SOFT = '#7d726b';
const HAIR = '#d6cdc3';
const DISPLAY = '"Cormorant Garamond","EB Garamond",Garamond,"Noto Naskh Arabic",Georgia,serif';

export default {
  id: 'parish',
  label: 'Parish register',
  mood: 'Formal council register: centred heading, Roman numerals, small capitals, wine-red rules.',
  numerals: 'roman',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500', 'EB+Garamond:ital,wght@0,400;0,500;0,600;1,400', 'Noto+Naskh+Arabic:wght@400..700'],
  pageCss: (p) => `@page{@bottom-center{content:counter(page);font:500 10pt "Cormorant Garamond",Georgia,serif;color:${SOFT}}@bottom-left{content:"${p.left}";font:italic 8.5pt "EB Garamond",Georgia,serif;color:${SOFT}}}`,
  css: `
.theme-parish{font-family:"EB Garamond","Noto Naskh Arabic",Garamond,"Iowan Old Style",Georgia,serif;font-size:11pt;line-height:1.42;color:${INK};font-variant-numeric:oldstyle-nums}
.theme-parish .m-head{position:relative;text-align:center;padding-bottom:8mm;margin-bottom:8mm;border-bottom:3px double ${WINE}}
.theme-parish .m-head::after{content:"";position:absolute;left:50%;bottom:-2.3mm;width:3.4mm;height:3.4mm;background:#fff;border:1px solid ${WINE};transform:translateX(-50%) rotate(45deg)}
.theme-parish .m-org{font-family:${DISPLAY};font-size:10.5pt;font-weight:600;letter-spacing:.3em;text-transform:uppercase;color:${WINE};margin-bottom:6mm;padding-inline-start:.3em}
.theme-parish .m-title{display:block}
.theme-parish .m-word{display:block;font-family:${DISPLAY};font-weight:500;font-size:36pt;line-height:1;letter-spacing:.34em;text-transform:uppercase;padding-inline-start:.34em}
.theme-parish .m-meeting{display:block;font-style:italic;font-size:15.5pt;margin-top:3.5mm;line-height:1.2}
.theme-parish .m-status{display:inline-block;margin-top:4mm;font-variant:small-caps;letter-spacing:.14em;font-size:10.5pt;color:${WINE};border:1px solid ${WINE};padding:.6mm 4mm}
.theme-parish .m-meta{justify-content:center;gap:3mm 9mm;margin-top:7mm}
.theme-parish .m-meta div{text-align:center}
.theme-parish .m-meta dt{font-family:${DISPLAY};font-size:8pt;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${WINE}}
.theme-parish .m-meta dd{font-size:11pt;margin-top:.4mm}
.theme-parish .m-people{display:grid;grid-template-columns:1fr 1fr;gap:5mm 12mm;margin-bottom:9mm;font-size:10.5pt}
.theme-parish .m-present{grid-column:1/-1}
.theme-parish .m-list h2{font-family:${DISPLAY};font-size:8.5pt;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:${WINE};border-bottom:1px solid ${HAIR};padding-bottom:1mm;margin-bottom:1.6mm}
.theme-parish .m-count{color:${SOFT};font-weight:500;letter-spacing:0;margin-inline-start:1.5mm}
.theme-parish .m-present ul{columns:2;column-gap:12mm}
.theme-parish .m-list li{break-inside:avoid;padding:.25mm 0}
.theme-parish .m-pr{font-style:italic;color:${SOFT};margin-inline-start:2mm}
.theme-parish .m-pr::before{content:"· "}
.theme-parish .m-quorum{grid-column:1/-1;text-align:center;font-style:italic;color:${SOFT};border-top:1px solid ${HAIR};padding-top:3mm}
.theme-parish .m-quorum .m-k{font-style:normal;font-variant:small-caps;letter-spacing:.12em;color:${WINE}}
.theme-parish .m-item{position:relative;padding-inline-start:15mm;margin-top:7mm}
.theme-parish .m-no{position:absolute;inset-inline-start:0;top:-.5mm;width:13mm;font-family:${DISPLAY};font-size:17pt;font-weight:600;line-height:1;color:${WINE};font-variant-numeric:lining-nums}
.theme-parish .m-item-t{display:block;font-family:${DISPLAY};font-weight:700;font-variant:small-caps;letter-spacing:.07em;font-size:13.5pt;line-height:1.2;margin-bottom:2mm}
.theme-parish .m-disc{text-align:justify;hyphens:auto}
.theme-parish .m-motion{margin-top:3.2mm;padding:.4mm 0;padding-inline-start:4.5mm;border-inline-start:1.5px solid ${WINE}}
.theme-parish .m-tag{font-variant:small-caps;letter-spacing:.14em;color:${WINE};font-weight:600;margin-inline-end:2.5mm;font-size:10.5pt}
.theme-parish .m-motion-x{font-style:italic}
.theme-parish .m-motion-by{font-size:9.8pt;color:${SOFT};margin-top:.6mm}
.theme-parish .m-by{margin-inline-end:5mm}
.theme-parish .m-by i{font-style:italic}
.theme-parish .m-by b{font-weight:500;color:${INK}}
.theme-parish .m-vote{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 5mm;margin-top:1.2mm;font-size:10pt}
.theme-parish .m-result{font-variant:small-caps;letter-spacing:.12em;font-weight:600;color:${WINE};font-size:11pt}
.theme-parish .m-r-lost .m-result,.theme-parish .m-r-tied .m-result{color:${SOFT}}
.theme-parish .m-n i{font-style:italic;color:${SOFT};margin-inline-end:1.2mm}
.theme-parish .m-n b{font-weight:500;font-variant-numeric:lining-nums}
.theme-parish .m-bar{display:none}
.theme-parish .m-ref{order:3;margin-inline-start:auto;font-family:${DISPLAY};font-size:9pt;font-weight:700;letter-spacing:.12em;color:${WINE};font-variant-numeric:lining-nums}
.theme-parish .m-decs li,.theme-parish .m-acts li{display:flex;flex-wrap:wrap;align-items:baseline;margin-top:2.6mm;padding-inline-start:4.5mm}
.theme-parish .m-decs .m-tag{order:1}
.theme-parish .m-dec-t{order:2;font-weight:500;flex:1 1 60%}
.theme-parish .m-acts .m-tag{order:1}
.theme-parish .m-act-t{order:2;flex:1 1 60%}
.theme-parish .m-act-who{order:4;flex-basis:100%;font-style:italic;font-size:10pt;color:${SOFT};margin-top:.3mm;padding-inline-start:0}
.theme-parish .m-owner{font-weight:500;font-style:normal;color:${INK}}
.theme-parish .m-act-who .m-due::before{content:" · "}
.theme-parish .m-missing{color:#a3281f;font-style:italic;font-weight:400}
.theme-parish .m-reg{margin-top:11mm}
.theme-parish .m-reg h2{display:flex;align-items:center;gap:4mm;font-family:${DISPLAY};font-size:11pt;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:${WINE};margin-bottom:3.5mm}
.theme-parish .m-reg h2::before,.theme-parish .m-reg h2::after{content:"";flex:1;height:1px;background:${WINE};opacity:.5}
.theme-parish .m-table{font-size:10.2pt;border-top:1px solid ${WINE};border-bottom:1px solid ${WINE}}
.theme-parish .m-table th{font-family:${DISPLAY};font-size:8.3pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${WINE};padding:1.8mm 2mm;border-bottom:1px solid ${WINE}}
.theme-parish .m-table td{padding:2mm;vertical-align:top;border-bottom:1px solid ${HAIR}}
.theme-parish .m-table tr:last-child td{border-bottom:0}
.theme-parish .m-table .c-ref{width:13mm}
.theme-parish .m-table .c-item{width:17mm;text-align:center}
.theme-parish .m-table .c-owner{width:30mm}
.theme-parish .m-table .c-due{width:27mm}
.theme-parish .m-table .c-vote{width:34mm}
.theme-parish .m-table .m-ref{margin:0}
.theme-parish .m-tally{color:${SOFT};font-variant-numeric:lining-nums;font-size:9.5pt}
.theme-parish .m-close{margin-top:12mm;padding-top:6mm;border-top:3px double ${WINE}}
.theme-parish .m-closed,.theme-parish .m-next{text-align:center;font-style:italic;margin-bottom:2mm}
.theme-parish .m-next .m-k{font-style:normal;font-variant:small-caps;letter-spacing:.14em;color:${WINE};margin-inline-end:3mm}
.theme-parish .m-sign{margin-top:8mm}
.theme-parish .m-sign-h{text-align:center;font-family:${DISPLAY};font-size:8.5pt;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:${WINE}}
.theme-parish .m-sigs{display:flex;gap:18mm;margin-top:3mm}
.theme-parish .m-sig{flex:1;text-align:center;display:flex;flex-direction:column}
.theme-parish .m-sigline{height:15mm;border-bottom:1px solid ${INK}}
.theme-parish .m-signame{margin-top:1.6mm;font-weight:600;font-size:11pt;min-height:1.4em}
.theme-parish .m-sigrole{font-variant:small-caps;letter-spacing:.14em;color:${WINE};font-size:10pt}
.theme-parish .m-datebox{margin-top:5mm;font-size:9.5pt;font-style:italic;color:${SOFT}}
.theme-parish .m-datebox .m-sigline{height:8mm;margin-top:0}
`,
};
