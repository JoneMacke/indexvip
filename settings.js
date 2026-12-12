// Only these preferences can come from the host. URLs always come from local config.
function resolveSite(site, referrer) {
  function webUrl(value, base) {
    if (!value) return;
    try {
      const url = new URL(value, base);
      if (/^https?:$/.test(url.protocol) && !url.username && !url.password) return url;
    } catch { /* Hide paths with no configured base or an invalid URL. */ }
  }
  const main = site.mainUrl ? webUrl(site.mainUrl.replace(/\/+$/, '') + '/') : undefined;
  const endpoint = webUrl(site.apiBase || 'v1', main)?.href.replace(/\/+$/, '');
  const origins = new Set(site.parentOrigins.map(url => webUrl(url)?.origin).filter(Boolean));
  if (main) origins.add(main.origin);
  if (!origins.size && !site.mainUrl && !site.parentOrigins.length) {
    const parent = webUrl(referrer);
    if (parent) origins.add(parent.origin);
  }
  return {
    endpoint, origins, feed: webUrl(site.catalogUrl, main),
    link(key) {
      const url = webUrl(site.paths[key], main);
      if (url) return {href:url.href, target:url.origin === main?.origin ? '_top' : '_blank'};
    }
  };
}

function cleanModels(rows) {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  return rows.filter(row => {
    if (typeof row?.id !== 'string' || !/^[\w][\w.:/@+-]{0,159}$/.test(row.id) || seen.has(row.id)) return false;
    if (['name','provider','icon'].some(key => row[key] != null && typeof row[key] !== 'string')) return false;
    seen.add(row.id);
    return true;
  }).slice(0, 100);
}
