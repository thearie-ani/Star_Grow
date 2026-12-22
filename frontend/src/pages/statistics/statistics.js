/* Statistical Lab page: explanations are paired with values from the API. */
(function (global) {
  'use strict';

  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const n = (value, digits = 3) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const p = value => value == null || !Number.isFinite(Number(value)) ? 'not available' : Number(value) < .001 ? '< .001' : Number(value).toFixed(3);
  const interval = values => Array.isArray(values) && values.length === 2 ? `${n(values[0])} to ${n(values[1])}` : 'not available';
  const unavailable = reason => `<div class="empty">${esc(reason || 'The API did not return this result.')}</div>`;
  const card = (number, title, purpose, variables, method, result, meaning) => `<article class="method-card"><div class="method-top"><span class="eyebrow">LECTURE ${number}</span></div><h3>${title}</h3><p><strong>Purpose:</strong> ${purpose}</p><p><strong>Variables:</strong> ${variables}</p><p><strong>Method and assumptions:</strong> ${method}</p><div class="insight"><strong>Returned result:</strong> ${result}</div><p><strong>Meaning:</strong> ${meaning}</p></article>`;
  const table = rows => {
    if (!rows?.length) return unavailable('No category values are available.');
    const keys = Object.keys(rows[0]);
    return `<div class="table-wrap"><table class="data-table"><thead><tr>${keys.map(key => `<th>${esc(key)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${keys.map(key => `<td>${esc(row[key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };
  const head = (title, text) => `<div class="page-head"><div class="eyebrow">METHODS & EVIDENCE</div><h1 class="title">${title}</h1><p class="subtitle">${text}</p></div>`;

  function lectureOne(overview) {
    const products = overview?.products;
    const ingredients = overview?.ingredients;
    if (!products || !ingredients) return unavailable('Descriptive summaries are unavailable because overview data did not load.');
    const rows = [
      { Measure: 'Catalogue rating', n: n(products.rating?.n, 0), Mean: n(products.rating?.mean), Median: n(products.rating?.median), SD: n(products.rating?.sd) },
      { Measure: 'Listed price (USD)', n: n(products.price?.n, 0), Mean: n(products.price?.mean), Median: n(products.price?.median), SD: n(products.price?.sd) },
      { Measure: 'Global Cosmetics ingredient count', n: n(ingredients.ingredient_count_summary?.n, 0), Mean: n(ingredients.ingredient_count_summary?.mean), Median: n(ingredients.ingredient_count_summary?.median), SD: n(ingredients.ingredient_count_summary?.sd) },
    ];
    return table(rows);
  }

  function lectureThree(analysis) {
    const probability = analysis?.probability?.rating;
    const clt = analysis?.clt;
    if (!probability || !clt) return unavailable('Probability or sampling-distribution results were not returned by the API.');
    return `P(catalogue rating ≥ 4) = ${n(probability.p_rating_at_least_4, 3)} (${n(probability.p_rating_at_least_4_count, 0)} of ${n(probability.n, 0)} product records; Wilson 95% CI ${interval(probability.wilson_ci95)}). Bootstrap sampling distribution: sample size ${n(clt.sample_size, 0)}, ${n(clt.replicates, 0)} replicates, SD ${n(clt.bootstrap_sd)}, theoretical SE ${n(clt.theoretical_se)}, percentile interval ${interval(clt.ci95)}. This is an empirical demonstration based on the observed product ratings, not population certainty.`;
  }

  function lectureFour(analysis) {
    const test = analysis?.hypothesis_test;
    const result = test?.result;
    if (!result?.available) return unavailable(result?.reason || 'The two-category Welch test is unavailable.');
    return `${esc(test.question)}. H₀: the two category means are equal; H₁: they differ. Welch t(${n(result.df, 1)}) = ${n(result.t)}, p ${p(result.p)}; n₁ = ${n(result.n_a, 0)}, n₂ = ${n(result.n_b, 0)}; mean difference = ${n(result.difference_a_minus_b)} (95% CI ${interval(result.ci95)}); Cohen’s d = ${n(result.cohen_d)}.`;
  }

  function lectureFive(analysis) {
    const result = analysis?.anova?.rating_by_category;
    if (!result?.available) return unavailable(result?.reason || 'Category ANOVA is unavailable.');
    const categories = result.groups.map(group => ({ Category: group.category, n: n(group.n, 0), Mean: n(group.mean), SD: n(group.sd) }));
    return `<p>Rating by the ${n(result.k, 0)} largest catalogue categories: classical F(${n(result.df_between, 0)}, ${n(result.df_within, 0)}) = ${n(result.f)}, p ${p(result.p)}, η² = ${n(result.eta_squared)}. Levene p = ${p(result.levene_p)}; residual Shapiro–Wilk p = ${p(result.residual_shapiro_p)} (systematic residual sample n = ${n(result.residual_shapiro_n, 0)}).</p><p>Welch ANOVA F(${n(result.welch_df_between, 0)}, ${n(result.welch_df_within, 1)}) = ${n(result.welch_f)}, p ${p(result.welch_p)}. Kruskal–Wallis sensitivity H = ${n(result.kruskal_h)}, p ${p(result.kruskal_p)}. Pairwise Welch comparisons use Holm-adjusted p-values.</p>${table(categories)}<details><summary>Significant Holm-adjusted pairwise differences</summary>${table((result.pairwise_welch_holm || []).filter(row => row.reject).map(row => ({ A: row.group_a, B: row.group_b, 'Mean difference': n(row.mean_difference), '95% CI': interval(row.ci95), 'Adjusted p': p(row.p_adjusted) })))}</details><p>Interpret group differences with the small/large effect size and catalogue sampling limits; a small p-value alone does not imply a practically large difference.</p>`;
  }

  function lectureSix(analysis) {
    const rating = analysis?.categorical?.rating_band_by_category;
    const claim = analysis?.categorical?.recorded_vegan_flag_by_category;
    const describe = (label, result) => result?.available
      ? `<p><strong>${label}:</strong> χ²(${n(result.df, 0)}) = ${n(result.chi2)}, p ${p(result.p)}, Cramér’s V = ${n(result.cramers_v)}, n = ${n(result.n, 0)}, minimum expected count = ${n(result.minimum_expected)}; all expected cells ≥ 5: ${result.expected_all_at_least_5 ? 'yes' : 'no'}.</p>`
      : `<p><strong>${label}:</strong> unavailable — ${esc(result?.reason || 'the API returned no test result')}.</p>`;
    return `${describe('Rating band by category', rating)}${describe('Recorded vegan flag by Global Cosmetics category', claim)}<p>Chi-square tests describe association between recorded categories. The vegan field is a dataset flag, not independent verification of a product claim. If any expected count is below five, interpret the asymptotic test cautiously.</p>`;
  }

  function lectureSeven(analysis) {
    const result = analysis?.price_rating;
    if (!result) return unavailable('Price and rating statistics were not returned by the API.');
    const model = result.regression;
    return `<p>Product-level complete pairs n = ${n(result.n, 0)}. Pearson r = ${n(result.pearson_r)}, p ${p(result.pearson_p)}, 95% Fisher CI ${interval(result.pearson_ci95_fisher)}. Spearman ρ = ${n(result.spearman_rho)}, p ${p(result.spearman_p)}.</p>${model ? `<p>OLS rating on log(1 + USD price), HC3 robust standard errors: slope = ${n(model.slope_per_log_usd)} (95% CI ${interval(model.slope_ci95)}), p ${p(model.p)}, R² = ${n(model.r_squared)}. Breusch–Pagan p = ${p(model.breusch_pagan_p)}.</p>` : '<p>Regression unavailable: the API did not return a fitted model.</p>'}<p>Correlation and regression describe association in this catalogue. They do not establish a causal effect of price.</p>`;
  }

  function lectureEight(reviews, reviewsLoading) {
    if (reviewsLoading) return `<div class="loading"><span class="spinner"></span>Aggregating local review chunks…</div>`;
    if (!reviews?.available) return unavailable(reviews?.reason || 'Time-series results are unavailable. Review CSV chunks must be present locally.');
    const trend = reviews.monthly_trend || {};
    const decomposition = reviews.seasonal_decomposition || {};
    return `<p>Review-level monthly submissions: ${n(reviews.review_rows_read, 0)} rows, ${n(reviews.date?.valid_n, 0)} valid dates, ${n(trend.months, 0)} observed months. Count trend = ${n(trend.slope_reviews_per_month)} reviews/month (95% CI ${interval(trend.ci95)}), p ${p(trend.p)}.</p><p>${decomposition.available ? `Additive 12-month decomposition was returned for ${n(decomposition.observed_months, 0)} months.` : esc(decomposition.reason || 'Seasonal decomposition unavailable.')}</p><p>These dates are review submission dates, not dates of product use. Review rows repeat products; this time series is descriptive of submission activity.</p>`;
  }

  function render({ overview, analysis, reviews, reviewsLoading = false, loading = false, error = null } = {}) {
    if (loading) return `<div class="loading"><span class="spinner"></span>Loading statistical results…</div>`;
    if (error) return unavailable(`Statistical results could not be loaded: ${error}`);
    if (!analysis) return unavailable('Statistical results are unavailable. Check that the local API is running.');

    const probability = analysis.probability?.rating;
    const two = analysis.hypothesis_test?.result;
    const products = overview?.products;
    const lectureTwo = products
      ? `Explore the API’s rating and price distributions and the category mean table on Rating & Price. These plots reveal skew, bounded scores and group differences before inference. Price is long-tailed, motivating log(1 + price) in the regression.`
      : 'Exploratory distribution summaries are unavailable because overview data did not load.';
    const cards = [
      card(1, 'Describe the observed data', 'summarize center and spread before testing.', 'Product catalogue rating, listed USD price, and recorded Global Cosmetics ingredient count.', 'Counts, means, medians and standard deviations; numeric missing values are excluded per field.', lectureOne(overview), 'The sample size differs by field because missing records are excluded only from the calculation that needs them.'),
      card(2, 'Explore distributions first', 'look for shape, outliers and group patterns before choosing a test.', 'Catalogue ratings, prices and leading product categories.', 'Rating and price bins, category summaries and price-rating scatter; no normality assumption is made for the raw fields.', lectureTwo, 'The rating scale is bounded and price is right-skewed; visual patterns are descriptive.'),
      card(3, 'Probability and sampling distributions', 'estimate an observed event probability and demonstrate the behavior of sample means.', 'Product catalogue rating ≥ 4; repeated samples from recorded ratings.', 'Empirical proportion with Wilson interval; seeded bootstrap of sample means.', lectureThree(analysis), 'The bootstrap distribution illustrates sampling variability under resampling from these records.'),
      card(4, 'Two-category hypothesis test', 'compare two catalogue category means.', 'Rating in the two largest primary categories returned by the API.', 'Two-sided Welch t-test, which does not assume equal group variances.', lectureFour(analysis), 'The confidence interval and Cohen’s d show scale; the p-value alone does not.'),
      card(5, 'Compare several category means', 'test whether average catalogue rating differs across leading categories.', 'Product-level catalogue ratings for the six largest primary categories.', 'Classical one-way ANOVA with Levene and residual Shapiro checks; Welch ANOVA and Kruskal–Wallis sensitivity results are also returned.', lectureFive(analysis), 'Product variations may repeat products, and a statistically detectable difference can still be small.'),
      card(6, 'Categorical association', 'check whether two recorded categorical variables vary together.', 'Rating bands by product category, and recorded vegan flag by Global Cosmetics category.', 'Chi-square independence tests, minimum expected counts and Cramér’s V.', lectureSix(analysis), 'Association does not verify claims or explain why categories differ.'),
      card(7, 'Correlation and regression', 'describe linear and rank associations between listed price and rating.', 'USD price and catalogue rating for complete product pairs.', 'Pearson and Spearman correlations; OLS on log(1 + price) with HC3 robust standard errors and a Breusch–Pagan diagnostic.', lectureSeven(analysis), 'These models are associational and do not show that price causes ratings.'),
      card(8, 'Review submission time series', 'summarize monthly review activity when local dated review chunks are available.', 'Review submission month and review-level rating/recommendation summaries.', 'Monthly aggregation, linear count trend, and additive 12-month decomposition only when enough consecutive observations exist.', lectureEight(reviews, reviewsLoading), 'Submission timing is not product-use season; review rows are repeated within products.'),
    ];

    return `${head('LECTURES 1–8', 'Statistical Lab', 'Each section states its question, variables, method, assumptions and returned result. Samples and units are labelled so catalogue records are not confused with customer reviews.')}
      <div class="method-grid">${cards.join('')}</div>
      <div class="data-note"><strong>Availability:</strong> an unavailable value is shown with the API’s reason. The lab does not replace missing data with invented estimates. P-values are conditional on these curated records and the stated methods.</div>`;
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

  global.GlowGrowStatisticsPage = Object.freeze({ load, render });
})(window);
