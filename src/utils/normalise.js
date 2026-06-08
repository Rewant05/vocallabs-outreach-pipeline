function clean(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function normaliseDomain(input) {
  const raw = clean(input).toLowerCase();
  return raw
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0]
    .trim();
}

function slugFromDomain(domain) {
  return normaliseDomain(domain).split('.')[0].replace(/[^a-z0-9]/g, '');
}

function titleCase(input) {
  return clean(input)
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function uniqueBy(arr, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const key = keyFn(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

module.exports = { clean, normaliseDomain, slugFromDomain, titleCase, uniqueBy };
