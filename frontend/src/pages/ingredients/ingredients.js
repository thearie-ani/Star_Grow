/* Ingredient Insights page. Uses the API's recorded token and product-count summaries. */
(function (global) {
  'use strict';

  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const n = (value, digits = 0) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const empty = message => `<div class="empty">${esc(message)}</div>`;
  const header = () => `<div class="page-head"><div class="eyebrow">GLOBAL COSMETICS</div><h1 class="title">Ingredients in product lists</h1><p class="subtitle">See which ingredient names appear most often in skin-care lists we could read, and how many ingredients products list.</p></div>`;

  function bars(items, labelKey, valueKey, formatter = item => n(item[valueKey])) {
    if (!items?.length) return empty('No eligible values were returned for this chart.');
    const maximum = Math.max(...items.map(item => Number(item[valueKey]) || 0), 1);
    return `<div role="list" style="display:grid;gap:10px;margin-top:15px">${items.map(item => {
      const width = Math.max(0, Math.min(100, (Number(item[valueKey]) || 0) / maximum * 100));
      return `<div role="listitem" style="display:grid;grid-template-columns:minmax(88px,160px) minmax(30px,1fr) auto;align-items:center;gap:9px;font-size:10px"><span>${esc(item[labelKey])}</span><span style="height:8px;background:var(--line,#e8e0d4);border-radius:8px;overflow:hidden"><span style="display:block;height:100%;width:${width.toFixed(1)}%;background:var(--sage,#a6ad91)"></span></span><strong>${esc(formatter(item))}</strong></div>`;
    }).join('')}</div>`;
  }

  function summaryTable(summary) {
    if (!summary || !Number(summary.n)) return empty('No recorded ingredient-count values are available for this group.');
    const rows = [
      { Measure: 'Valid product records', Value: n(summary.n) },
      { Measure: 'Mean listed count', Value: n(summary.mean, 1) },
      { Measure: 'Median listed count', Value: n(summary.median, 1) },
      { Measure: 'Standard deviation', Value: n(summary.sd, 1) },
      { Measure: 'Middle 50% (Q1 to Q3)', Value: `${n(summary.q1, 1)} to ${n(summary.q3, 1)}` },
      { Measure: 'Minimum to maximum', Value: `${n(summary.min, 1)} to ${n(summary.max, 1)}` },
    ];
    return `<div class="table-wrap"><table class="data-table"><thead><tr><th>Summary</th><th>Value</th></tr></thead><tbody>${rows.map(row => `<tr><td>${row.Measure}</td><td>${row.Value}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function render({ data, category = 'all', search = '', results = null, loading = false, error = null } = {}) {
    if (loading) return `<div class="loading"><span class="spinner"></span>Counting ingredient names…</div>`;
    if (error) return empty(`Ingredient results could not be loaded: ${error}`);
    if (!data) return empty('Ingredient analysis is unavailable. Check that the local API is running.');
    const skincare = category === 'skincare';
    const rankedSource = skincare ? data.skincare_top : data.top;
    const source = results?.items || rankedSource;
    const denominator = results?.eligible_records ?? (skincare ? data.skincare_valid_products : data.valid_products);
    const summary = skincare ? data.skincare_ingredient_count_summary : data.ingredient_count_summary;
    const distribution = skincare ? data.skincare_ingredient_count_distribution : data.ingredient_count_distribution;
    const query = String(search || '').trim().toLocaleLowerCase();
    const filtered = (source || []).filter(item => String(item.name || '').toLocaleLowerCase().includes(query)).slice(0, 20);
    if (!Number(denominator)) return `${header()}${empty(skincare ? 'No eligible skin-care ingredient text was returned by the API.' : 'No eligible ingredient text was returned by the API.')}`;

    const select = `<label class="eyebrow" for="ingredientScope">PRODUCT GROUP</label><select class="select" id="ingredientScope"><option value="all" ${!skincare ? 'selected' : ''}>All product groups</option><option value="skincare" ${skincare ? 'selected' : ''}>Skin care</option></select><label class="eyebrow" for="ingredientSearch">SEARCH INGREDIENTS</label><input class="search" id="ingredientSearch" type="search" value="${esc(search)}" placeholder="Type an ingredient name…"/>`;
    return `${header()}<div class="filters" style="flex-wrap:wrap;margin-bottom:16px">${select}</div>
      <div class="stat-grid"><article class="stat-card"><div class="stat-label">Lists we could read</div><div class="stat-value">${n(denominator)}</div><div class="stat-note">Blank lists are not counted as zero</div></article><article class="stat-card"><div class="stat-label">${query ? 'First matching ingredient name' : 'Most common ingredient name'}</div><div class="stat-value">${esc((query ? source : rankedSource)?.[0]?.name || '—')}</div><div class="stat-note">Counted once in each product list</div></article><article class="stat-card"><div class="stat-label">Middle number listed</div><div class="stat-value">${n(summary?.median, 1)}</div><div class="stat-note">${n(summary?.n)} products with a numeric count</div></article><article class="stat-card"><div class="stat-label">Average number listed</div><div class="stat-value">${n(summary?.mean, 1)}</div><div class="stat-note">A count, not the amount in a product</div></article></div>
      <div class="section-grid"><section class="panel"><h2 class="panel-title">${query ? 'Matching ingredient names' : 'Most common ingredient names'}</h2><p class="panel-sub">Number of product lists that include each ingredient. Percentages use only lists we could read.</p>${filtered.length ? bars(filtered, 'name', 'count', item => `${n(item.count)} · ${n(item.pct, 1)}%`) : empty('No ingredient names match this search.')}</section><section class="panel"><h2 class="panel-title">How many ingredients are listed?</h2><p class="panel-sub">Counts recorded by the dataset for ${skincare ? 'skin-care products' : 'all product groups'}.</p>${bars(distribution, 'name', 'count')}</section></div>
      <div class="section-grid"><section class="panel"><h2 class="panel-title">Product-group distribution</h2><p class="panel-sub">Category counts from the Global Cosmetics records.</p>${bars(data.categories || [], 'category', 'count')}</section><section class="panel"><h2 class="panel-title">Ingredient-count summary</h2><p class="panel-sub">Only numeric values in the recorded ingredient_count field.</p>${summaryTable(summary)}</section></div>
      <div class="data-note"><strong>How to read this:</strong> a higher count means the name was listed in more product records we could read. Blank text means no list was recorded. Similar names are not combined. A frequent ingredient is not necessarily effective, and this dataset does not say how much of it a product contains.</div>`;
  }

  function bind(root, onChange) {
    const notify = () => onChange?.({ category: root?.querySelector('#ingredientScope')?.value || 'all', search: root?.querySelector('#ingredientSearch')?.value || '' });
    root?.querySelector('#ingredientScope')?.addEventListener('change', notify);
    root?.querySelector('#ingredientSearch')?.addEventListener('change', notify);
  }

  async function load() {
    if (!global.GlowGrowApi) throw new Error('The shared Glow & Grow API client has not loaded.');
    return global.GlowGrowApi.ingredients();
  }

  global.GlowGrowIngredientsPage = Object.freeze({ load, render, bind });
})(window);
