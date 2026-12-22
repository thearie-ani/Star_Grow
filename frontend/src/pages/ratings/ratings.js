/* Rating & Price page. Uses only the shared API result shapes and design tokens. */
(function (global) {
  'use strict';

  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const n = (value, digits = 0) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const money = value => value == null || !Number.isFinite(Number(value)) ? '—' : `$${Number(value).toFixed(2)}`;
  const p = value => value == null || !Number.isFinite(Number(value)) ? 'not available' : Number(value) < .001 ? '< .001' : Number(value).toFixed(3);
  const header = (kicker, title, subtitle) => `<div class="page-head"><div class="eyebrow">${kicker}</div><h1 class="title">${title}</h1><p class="subtitle">${subtitle}</p></div>`;
  const empty = message => `<div class="empty">${esc(message)}</div>`;
  const stat = (label, value, note) => `<article class="stat-card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></article>`;

  function table(rows, columns) {
    if (!rows?.length) return empty('No values are available for this comparison.');
    const keys = columns || Object.keys(rows[0]);
    return `<div class="table-wrap"><table class="data-table"><thead><tr>${keys.map(key => `<th>${esc(key)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${keys.map(key => `<td>${esc(row[key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function bars(items, labelKey = 'name', valueKey = 'count', format = n) {
    if (!items?.length) return empty('The API returned no values for this chart.');
    const max = Math.max(...items.map(item => Number(item[valueKey]) || 0), 1);
    return `<div class="page-bars" role="list" style="display:grid;gap:10px;margin-top:14px">${items.map(item => {
      const width = Math.max(0, Math.min(100, (Number(item[valueKey]) || 0) / max * 100));
      return `<div class="page-bar-row" role="listitem" style="display:grid;grid-template-columns:minmax(72px,150px) minmax(30px,1fr) auto;gap:8px;align-items:center;font-size:10px"><span class="page-bar-label">${esc(item[labelKey])}</span><span class="page-bar-track" style="height:8px;background:var(--line,#e8e0d4);border-radius:8px;overflow:hidden"><span class="page-bar-fill" style="display:block;height:100%;width:${width.toFixed(1)}%;background:var(--sage,#a6ad91)"></span></span><strong>${esc(format(item[valueKey]))}</strong></div>`;
    }).join('')}</div>`;
  }

  function scatter(points) {
    if (!points?.length) return empty('No complete price and rating pairs are available.');
    const width = 640, height = 290, left = 48, right = 18, top = 15, bottom = 38, maxPrice = Math.max(200, ...points.map(row => Number(row.price) || 0));
    const x = price => left + (width - left - right) * Math.log1p(Math.max(0, price)) / Math.log1p(maxPrice);
    const y = rating => top + (height - top - bottom) * (5 - Number(rating)) / 4;
    const dots = points.map(row => `<circle cx="${x(row.price).toFixed(1)}" cy="${y(row.rating).toFixed(1)}" r="3" fill="var(--green, #35483a)" fill-opacity=".48"><title>${esc(money(row.price))} · rating ${esc(n(row.rating, 2))}</title></circle>`).join('');
    const guides = [1, 2, 3, 4, 5].map(value => {
      const yy = y(value);
      return `<line x1="${left}" x2="${width - right}" y1="${yy}" y2="${yy}" stroke="var(--line, #e8e0d4)"/><text x="${left - 10}" y="${yy + 3}" text-anchor="end">${value}</text>`;
    }).join('');
    return `<div class="rating-scatter"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Product price against catalogue rating" style="display:block;width:100%;height:auto;max-height:300px;overflow:visible;font:10px var(--sans,Arial,sans-serif);fill:var(--muted,#827a6d)">${guides}${dots}<text x="${left}" y="${height - 8}">$0</text><text x="${width - right}" y="${height - 8}" text-anchor="end">${esc(money(maxPrice))}</text></svg></div>`;
  }

  function render({ overview, analysis, selectedCategory = 'all', loading = false, error = null } = {}) {
    if (loading) return `<div class="loading"><span class="spinner"></span>Loading catalogue results…</div>`;
    if (error) return empty(`Rating and price results could not be loaded: ${error}`);
    const products = overview?.products;
    if (!products) return empty('Rating and price results are unavailable. Check that the local API is running and the product catalogue is present.');

    const categories = products.categories || [];
    const shown = selectedCategory === 'all' ? categories : categories.filter(row => row.category === selectedCategory);
    const rating = products.rating || {}, price = products.price || {}, relation = analysis?.price_rating;
    const options = categories.map(row => `<option value="${esc(row.category)}" ${selectedCategory === row.category ? 'selected' : ''}>${esc(row.category)}</option>`).join('');
    const categoryRows = shown.map(row => ({ Category: row.category, Products: n(row.n), 'Mean rating': n(row.mean, 3), 'Median rating': n(row.median, 3) }));
    const pairCount = relation?.n ?? products.correlation_n;

    return `${header('CATALOGUE ANALYSIS', 'Rating & price', 'Compare listed product ratings and prices in the Sephora catalogue. Product catalogue records and individual review rows are separate units.')}
      <div class="filters"><label class="eyebrow" for="ratingCategory">CATEGORY</label><select class="select" id="ratingCategory"><option value="all" ${selectedCategory === 'all' ? 'selected' : ''}>All leading categories</option>${options}</select></div>
      <div class="stat-grid">${stat('Mean catalogue rating', n(rating.mean, 2), `${n(rating.n)} product records with ratings`)}${stat('Median listed price', money(price.median), `${n(price.n)} product records with prices`)}${stat('Price–rating Pearson r', n(relation?.pearson_r ?? products.correlation, 3), `${n(pairCount)} complete product pairs`)}${stat('Spearman rank ρ', n(relation?.spearman_rho, 3), 'Monotonic association')}</div>
      <div class="section-grid"><section class="panel"><h2 class="panel-title">Catalogue rating distribution</h2><p class="panel-sub">Product records, not customer review rows.</p>${bars(products.rating_distribution || [])}</section><section class="panel"><h2 class="panel-title">Listed price distribution</h2><p class="panel-sub">USD bands from the product catalogue.</p>${bars(products.price_distribution || [])}</section></div>
      <section class="panel"><h2 class="panel-title">Category comparison</h2><p class="panel-sub">Select a category above to focus the table. Means and medians are product-level catalogue values.</p>${table(categoryRows, ['Category', 'Products', 'Mean rating', 'Median rating'])}</section>
      <section class="panel"><h2 class="panel-title">Price and catalogue rating</h2><p class="panel-sub">Each dot is a sampled complete product pair from the API. The horizontal position uses a logarithmic price scale so lower prices remain visible.</p>${scatter(products.scatter_sample || [])}<div class="insight">Pearson r = ${esc(n(relation?.pearson_r ?? products.correlation, 3))}, 95% Fisher interval ${esc(relation?.pearson_ci95_fisher?.map(value => n(value, 3)).join(' to ') || 'not available')}, p ${esc(p(relation?.pearson_p))}. Spearman ρ = ${esc(n(relation?.spearman_rho, 3))}, p ${esc(p(relation?.spearman_p))}. Correlation describes association; it does not show that price changes ratings.</div></section>
      <div class="data-note"><strong>How to read this page:</strong> catalogue ratings summarize product records. Reviews repeat products and are summarized separately in the Statistical Lab. Product variations can also repeat identifiers.</div>`;
  }

  function bind(root, onCategoryChange) {
    root?.querySelector('#ratingCategory')?.addEventListener('change', event => onCategoryChange?.(event.target.value));
  }

  async function load() {
    if (!global.GlowGrowApi) throw new Error('The shared Glow & Grow API client has not loaded.');
    const [overview, analysis] = await Promise.all([global.GlowGrowApi.overview(), global.GlowGrowApi.statistics()]);
    return { overview, analysis };
  }

  global.GlowGrowRatingsPage = Object.freeze({ load, render, bind });
})(window);
