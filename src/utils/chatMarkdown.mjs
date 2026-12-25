export function cleanEntities(input) {
  return input.replace(/\\([*_\[\]()])/g, '$1').replace(/&#x20;|&#32;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'");
}

export function safeHref(value) {
  const candidate = cleanEntities(value.trim());
  try {
    const url = new URL(candidate);
    if (['https:', 'http:'].includes(url.protocol) && url.hostname && !url.username && !url.password) return url.href;
  } catch { /* mailto and invalid values are checked below */ }
  if (/^mailto:/i.test(candidate)) {
    const address = candidate.slice(7).split(/[?#]/, 1)[0];
    if (/^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,.]+$/.test(address)) return `mailto:${address}`;
  }
  if (/^tel:/i.test(candidate)) {
    const phone = candidate.slice(4).trim();
    if (/^\+?[0-9][0-9\s()-]{5,20}$/.test(phone)) return `tel:${phone.replace(/[^\d+]/g, '')}`;
  }
  return null;
}

const KNOWN_HOSTS = [
  { match: (host) => host === 'portfolio-v1-five-pi.vercel.app', label: 'Portfolio' },
  { match: (host) => host === 'github.com' || host.endsWith('.github.com'), label: 'GitHub' },
  { match: (host) => host === 'linkedin.com' || host.endsWith('.linkedin.com'), label: 'LinkedIn' },
  { match: (host) => host === 'wa.me' || host === 'api.whatsapp.com' || host === 'whatsapp.com' || host.endsWith('.whatsapp.com'), label: 'WhatsApp' }
];

export function formatLinkLabel(safeUrl) {
  if (!safeUrl) return '';
  if (/^mailto:/i.test(safeUrl)) return safeUrl.slice(7);
  try {
    const host = new URL(safeUrl).hostname.replace(/^www\./i, '').toLowerCase();
    const known = KNOWN_HOSTS.find((entry) => entry.match(host));
    return known ? known.label : host;
  } catch {
    return safeUrl;
  }
}

export function normalizeMarkdownLinks(source) {
  if (typeof source !== 'string') return '';
  return source
    .replace(
      /(?:\*\*)?(Portfolio|GitHub|LinkedIn|WhatsApp)\s*[:—-]\s*(?:\*\*)?\s*(https?:\/\/[^\s)<>]+)/gi,
      (match, prefix, url) => {
        const href = safeHref(url);
        if (!href) return match;
        const label = formatLinkLabel(href);
        if (label.toLowerCase() === prefix.toLowerCase()) {
          return `[${label}](${href})`;
        }
        return match;
      }
    )
    .replace(
      /(?:\*\*)?(Portfolio|GitHub|LinkedIn|WhatsApp)\s*[:—-]\s*(?:\*\*)?\s*\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi,
      (match, prefix, text, url) => {
        const href = safeHref(url);
        if (!href) return match;
        const label = formatLinkLabel(href);
        const cleanText = text.trim();
        if (cleanText.toLowerCase() === prefix.toLowerCase() || /^https?:\/\//i.test(cleanText)) {
          return `[${label}](${href})`;
        }
        return match;
      }
    );
}
