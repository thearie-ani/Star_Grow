const labels = {
  home: 'Overview',
  datasets: 'Dataset explorer',
  ingredients: 'Ingredient insights',
  ratings: 'Rating & price',
  statistics: 'Statistical lab',
  findings: 'Research findings',
};

let state = {
  data: null,
  analysis: null,
  reviews: null,
  reviewsLoading: false,
  datasets: null,
  datasetsLoading: false,
  datasetsLoaded: false,
  datasetsError: null,
  analysisError: null,
  page: location.hash.slice(1) || 'home',
  ingredientSearch: '',
  category: 'all',
  ratingCategory: 'all',
};

const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const fmt = (value, digits = 0) => value == null || value === '' || !Number.isFinite(Number(value))
  ? '—'
  : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
const money = value => value == null || !Number.isFinite(Number(value)) ? '—' : `$${Number(value).toFixed(2)}`;
const pText = value => value == null || !Number.isFinite(Number(value)) ? 'not available' : Number(value) < .001 ? '< .001' : Number(value).toFixed(3);
const stat = (label, value, caption) => GlowGrowUI.stat(label, value, caption);
const note = content => GlowGrowUI.note(content);
const chartBars = (data, options) => GlowGrowCharts.bars(data, options);

async function init() {
  try {
    const [overview, analysis] = await Promise.all([
      GlowGrowApi.overview(),
      GlowGrowApi.statistics(),
    ]);
    state.data = overview;
    state.analysis = analysis;
  } catch (error) {
    state.analysisError = error.message;
    console.error(error);
  }
  render();
}

function setPage(pageName) {
  state.page = labels[pageName] ? pageName : 'home';
  location.hash = state.page;
  render();
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function datasetPage() {
  if (state.datasetsError) return GlowGrowDatasetsPage.render({ error: state.datasetsError });
  return GlowGrowDatasetsPage.render({ datasets: state.datasets, loading: state.datasetsLoading });
}

function ingredientPage() {
  return GlowGrowIngredientsPage.render({
    data: state.data?.ingredients,
    category: state.category === 'Skin care' ? 'skincare' : 'all',
    search: state.ingredientSearch,
    error: state.analysisError,
  });
}

function render() {
  const page = $('#page');
  if (!page) return;
  if (!state.data) {
    page.innerHTML = state.analysisError
      ? `<div class="empty">The local API could not load project data. Start it with <code>python backend/run.py</code>, then refresh. ${esc(state.analysisError)}</div>`
      : '<div class="loading"><span class="spinner"></span>Loading project data…</div>';
    return;
  }

  if (state.page === 'datasets' && !state.datasetsLoaded && !state.datasetsLoading) {
    state.datasetsLoading = true;
    loadDatasets();
  }

  $('#crumbPage').textContent = labels[state.page];
  document.querySelectorAll('#nav a').forEach(anchor => {
    anchor.classList.toggle('active', anchor.dataset.page === state.page);
  });

  const views = {
    home: homeComplete,
    datasets: datasetPage,
    ingredients: ingredientPage,
    ratings: () => GlowGrowRatingsPage.render({
      overview: state.data,
      analysis: state.analysis,
      selectedCategory: state.ratingCategory,
      error: state.analysisError,
    }),
    statistics: () => GlowGrowStatisticsPage.render({
      overview: state.data,
      analysis: state.analysis,
      reviews: state.reviews,
      reviewsLoading: state.reviewsLoading,
      error: state.analysisError,
    }),
    findings: () => GlowGrowFindingsPage.render({
      overview: state.data,
      analysis: state.analysis,
      reviews: state.reviews,
      reviewsLoading: state.reviewsLoading,
      error: state.analysisError,
    }),
  };
  page.innerHTML = (views[state.page] || views.home)();

  page.querySelectorAll('[data-go]').forEach(element => {
    element.addEventListener('click', () => setPage(element.dataset.go));
  });

  if (state.page === 'ratings') {
    GlowGrowRatingsPage.bind(page, category => {
      state.ratingCategory = category;
      render();
    });
  }
  if (state.page === 'ingredients') {
    GlowGrowIngredientsPage.bind(page, values => {
      state.category = values.category === 'skincare' ? 'Skin care' : 'all';
      state.ingredientSearch = values.search;
      render();
    });
  }

  if (state.page === 'datasets' && state.datasetsLoading) {
    page.innerHTML = GlowGrowDatasetsPage.render({ loading: true });
  }
  if (['statistics', 'findings'].includes(state.page)) loadReviews();
}

async function loadDatasets() {
  try {
    state.datasets = await GlowGrowDatasetsPage.load();
  } catch (error) {
    state.datasetsError = error.message;
  } finally {
    state.datasetsLoading = false;
    state.datasetsLoaded = true;
    if (state.page === 'datasets') render();
  }
}

function loadReviews() {
  if (state.reviews || state.reviewsLoading) return;
  state.reviewsLoading = true;
  if (state.page === 'statistics' || state.page === 'findings') render();
  GlowGrowApi.reviews()
    .then(result => { state.reviews = result; })
    .catch(error => { state.reviews = { available: false, reason: error.message }; })
    .finally(() => {
      state.reviewsLoading = false;
      if (state.page === 'statistics' || state.page === 'findings') render();
    });
}

$('#nav').addEventListener('click', event => {
  const anchor = event.target.closest('[data-page]');
  if (!anchor) return;
  event.preventDefault();
  setPage(anchor.dataset.page);
});
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
window.addEventListener('hashchange', () => {
  state.page = location.hash.slice(1) || 'home';
  if (!labels[state.page]) state.page = 'home';
  render();
});

init();
