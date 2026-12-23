const labels = {
  home: 'Home', products: 'Products', ingredients: 'Ingredients', compare: 'Compare', insights: 'Statistical insights', about: 'About & Methodology',
  datasets: 'Data files', ratings: 'Ratings & prices', statistics: 'Statistical insights', findings: 'Research answers',
};
const aliases = { ratings: 'insights', statistics: 'insights', findings: 'insights', datasets: 'about' };
const initialFilters = () => ({ search: '', category: '', min_rating: '', sort: 'popular', page: 1, page_size: 12 });
const state = {
  data: null, analysis: null, reviews: null, reviewsLoading: false, featuredProducts: [],
  analysisError: null, page: location.hash.slice(1) || 'home',
  ingredientSearch: '', ingredientScope: 'skincare', ingredientResults: null, ingredientSearchSeq: 0,
  productFilters: initialFilters(), catalogue: null, catalogueLoading: false, catalogueError: null, catalogueLoaded: false,
  productDetail: null, compareItems: readSavedCompare(),
};
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const fmt = (value, digits = 0) => value == null || value === '' || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
const stat = (label, value, caption) => GlowGrowUI.stat(label, value, caption);
const note = content => GlowGrowUI.note(content);
const chartBars = (data, options) => GlowGrowCharts.bars(data, options);

function readSavedCompare() {
  try { const parsed = JSON.parse(localStorage.getItem('glow-grow-compare') || '[]'); return Array.isArray(parsed) ? parsed.slice(0, 3) : []; }
  catch (_) { return []; }
}
function saveCompare() {
  try { localStorage.setItem('glow-grow-compare', JSON.stringify(state.compareItems)); } catch (_) { /* comparison still works for this session */ }
  const count = $('#compareCount'); if (count) count.textContent = String(state.compareItems.length);
}
function toast(message) {
  const target = $('#toast'); if (!target) return;
  target.textContent = message; target.classList.add('show');
  window.setTimeout(() => target.classList.remove('show'), 2300);
}
function normalizePage(value) { const page = aliases[value] || value; return labels[page] ? page : 'home'; }

async function init() {
  state.page = normalizePage(state.page);
  saveCompare();
  try {
    const [overview, analysis] = await Promise.all([GlowGrowApi.overview(), GlowGrowApi.statistics()]);
    state.data = overview; state.analysis = analysis;
    try { const featured = await GlowGrowApi.products({ page: 1, page_size: 4, sort: 'popular' }); state.featuredProducts = featured.items || []; } catch (_) { state.featuredProducts = []; }
  } catch (error) { state.analysisError = error.message; console.error(error); }
  render();
}

