/* Research Findings page: answers the three project questions from API results. */
(function (global) {
  'use strict';

  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const n = (value, digits = 3) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const p = value => value == null || !Number.isFinite(Number(value)) ? 'not available' : Number(value) < .001 ? '< .001' : Number(value).toFixed(3);
  const interval = values => Array.isArray(values) && values.length === 2 ? `${n(values[0])} to ${n(values[1])}` : 'not available';
  const empty = message => `<div class="empty">${esc(message)}</div>`;
  const header = (title, subtitle) => `<div class="page-head"><div class="eyebrow">ANSWERS & LIMITS</div><h1 class="title">${title}</h1><p class="subtitle">${subtitle}</p></div>`;

  function finding(number, question, answer, support) {
    return `<article class="finding"><div class="finding-num">${number}</div><div><h2>${question}</h2><p>${answer}</p>${support ? `<div class="panel-sub">${support}</div>` : ''}</div></article>`;
  }

  function render({ overview, analysis, reviews, reviewsLoading = false, loading = false, error = null } = {}) {
    if (loading) return `<div class="loading"><span class="spinner"></span>Preparing findings…</div>`;
    if (error) return empty(`Research findings could not be loaded: ${error}`);
    if (!overview || !analysis) return empty('Findings are unavailable because the overview or statistical API result did not load.');

    const ingredient = overview.ingredients?.top?.[0];
    const ingredientN = overview.ingredients?.valid_products;
    const anova = analysis.anova?.rating_by_category;
    const price = analysis.price_rating;
    const ingredientAnswer = ingredient
      ? `The most frequent parsed token across eligible Global Cosmetics ingredient records is <strong>${esc(ingredient.name)}</strong>, listed in ${n(ingredient.count, 0)} product records (${n(ingredient.pct, 1)}% of ${n(ingredientN, 0)} eligible records).`
      : 'The ingredient ranking is unavailable because the API returned no eligible ingredient records.';
    const ratingAnswer = anova?.available
      ? `Across the ${n(anova.k, 0)} largest primary categories, catalogue means were compared using Welch ANOVA: F(${n(anova.welch_df_between, 0)}, ${n(anova.welch_df_within, 1)}) = ${n(anova.welch_f)}, p ${p(anova.welch_p)}. η² = ${n(anova.eta_squared)} (n = ${n(anova.n, 0)} product records). The category association is statistically detectable in this catalogue; η² describes how much variation is associated with category.`
      : `A category comparison is unavailable: ${esc(anova?.reason || 'the API returned no suitable category result')}.`;
    const priceAnswer = price?.n
      ? `Among ${n(price.n, 0)} complete product price-rating pairs, Pearson r = ${n(price.pearson_r)} (95% Fisher CI ${interval(price.pearson_ci95_fisher)}; p ${p(price.pearson_p)}) and Spearman ρ = ${n(price.spearman_rho)} (p ${p(price.spearman_p)}). The linear association is ${Math.abs(Number(price.pearson_r) || 0) < .2 ? 'very weak' : 'non-zero in this sample'}; this does not show that higher price causes a higher rating.`
      : 'Price and rating association is unavailable because the API returned no complete pairs.';

    const reviewNote = reviewsLoading
      ? 'Aggregating the local review chunks on the backend. Review text and author identifiers are not sent to this page.'
      : reviews?.available
      ? `${n(reviews.review_rows_read, 0)} review rows were aggregated. The recommendation rate and monthly trend are review-level descriptions; products can appear repeatedly. Product-level category summaries give each matched product one mean rating.`
      : `Review-level analysis is unavailable: ${esc(reviews?.reason || 'local review chunks were not available')}. Catalogue results remain separate from review rows.`;

    return `${header('Research Findings', 'Three answers from the observed files, with units and limitations alongside the results.')}
      <section class="panel findings-panel">
        ${finding('01', 'Which ingredients appear most often?', ingredientAnswer, 'Tokens are split conservatively on commas and semicolons, counted once per eligible product record, and not synonym-merged. The all-category Global Cosmetics file includes personal-care products beyond skincare.')}
        ${finding('02', 'Do catalogue ratings differ between product categories?', ratingAnswer, `Classical ANOVA diagnostics: Levene p ${p(anova?.levene_p)}; Welch and Kruskal–Wallis sensitivity results are reported in the Statistical Lab. Product variations can repeat products.`)}
        ${finding('03', 'Is listed product price related to catalogue rating?', priceAnswer, price?.regression ? `Robust log-price regression slope ${n(price.regression.slope_per_log_usd)} (95% CI ${interval(price.regression.slope_ci95)}), R² ${n(price.regression.r_squared)}.` : 'The API did not return a regression result.')}
      </section>
      <div class="section-grid"><section class="panel"><h2 class="panel-title">What the review data add</h2><p>${reviewNote}</p><p class="panel-sub">A submission month tells when a review was written, not when or where a product was used.</p></section><section class="panel"><h2 class="panel-title">Limits on interpretation</h2><ul class="findings-limits"><li>These public product records do not represent all consumers or Cambodian consumer behavior.</li><li>Missing ingredient text means unrecorded information, not zero ingredients; listed ingredients do not measure concentration or efficacy.</li><li>Catalogue rating and individual review are different measures and use different sample units.</li><li>Product/category and price/rating patterns are associations; these data do not establish causation.</li><li>Large samples can make small effects statistically significant. Read effect sizes and intervals with p-values.</li></ul></section></div>
      <div class="data-note"><strong>Source of these statements:</strong> values above are rendered from the local overview, statistical and review API responses. If a result is missing, the page reports it as unavailable instead of substituting a fabricated value.</div>`;
  }

  async function load() {
    if (!global.GlowGrowApi) throw new Error('The shared Glow & Grow API client has not loaded.');
    const [overview, analysis, reviews] = await Promise.all([
      global.GlowGrowApi.overview(),
      global.GlowGrowApi.statistics(),
      global.GlowGrowApi.reviews(),
    ]);
    return { overview, analysis, reviews };
  }

  global.GlowGrowFindingsPage = Object.freeze({ load, render });
})(window);
