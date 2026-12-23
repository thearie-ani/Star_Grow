/* Side-by-side comparison of selected catalogue fields; no product winner is computed. */
(function (global) {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const price = value => value == null || !Number.isFinite(Number(value)) ? 'Not recorded' : `$${Number(value).toFixed(2)}`;
  const rating = value => value == null || !Number.isFinite(Number(value)) ? 'Not recorded' : `★ ${Number(value).toFixed(2)} / 5`;
  const tokens = product => [...new Set(String(product?.ingredients || '').split(/[,;]/).map(x => x.trim().replace(/\s+/g, ' ').toLocaleLowerCase()).filter(Boolean))];
  const displayToken = (product, token) => tokens(product).find(x => x === token) || '';

  function render({ items = [], loading = false } = {}) {
    if (loading) return '<div class="empty">Loading saved comparisons…</div>';
    if (!items.length) return `<div class="page-head"><div class="eyebrow">PRODUCT COMPARISON</div><h1 class="title">Compare products</h1><p class="subtitle">Choose up to three products in Explore Products, then compare the fields recorded in the catalogue.</p></div><section class="empty compare-empty"><h2>Your comparison is ready when you are.</h2><p>Add two or three skincare products to review their category, listed price, catalogue rating, size, and ingredient text side by side.</p><button class="btn" type="button" data-go="products">Explore products</button></section>`;
    const ingredientUnion = [...new Set(items.flatMap(tokens))].slice(0, 30);
    const rows = [
      ['Product group', p => p.secondary_category || 'Not recorded'],
      ['Listed price', p => price(p.price_usd)],
      ['Catalogue rating', p => rating(p.rating)],
      ['Catalogue review count field', p => p.reviews == null ? 'Not recorded' : Number(p.reviews).toLocaleString('en-US')],
      ['Size', p => p.size || 'Not recorded'],
    ];
    return `<div class="page-head"><div class="eyebrow">PRODUCT COMPARISON</div><h1 class="title">Compare products</h1><p class="subtitle">Review the recorded differences side by side. The page does not select a winner or make a recommendation.</p></div>
      <div class="compare-actions"><span>${items.length} of 3 products selected</span><button class="text-button" type="button" data-go="products">Add another product ↗</button><button class="text-button" type="button" data-clear-compare>Clear comparison</button></div>
      <div class="compare-scroll"><table class="comparison-table"><thead><tr><th scope="col">Recorded field</th>${items.map((p, i) => `<th scope="col"><div class="compare-product-head"><span class="compare-product-mark">${i + 1}</span><small>${esc(p.brand_name || 'Brand not recorded')}</small><strong>${esc(p.product_name || 'Name not recorded')}</strong><button class="text-button" type="button" data-remove="${esc(p.product_id)}">Remove</button></div></th>`).join('')}</tr></thead><tbody>${rows.map(([label, getter]) => `<tr><th scope="row">${label}</th>${items.map(p => `<td>${esc(getter(p))}</td>`).join('')}</tr>`).join('')}<tr class="ingredient-row"><th scope="row">Ingredient name recorded</th>${items.map(p => `<td>${p.ingredients ? `${tokens(p).length} parsed tokens` : 'Ingredient text not recorded'}</td>`).join('')}</tr>${ingredientUnion.map(token => `<tr><th scope="row">${esc(token)}</th>${items.map(p => `<td>${displayToken(p, token) ? '<span class="presence yes">Listed</span>' : '<span class="presence no">Not listed</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="data-note"><strong>Comparison note:</strong> ingredient names are split from the catalogue text on commas and semicolons, then matched by normalized text. Different spellings are not merged. A listed ingredient is not a safety or effectiveness claim.</div>`;
  }

  function bind(root, actions) {
    root.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => actions.remove(button.dataset.remove)));
    root.querySelector('[data-clear-compare]')?.addEventListener('click', actions.clear);
  }
  global.GlowGrowComparePage = Object.freeze({ render, bind });
})(window);
