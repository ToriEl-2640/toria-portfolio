import { html, raw } from '../lib/html.mjs';

/** Three overlapping rings: finance, research, technology. */
export function venn() {
  return raw(`<svg class="venn" viewBox="0 0 440 440" role="img" aria-labelledby="venn-t">
  <title id="venn-t">Three overlapping circles labelled Finance, Research and Technology, meeting at a shared centre</title>
  <g fill="none" stroke-width="1.4">
    <circle class="venn__ring venn__ring--gold" cx="220" cy="168" r="108"/>
    <circle class="venn__ring venn__ring--teal" cx="156" cy="274" r="108"/>
    <circle class="venn__ring venn__ring--ink" cx="284" cy="274" r="108"/>
  </g>
  <g class="venn__fills">
    <circle cx="220" cy="168" r="108" class="venn__fill venn__fill--gold"/>
    <circle cx="156" cy="274" r="108" class="venn__fill venn__fill--teal"/>
    <circle cx="284" cy="274" r="108" class="venn__fill venn__fill--ink"/>
  </g>
  <circle cx="220" cy="238" r="5" class="venn__core"/>
  <g class="venn__labels" text-anchor="middle">
    <text x="220" y="38">FINANCE</text>
    <text x="86" y="414">RESEARCH</text>
    <text x="354" y="414">TECHNOLOGY</text>
  </g>
</svg>`);
}

export function portrait(ctx) {
  const { site, link } = ctx;
  if (site.portrait) {
    return html`<figure class="portrait"><img src="${link(site.portrait)}" alt="Portrait of ${site.name}" width="640" height="800" fetchpriority="high"></figure>`;
  }
  return html`<figure class="portrait portrait--placeholder">
    <div class="portrait__frame" role="img" aria-label="Portrait placeholder showing the monogram ${site.monogram}">
      <span class="portrait__mono" aria-hidden="true">${site.monogram}</span>
    </div>
    ${site.showPlaceholders ? html`<figcaption>Portrait placeholder. Add <code>portrait</code> in <code>content/site.json</code>.</figcaption>` : ''}
  </figure>`;
}

// Illustrative mockups for projects without screenshots. Deliberately abstract:
// no fake data, charts, UI or results are depicted.
const frame = (label, inner) => raw(`<svg class="mockup" viewBox="0 0 640 400" role="img" aria-label="${label}">${inner}</svg>`);
const lines = (x, y, w, n, gap = 14) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${i === n - 1 ? w * 0.6 : w}" height="4" rx="2" class="m-line"/>`).join('');

