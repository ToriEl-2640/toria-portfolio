import { html, raw, esc } from './html.mjs';
import { header, footer } from '../components/chrome.mjs';

export function makeCtx(content, pagePath, isHome) {
  const { site } = content;
  const base = site.basePath.endsWith('/') ? site.basePath : site.basePath + '/';
  const link = (href) => {
    if (/^(https?:|mailto:|tel:)/.test(href)) return href;
    if (href.startsWith('#')) return isHome ? href : base + href;
    return base + href.replace(/^\//, '');
  };
  const abs = (p) => site.siteUrl + base + p.replace(/^\//, '');
  return { content, site, base, link, abs, isHome, pagePath };
}

/** Wrap a page body in the shared document shell with SEO metadata. */
export function page(ctx, { title, description, path: pagePath, body, jsonLd, ogType = 'website', scripts = true }) {
  const { site, link, abs } = ctx;
  const endpoint = site.contact.formEndpoint ? new URL(site.contact.formEndpoint).origin : '';
  const csp = `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' ${endpoint}; form-action 'self' ${endpoint}; base-uri 'self'; object-src 'none'`.replace(/\s+;/g, ';');
  const canonical = abs(pagePath);
  const theme = site.theme || 'sunrise';
  const themeColor = { sunrise: '#12263a', bloom: '#2a1b3d', emerald: '#0f2b25', tangerine: '#2b1a3a', cobalt: '#0d2147', lagoon: '#07204a', splash: '#0b2d6b', slate: '#0f1f3d' }[theme] || '#12263a';
  return '<!doctype html>\n' + html`<html lang="${site.language}" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="theme-color" content="${themeColor}">
<meta name="author" content="${site.name}">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="${link('favicon.svg')}" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${site.name}: writing" href="${link('feed.xml')}">
<link rel="apple-touch-icon" href="${link('assets/img/apple-touch-icon.png')}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${site.locale}">
<meta property="og:image" content="${abs('assets/img/og-image.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${site.name}: three overlapping rings representing finance, research and technology">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${abs('assets/img/og-image.png')}">
<link rel="stylesheet" href="${link('assets/css/main.css')}">
<script src="${link('assets/js/boot.js')}"></script>
${jsonLd ? raw(`<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`) : ''}
</head>
<body class="${ctx.isHome ? 'is-home' : 'is-inner'}">
<a class="skip-link" href="#main">Skip to content</a>
${header(ctx)}
<main id="main">
${body}
</main>
${footer(ctx)}
${scripts ? html`<script src="${link('assets/js/main.js')}" defer></script>` : ''}
</body>
</html>
`.s;
}
