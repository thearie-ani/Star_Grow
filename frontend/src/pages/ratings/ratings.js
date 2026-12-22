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
    const rating = products.rating || {}, price = products.price || {};
    const options = categories.map(row => `<option value="${esc(row.category)}" ${selectedCategory === row.category ? 'selected' : ''}>${esc(row.category)}</option>`).join('');
    const categoryRows = shown.map(row => ({ Category: row.category, Products: n(row.n), 'Average stars': n(row.mean, 2), 'Middle rating': n(row.median, 2) }));
    const correlation = Number(products.correlation);
    const correlationText = !Number.isFinite(correlation) ? 'Not available' : Math.abs(correlation) < .1 ? 'Very small pattern' : Math.abs(correlation) < .3 ? 'Weak pattern' : 'Clearer pattern';

    return `${header('PRODUCT CATALOGUE', 'Ratings and prices', 'Explore the star ratings and listed prices for Sephora product listings. These ratings are the average shown for each product, not individual review scores.')}
      <div class="filters"><label class="eyebrow" for="ratingCategory">CHOOSE A PRODUCT GROUP</label><select class="select" id="ratingCategory"><option value="all" ${selectedCategory === 'all' ? 'selected' : ''}>All main groups</option>${options}</select></div>
      <div class="stat-grid">${stat('Average product rating', `${n(rating.mean, 2)} / 5`, `${n(rating.n)} products with a rating`)}${stat('Middle listed price', money(price.median), `Half of listed products cost less; half cost more`)}${stat('Do price and rating move together?', correlationText, `Across the catalogue, r = ${n(correlation, 3)}`)}</div>
      <div class="section-grid"><section class="panel"><h2 class="panel-title">How many products have each rating?</h2><p class="panel-sub">Each count is a product listing, not an individual customer review.</p>${bars(products.rating_distribution || [])}</section><section class="panel"><h2 class="panel-title">What prices are listed?</h2><p class="panel-sub">Number of product listings in each USD price range.</p>${bars(products.price_distribution || [])}</section></div>
      <section class="panel"><h2 class="panel-title">Average rating by product group</h2><p class="panel-sub">Use the menu above to focus on one group. Ratings are out of five stars.</p>${table(categoryRows, ['Category', 'Products', 'Average stars', 'Middle rating'])}</section>
      <section class="panel"><h2 class="panel-title">Product price and rating</h2><p class="panel-sub">Each dot is one product listing. Further right means a higher price; higher means more stars. The price scale is compressed so expensive products do not hide cheaper ones.</p>${scatter(products.scatter_sample || [])}<div class="insight">The overall pattern is very small (r = ${esc(n(correlation, 3))}). This chart cannot tell us that price changes a product’s rating.</div></section>
      <div class="data-note"><strong>Remember:</strong> this page summarizes product listings. One product may have many customer reviews; those individual reviews are counted separately on the Project Results page.</div>`;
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
