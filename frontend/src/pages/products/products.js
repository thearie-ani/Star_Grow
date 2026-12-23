/* Product explorer built only from fields recorded in product_info.csv. */
(function (global) {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (value, digits = 0) => value == null || !Number.isFinite(Number(value)) ? 'Not recorded' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const cash = value => value == null || !Number.isFinite(Number(value)) ? 'Price not recorded' : `$${Number(value).toFixed(2)}`;
  const ingredients = value => String(value || '').split(/[,;]/).map(x => x.trim()).filter(Boolean);

  function productCard(item, compared) {
    const list = ingredients(item.ingredients);
    return `<article class="product-card">
      <div class="product-card-art" aria-hidden="true"><span>${esc((item.product_name || 'S').trim().slice(0, 1).toUpperCase())}</span><i>GLOW & GROW</i></div>
      <div class="product-card-body"><div class="product-brand">${esc(item.brand_name || 'Brand not recorded')}</div>
      <h2>${esc(item.product_name || 'Product name not recorded')}</h2>
      <div class="product-category">${esc(item.secondary_category || 'Category not recorded')}</div>
      <div class="product-metrics"><strong>${cash(item.price_usd)}</strong><span>${item.rating == null ? 'Rating not recorded' : `★ ${n(item.rating, 2)}`}</span></div>
      <p class="ingredient-preview">${list.length ? `${list.slice(0, 5).map(esc).join(' · ')}${list.length > 5 ? ` · +${list.length - 5} more` : ''}` : 'Ingredient list not recorded'}</p>
      <div class="product-actions"><button class="btn btn-outline" type="button" data-compare="${esc(item.product_id)}">${compared ? 'Added to compare' : 'Add to compare'}</button><button class="text-button" type="button" data-detail="${esc(item.product_id)}">Product data ↗</button></div></div>
    </article>`;
  }

  function render({ result, filters, compareIds = [], loading = false, error = null, detail = null } = {}) {
    const data = result || { items: [], total: 0, page: 1, page_size: 12, categories: [] };
    const f = filters || {};
    const categoryOptions = (data.categories || []).map(x => `<option value="${esc(x)}" ${f.category === x ? 'selected' : ''}>${esc(x)}</option>`).join('');
    const cards = loading ? '<div class="empty">Loading catalogue records…</div>' : error ? `<div class="empty">${esc(error)}</div>` : data.items.length ? data.items.map(item => productCard(item, compareIds.includes(String(item.product_id)))).join('') : '<div class="empty">No products match these filters. Try a broader search.</div>';
    const pages = Math.max(1, Math.ceil((data.total || 0) / (data.page_size || 12)));
    const detailPanel = detail ? `<section class="panel product-detail-panel"><button class="text-button" type="button" data-close-detail>Close ×</button><div class="eyebrow">RECORDED CATALOGUE FIELDS</div><h2 class="panel-title">${esc(detail.product_name)}</h2><p class="panel-sub">${esc(detail.brand_name || 'Brand not recorded')} · ${esc(detail.secondary_category || 'Category not recorded')}</p><div class="detail-facts"><div><span>Listed price</span><b>${cash(detail.price_usd)}</b></div><div><span>Catalogue rating</span><b>${detail.rating == null ? 'Not recorded' : `★ ${n(detail.rating, 2)} / 5`}</b></div><div><span>Catalogue reviews field</span><b>${n(detail.reviews)}</b></div><div><span>Size</span><b>${esc(detail.size || 'Not recorded')}</b></div></div><h3>Ingredient text</h3><p class="ingredient-full">${esc(detail.ingredients || 'No ingredient text recorded for this catalogue item.')}</p><p class="plain-small">This is the source catalogue text. It is not a safety or effectiveness assessment.</p></section>` : '';
    return `<div class="page-head"><div class="eyebrow">SEPHORA PRODUCT CATALOGUE</div><h1 class="title">Explore skincare</h1><p class="subtitle">Search and compare recorded product names, categories, listed prices, ratings, and ingredient text. Missing fields are labelled as unrecorded.</p></div>
      <form id="productFilters" class="catalogue-filters"><label class="search-wrap"><span>Search products, brands, or ingredient text</span><input id="productSearch" class="search" type="search" value="${esc(f.search || '')}" placeholder="Try a name or ingredient" /></label><label><span>Product group</span><select id="productCategory" class="select"><option value="">All skincare groups</option>${categoryOptions}</select></label><label><span>Minimum rating</span><select id="productMinRating" class="select"><option value="">Any rating</option>${[3, 3.5, 4, 4.5].map(x => `<option value="${x}" ${Number(f.min_rating) === x ? 'selected' : ''}>${x}+ stars</option>`).join('')}</select></label><label><span>Minimum price · USD</span><input id="productMinPrice" class="search" type="number" min="0" step="1" value="${esc(f.min_price || '')}" placeholder="Any" /></label><label><span>Maximum price · USD</span><input id="productMaxPrice" class="search" type="number" min="0" step="1" value="${esc(f.max_price || '')}" placeholder="Any" /></label><label><span>Sort by</span><select id="productSort" class="select"><option value="popular" ${f.sort === 'popular' ? 'selected' : ''}>Most loved</option><option value="rating" ${f.sort === 'rating' ? 'selected' : ''}>Highest rating</option><option value="price_low" ${f.sort === 'price_low' ? 'selected' : ''}>Price: low to high</option><option value="price_high" ${f.sort === 'price_high' ? 'selected' : ''}>Price: high to low</option><option value="name" ${f.sort === 'name' ? 'selected' : ''}>Name</option></select></label><button class="btn" type="submit">Apply filters</button></form>
      <div class="catalogue-toolbar"><span>${n(data.total)} matching product records</span><button class="text-button" data-go="compare" type="button">Compare list · ${compareIds.length} / 3 ↗</button></div>
      ${detailPanel}<section class="product-grid">${cards}</section>
      ${pages > 1 ? `<div class="pagination"><button class="btn btn-outline" type="button" data-product-page="${Math.max(1, data.page - 1)}" ${data.page <= 1 ? 'disabled' : ''}>Previous</button><span>Page ${data.page} of ${pages}</span><button class="btn btn-outline" type="button" data-product-page="${Math.min(pages, data.page + 1)}" ${data.page >= pages ? 'disabled' : ''}>Next</button></div>` : ''}
      <div class="data-note"><strong>Data note:</strong> product photos and descriptions are not included in this source file, so the cards use a neutral visual mark and do not add invented product details.</div>`;
  }

  function bind(root, actions) {
    root.querySelector('#productFilters')?.addEventListener('submit', event => { event.preventDefault(); actions.filters({ search: root.querySelector('#productSearch').value.trim(), category: root.querySelector('#productCategory').value, min_rating: root.querySelector('#productMinRating').value, min_price: root.querySelector('#productMinPrice').value, max_price: root.querySelector('#productMaxPrice').value, sort: root.querySelector('#productSort').value, page: 1 }); });
    root.querySelectorAll('[data-product-page]').forEach(button => button.addEventListener('click', () => actions.page(Number(button.dataset.productPage))));
    root.querySelectorAll('[data-compare]').forEach(button => button.addEventListener('click', () => actions.compare(button.dataset.compare)));
    root.querySelectorAll('[data-detail]').forEach(button => button.addEventListener('click', () => actions.detail(button.dataset.detail)));
    root.querySelector('[data-close-detail]')?.addEventListener('click', actions.closeDetail);
  }
  global.GlowGrowProductsPage = Object.freeze({ render, bind });
})(window);