export function mockup(kind) {
  switch (kind) {
    case 'thesis':
      return frame('Illustrative thesis cover with an abstract network of nodes. Not an excerpt from the thesis.', `
        <rect width="640" height="400" class="m-bg"/>
        <rect x="170" y="36" width="300" height="328" rx="4" class="m-paper"/>
        <rect x="170" y="36" width="10" height="328" class="m-spine"/>
        <text x="200" y="86" class="m-kicker">MSc THESIS · UNIVERSITY OF NICOSIA</text>
        <text x="200" y="130" class="m-title">Assessing the</text>
        <text x="200" y="158" class="m-title">Ecological Impact</text>
        <text x="200" y="186" class="m-title">of DeFi</text>
        <g class="m-net" fill="none" stroke-width="1"><path d="M215 300 L270 262 L330 296 L392 250 L440 292 M270 262 L330 232 L392 250 M330 232 L330 296"/></g>
        <g class="m-node"><circle cx="215" cy="300" r="4"/><circle cx="270" cy="262" r="4"/><circle cx="330" cy="296" r="4"/><circle cx="392" cy="250" r="4"/><circle cx="440" cy="292" r="4"/><circle cx="330" cy="232" r="4"/></g>
        <text x="200" y="344" class="m-kicker">ILLUSTRATIVE COVER</text>`);
    case 'savo':
      return frame('Illustrative concept card for Savo Foods showing a simple jar outline', `
        <rect width="640" height="400" class="m-bg"/>
        <rect x="90" y="60" width="460" height="280" rx="6" class="m-paper"/>
        <g class="m-jar" fill="none" stroke-width="2"><rect x="150" y="150" width="110" height="140" rx="14"/><rect x="162" y="124" width="86" height="26" rx="5"/><path d="M150 205h110"/></g>
        <text x="300" y="150" class="m-kicker">VENTURE CONCEPT</text>
        <text x="300" y="192" class="m-title">Savo Foods</text>
        ${lines(300, 214, 200, 3)}
        <text x="300" y="300" class="m-kicker">STONE-FREE CRAYFISH POWDER</text>
        <text x="300" y="320" class="m-kicker">SEAFOOD SEASONING</text>
        <text x="110" y="330" class="m-kicker">CONCEPT ILLUSTRATION</text>`);
    case 'education':
      return frame('Illustrative stack of document and community cards. Not real content.', `
        <rect width="640" height="400" class="m-bg"/>
        <rect x="130" y="70" width="260" height="250" rx="6" class="m-paper m-paper--back"/>
        <rect x="170" y="52" width="260" height="250" rx="6" class="m-paper m-paper--mid"/>
        <rect x="210" y="86" width="260" height="250" rx="6" class="m-paper"/>
        <text x="236" y="126" class="m-kicker">DOCUMENTATION</text>
        <rect x="236" y="144" width="150" height="9" rx="3" class="m-bar"/>
        ${lines(236, 176, 200, 5)}
        <g class="m-node"><circle cx="250" cy="280" r="10"/><circle cx="282" cy="280" r="10" class="m-node--alt"/><circle cx="314" cy="280" r="10"/></g>
        <text x="236" y="322" class="m-kicker">ILLUSTRATIVE</text>`);
    default:
      return frame('Illustrative grid of small product tiles', `
        <rect width="640" height="400" class="m-bg"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="${110 + (i % 2) * 220}" y="${60 + Math.floor(i / 2) * 140}" width="200" height="120" rx="6" class="m-paper"/>
        <rect x="${126 + (i % 2) * 220}" y="${78 + Math.floor(i / 2) * 140}" width="${60 + i * 14}" height="8" rx="3" class="m-bar"/>${lines(126 + (i % 2) * 220, 104 + Math.floor(i / 2) * 140, 160, 3)}`).join('')}
        <text x="110" y="378" class="m-kicker">ILLUSTRATIVE</text>`);
  }
}

/** Soft abstract artwork band shown under the hero. Decorative only (aria-hidden by its wrapper). */
export function artBand() {
  const plus = (x, y, c) => `<path class="art__stroke art__${c}" d="M${x - 7} ${y}h14M${x} ${y - 7}v14"/>`;
  return raw(`<svg class="art" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMid slice" focusable="false">
  <defs><pattern id="art-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" class="art__fill art__ink"/></pattern></defs>
  <g class="art__drift art__drift--a">
    <circle cx="170" cy="210" r="150" class="art__fill art__gold art__soft"/>
    <circle cx="250" cy="150" r="96" class="art__fill art__clay art__soft"/>
    <path class="art__fill art__teal art__soft" d="M360 360V250a62 62 0 0 1 124 0v110z"/>
    <path class="art__fill art__gold art__soft" d="M500 360V292a44 44 0 0 1 88 0v68z"/>
  </g>
  <path class="art__fill art__sage art__soft" d="M0 262C190 196 392 336 640 262S1056 176 1440 270V360H0z"/>
  <path class="art__stroke art__teal" fill="none" d="M0 282C200 224 400 346 650 282S1060 206 1440 292"/>
  <path class="art__stroke art__clay" fill="none" d="M0 306C220 258 430 360 670 306S1080 238 1440 316" stroke-dasharray="2 9"/>
  <g class="art__drift art__drift--b">
    <circle cx="1150" cy="150" r="170" class="art__fill art__teal art__soft"/>
    <circle cx="1150" cy="150" r="120" fill="none" class="art__stroke art__teal"/>
    <circle cx="1150" cy="150" r="70" fill="none" class="art__stroke art__gold"/>
    <circle cx="1020" cy="250" r="64" class="art__fill art__clay art__soft"/>
    <path class="art__fill art__gold art__soft" d="M1290 360a90 90 0 0 1 90-90v90z"/>
  </g>
  <rect x="690" y="46" width="170" height="110" fill="url(#art-dots)" opacity=".5"/>
  <path class="art__stroke art__clay" fill="none" stroke-linecap="round" d="M610 90q18-26 36 0t36 0 36 0 36 0"/>
  ${plus(640, 200, 'teal')}${plus(930, 60, 'gold')}${plus(80, 70, 'clay')}${plus(1380, 70, 'teal')}${plus(780, 300, 'gold')}
  <circle cx="560" cy="60" r="7" class="art__fill art__clay"/><circle cx="960" cy="320" r="5" class="art__fill art__teal"/><circle cx="1300" cy="230" r="6" class="art__fill art__gold"/>
</svg>`);
}