function setPage(name) {
  state.page = normalizePage(name);
  if (location.hash !== `#${state.page}`) location.hash = state.page;
  $('#nav').classList.remove('open'); $('#menuToggle').setAttribute('aria-expanded', 'false');
  render(); window.scrollTo({ top: 0, behavior: 'smooth' });
}
function render() {
  const root = $('#page'); if (!root) return;
  if (!state.data) {
    root.innerHTML = state.analysisError ? `<div class="empty">Project data could not load. Start the local app with <code>python backend/run.py</code>, then refresh. ${esc(state.analysisError)}</div>` : '<div class="loading"><span class="spinner"></span>Loading skincare data…</div>';
    return;
  }
  document.querySelectorAll('#nav [data-page]').forEach(a => a.classList.toggle('active', a.dataset.page === state.page));
  const views = {
    home: homeComplete,
    products: () => GlowGrowProductsPage.render({ result: state.catalogue, filters: state.productFilters, compareIds: state.compareItems.map(x => String(x.product_id)), loading: state.catalogueLoading, error: state.catalogueError, detail: state.productDetail }),
    ingredients: () => GlowGrowIngredientsPage.render({ data: state.data.ingredients, category: state.ingredientScope === 'skincare' ? 'skincare' : 'all', search: state.ingredientSearch, results: state.ingredientResults, error: state.analysisError }),
    compare: () => GlowGrowComparePage.render({ items: state.compareItems }),
    insights: () => GlowGrowStatisticsPage.render({ overview: state.data, analysis: state.analysis, reviews: state.reviews, reviewsLoading: state.reviewsLoading, error: state.analysisError }),
    about: () => GlowGrowAboutPage.render({ overview: state.data, analysis: state.analysis, reviews: state.reviews }),
    datasets: () => GlowGrowDatasetsPage.render({ datasets: state.data.datasets }),
    ratings: () => GlowGrowRatingsPage.render({ overview: state.data, analysis: state.analysis }),
    statistics: () => GlowGrowStatisticsPage.render({ overview: state.data, analysis: state.analysis, reviews: state.reviews, reviewsLoading: state.reviewsLoading, error: state.analysisError }),
    findings: () => GlowGrowFindingsPage.render({ overview: state.data, analysis: state.analysis, reviews: state.reviews, reviewsLoading: state.reviewsLoading, error: state.analysisError }),
  };
  root.innerHTML = (views[state.page] || views.home)();
  root.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => setPage(el.dataset.go)));

  if (state.page === 'products') {
    GlowGrowProductsPage.bind(root, {
      filters: values => { state.productFilters = { ...state.productFilters, ...values }; state.catalogueLoaded = false; loadCatalogue(); },
      page: value => { state.productFilters.page = value; state.catalogueLoaded = false; loadCatalogue(); },
      compare: addCompare,
      detail: async id => {
        try {
          state.productDetail = await GlowGrowApi.product(id);
          render();
          document.querySelector('.product-detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (error) { toast(error.message); }
      },
      closeDetail: () => { state.productDetail = null; render(); },
    });
    if (!state.catalogueLoaded && !state.catalogueLoading) loadCatalogue();
  }
  if (state.page === 'ingredients') {
    GlowGrowIngredientsPage.bind(root, values => { state.ingredientScope = values.category; state.ingredientSearch = values.search; state.ingredientResults = null; render(); });
    if (!state.ingredientResults) loadIngredientSearch();
  }
  if (state.page === 'compare') GlowGrowComparePage.bind(root, { remove: removeCompare, clear: () => { state.compareItems = []; saveCompare(); render(); } });
  if (['insights', 'statistics'].includes(state.page)) loadReviews();
}

async function loadCatalogue() {
  if (state.catalogueLoading) return;
  state.catalogueLoading = true; state.catalogueError = null; render();
  try { state.catalogue = await GlowGrowApi.products(state.productFilters); state.catalogueLoaded = true; }
  catch (error) { state.catalogueError = error.message; }
  finally { state.catalogueLoading = false; render(); }
}
async function loadIngredientSearch() {
  const requestId = ++state.ingredientSearchSeq;
  try {
    const results = await GlowGrowApi.searchIngredients(state.ingredientScope, state.ingredientSearch);
    if (requestId !== state.ingredientSearchSeq) return;
    state.ingredientResults = results;
  } catch (error) { if (requestId === state.ingredientSearchSeq) { state.analysisError = error.message; state.ingredientResults = { items: [], total_matching_tokens: 0, eligible_records: 0 }; } }
  if (state.page === 'ingredients') render();
}
async function addCompare(id) {
  const key = String(id);
  if (state.compareItems.some(item => String(item.product_id) === key)) { toast('This product is already in your comparison.'); return; }
  if (state.compareItems.length >= 3) { toast('Compare up to three products. Remove one first.'); return; }
  let product = state.catalogue?.items?.find(item => String(item.product_id) === key);
  try { product = product || await GlowGrowApi.product(key); }
  catch (error) { toast(error.message); return; }
  state.compareItems.push(product); saveCompare(); toast('Added to your comparison.'); render();
}
function removeCompare(id) { state.compareItems = state.compareItems.filter(item => String(item.product_id) !== String(id)); saveCompare(); render(); }
function loadReviews() {
  if (state.reviews || state.reviewsLoading) return;
  state.reviewsLoading = true;
  GlowGrowApi.reviews().then(result => { state.reviews = result; }).catch(error => { state.reviews = { available: false, reason: error.message }; }).finally(() => { state.reviewsLoading = false; if (['insights', 'statistics'].includes(state.page)) render(); });
}

$('#nav').addEventListener('click', event => {
  const anchor = event.target.closest('[data-page]'); if (!anchor) return;
  event.preventDefault(); setPage(anchor.dataset.page);
});
$('#menuToggle').addEventListener('click', () => {
  const nav = $('#nav'); nav.classList.toggle('open'); $('#menuToggle').setAttribute('aria-expanded', String(nav.classList.contains('open')));
});
window.addEventListener('hashchange', () => { const next = normalizePage(location.hash.slice(1)); if (next !== state.page) { state.page = next; render(); } });
init();
