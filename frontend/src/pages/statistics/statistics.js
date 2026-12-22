/* Plain-language project answers first; technical values are optional details. */
(function (global) {
  'use strict';

  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const n = (value, digits = 2) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const p = value => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value) < .001 ? 'less than 0.001' : Number(value).toFixed(3);
  const interval = values => Array.isArray(values) && values.length === 2 ? `${n(values[0])} to ${n(values[1])}` : 'not available';
  const empty = message => `<div class="empty">${esc(message)}</div>`;
  const header = subtitle => `<div class="page-head"><div class="eyebrow">PROJECT ANSWERS</div><h1 class="title">What the data says</h1><p class="subtitle">${subtitle}</p></div>`;
  const card = (question, answer, explanation, more) => `<article class="panel answer-card"><div class="eyebrow">${question}</div><h2 class="answer-title">${answer}</h2><p class="answer-copy">${explanation}</p>${more ? `<details class="answer-more"><summary>Show the numbers</summary><div class="answer-more-body">${more}</div></details>` : ''}</article>`;
  const bars = rows => {
    if (!rows?.length) return empty('No values are available.');
    const max = Math.max(...rows.map(row => Number(row.count) || 0), 1);
    return `<div class="result-bars">${rows.map(row => `<div class="result-bar-row"><span>${esc(row.name)}</span><div class="result-bar-track"><i style="width:${Math.max(1, Number(row.count) / max * 100).toFixed(1)}%"></i></div><b>${n(row.count, 0)}</b></div>`).join('')}</div>`;
  };
  const meanBars = rows => {
    if (!rows?.length) return empty('No category rating results are available.');
    const min = Math.min(...rows.map(row => Number(row.mean)));
    const max = Math.max(...rows.map(row => Number(row.mean)));
    const span = max - min || 1;
    return `<div class="result-bars">${rows.map(row => `<div class="result-bar-row"><span>${esc(row.category)}</span><div class="result-bar-track"><i style="width:${(35 + (Number(row.mean) - min) / span * 65).toFixed(1)}%"></i></div><b>${n(row.mean)} / 5</b></div>`).join('')}</div>`;
  };
  const pairTable = rows => !rows?.length ? '<p>No category pairs passed the adjusted comparison.</p>' : `<div class="table-wrap"><table class="data-table"><thead><tr><th>Category pair</th><th>Rating gap</th><th>Adjusted p-value</th></tr></thead><tbody>${rows.map(row => `<tr><td>${esc(row.group_a)} vs ${esc(row.group_b)}</td><td>${n(row.mean_difference)} stars</td><td>${p(row.p_adjusted)}</td></tr>`).join('')}</tbody></table></div>`;

  function render({ overview, analysis, reviews, reviewsLoading = false, loading = false, error = null } = {}) {
    if (loading) return `<div class="loading"><span class="spinner"></span>Loading project answers…</div>`;
    if (error) return empty(`Project answers could not be loaded: ${error}`);
    if (!overview || !analysis) return empty('Answers are unavailable. Check that the local API is running.');

    const ingredients = overview.ingredients?.skincare_top || [];
    const topIngredient = ingredients[0];
    const category = analysis.anova?.rating_by_category;
    const price = analysis.price_rating;
    const highRating = analysis.probability?.rating;
    const chi = analysis.categorical?.rating_band_by_category;
    const two = analysis.hypothesis_test?.result;
    const significantPairs = (category?.pairwise_welch_holm || []).filter(row => row.reject);
    const categoryMeans = category?.groups || [];
    const ingredientAnswer = topIngredient
      ? `${topIngredient.name} is on about ${n(topIngredient.pct, 0)} out of every 100 usable skin-care ingredient lists.`
      : 'There are not enough readable ingredient lists to name a most common ingredient.';
    const ratingAnswer = category?.available
      ? 'The average ratings are close, but some skincare groups do differ. The group label explains only a small part of the rating differences.'
      : 'There is not enough rating data to compare skincare groups.';
    const priceAnswer = price?.n
      ? 'Price is not a reliable guide to a product’s catalogue rating. Higher-priced products are not consistently rated higher; the small upward pattern is weak.'
      : 'There are not enough products with both price and rating to compare them.';
    const priceNumbers = price?.n ? `<p>Straight-line relationship: r = ${n(price.pearson_r, 3)}; p = ${p(price.pearson_p)}.</p><p>Rank-based relationship: rho = ${n(price.spearman_rho, 3)}; p = ${p(price.spearman_p)}.</p>${price.regression ? `<p>Estimated rating change per log-price unit: ${n(price.regression.slope_per_log_usd, 3)} stars (95% interval ${interval(price.regression.slope_ci95)}). The model accounts for about ${n(price.regression.r_squared * 100, 1)}% of rating differences.</p>` : ''}` : '';

    return `${header('These are answers to the project questions. Product ratings are the average shown for each catalogue item, not each customer’s individual review score.')}
      <section class="answer-grid">
        ${card('QUESTION 1 · INGREDIENTS', topIngredient ? topIngredient.name : 'Unavailable', ingredientAnswer, topIngredient ? `<p>${n(topIngredient.count, 0)} of ${n(overview.ingredients?.skincare_valid_products, 0)} Global Cosmetics skin-care records had readable ingredient text.</p>${bars(ingredients.slice(0, 6))}<p class="plain-small">A blank ingredient list is unknown; it is not counted as zero ingredients.</p>` : '')}
        ${card('QUESTION 2 · RATINGS BY SKINCARE GROUP', category?.available ? 'Some group averages differ' : 'Unavailable', ratingAnswer, category?.available ? `<p>Average catalogue ratings, out of 5:</p>${meanBars(categoryMeans)}<p>${n(category.k, 0)} large subcategories; ${n(category.n, 0)} products with ratings.</p><p><strong>What the comparison found:</strong> a few group differences are visible, but the gap is small compared with the full rating scale.</p><details class="answer-more nested"><summary>Statistical numbers</summary><p>Unequal-variance ANOVA: F(${n(category.welch_df_between, 0)}, ${n(category.welch_df_within, 1)}) = ${n(category.welch_f)}; p = ${p(category.welch_p)}. Category accounts for about ${n(category.eta_squared * 100, 1)}% of variation.</p><p>Pairs with adjusted evidence:</p>${pairTable(significantPairs)}${two?.available ? `<p>The two largest groups, ${esc(analysis.hypothesis_test.question.replace('Mean catalogue rating: ', ''))}, differ by ${n(two.difference_a_minus_b, 3)} stars (95% interval ${interval(two.ci95)}); this comparison did not show a clear difference (p = ${p(two.p)}).</p>` : ''}</details>` : category?.reason || 'No category result was returned.')}
        ${card('QUESTION 3 · PRICE AND RATINGS', price?.n ? 'Price is a weak guide' : 'Unavailable', priceAnswer, priceNumbers)}
      </section>
      <section class="more-results"><h2>More results from the dataset</h2><p class="panel-sub">Extra summaries from the course analysis. Open a result if you want the values.</p><div class="section-grid">
        <article class="panel"><h3 class="panel-title">Products rated 4 or 5 stars</h3><div class="result-highlight">${highRating?.n ? `${n(highRating.p_rating_at_least_4 * 100, 1)}%` : '—'}</div><p>${highRating ? `${n(highRating.p_rating_at_least_4_count, 0)} of ${n(highRating.n, 0)} skincare products in this catalogue.` : 'No result available.'}</p><details class="answer-more"><summary>Show uncertainty range</summary><p>Estimated range: ${interval(highRating?.wilson_ci95)}.</p></details></article>
        <article class="panel"><h3 class="panel-title">Rating pattern across groups</h3><div class="result-highlight">${chi?.available ? 'Groups are related' : 'Unavailable'}</div><p>${chi?.available ? 'The shares of 5-star and 1–4-star products vary across skincare groups.' : chi?.reason || 'No result available.'}</p><details class="answer-more"><summary>Show statistical numbers</summary><p>Chi-square = ${n(chi?.chi2)}; p = ${p(chi?.p)}; association size V = ${n(chi?.cramers_v)}. Smallest expected cell count: ${n(chi?.minimum_expected, 1)}.</p></details></article>
      </div></section>
      <section class="panel result-time"><h2 class="panel-title">When were reviews submitted?</h2>${reviewsLoading ? '<p>Loading the review timeline…</p>' : reviews?.available ? `<p>${n(reviews.review_rows_read, 0)} individual reviews were counted. The number of reviews increased by about ${n(reviews.monthly_trend?.slope_reviews_per_month, 0)} per month on average across the observed dates.</p>${reviews.forecast?.available ? `<p>A simple estimate for ${esc(reviews.forecast.next_month)} is ${n(reviews.forecast.next_month_reviews, 0)} reviews. In a six-month check against earlier months, it was off by about ${n(reviews.forecast.mae_reviews, 0)} reviews per month on average.</p>` : ''}<p class="plain-small">These are review submissions, not product-use dates. Individual reviews are kept separate from product ratings above.</p>` : `<p>${esc(reviews?.reason || 'Review files are not available locally.')}</p>`}</section>
      <div class="data-note"><strong>In short:</strong> the app shows what appears in these files. It cannot tell whether an ingredient works, why a product received its rating, or whether higher price causes a higher rating.</div>`;
  }

  async function load() {
    if (!global.GlowGrowApi) throw new Error('The shared Glow & Grow API client has not loaded.');
    const [overview, analysis, reviews] = await Promise.all([global.GlowGrowApi.overview(), global.GlowGrowApi.statistics(), global.GlowGrowApi.reviews()]);
    return { overview, analysis, reviews };
  }

  global.GlowGrowStatisticsPage = Object.freeze({ load, render });
})(window);
