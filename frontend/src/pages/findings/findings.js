/* Short answers first; additional study detail stays optional. */
(function (global) {
  'use strict';
  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const n = (value, digits = 2) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const p = value => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value) < .001 ? 'less than 0.001' : Number(value).toFixed(3);
  const empty = message => `<div class="empty">${esc(message)}</div>`;
  const header = (title, subtitle) => `<div class="page-head"><div class="eyebrow">PROJECT ANSWERS</div><h1 class="title">${title}</h1><p class="subtitle">${subtitle}</p></div>`;
  const finding = (number, question, answer, details) => `<article class="finding"><div class="finding-num">${number}</div><div><h2>${question}</h2><p>${answer}</p>${details || ''}</div></article>`;

  function render({ overview, analysis, reviews, reviewsLoading = false, loading = false, error = null } = {}) {
    if (loading) return `<div class="loading"><span class="spinner"></span>Loading project answers…</div>`;
    if (error) return empty(`Project answers could not be loaded: ${error}`);
    if (!overview || !analysis) return empty('Answers are unavailable. Check that the local API is running.');
    const ingredient = overview.ingredients?.skincare_top?.[0];
    const ingredientN = overview.ingredients?.skincare_valid_products;
    const anova = analysis.anova?.rating_by_category;
    const price = analysis.price_rating;
    const ingredientAnswer = ingredient && ingredientN
      ? `${esc(ingredient.name)} appears in ${n(ingredient.count, 0)} of ${n(ingredientN, 0)} skin-care product ingredient lists we could read (${n(ingredient.pct, 0)} out of every 100).`
      : 'There are not enough readable ingredient lists to identify the most common ingredient.';
    const ratingAnswer = anova?.available
      ? `Average ratings are close, but some skincare groups have small differences. Grouping products by subcategory explains about ${n((anova.eta_squared || 0) * 100, 1)}% of the rating variation in these records.`
      : 'There is not enough rating data to compare skincare groups.';
    const priceAnswer = price?.n
      ? `Higher-priced products are not consistently rated higher. Price by itself tells us very little about a product’s catalogue rating.`
      : 'There are not enough products with both a price and rating to compare them.';
    const reviewText = reviewsLoading
      ? 'Loading the review counts…'
      : reviews?.available
      ? `${n(reviews.review_rows_read, 0)} individual reviews were counted. The monthly change describes when people submitted reviews, not when products were used.`
      : reviews?.reason || 'Review files are not available locally.';
    return `${header('Research answers', 'This project looks for common ingredients and compares product ratings and prices. Start with the short answers below; open “Study details” only if you want the statistical numbers.')}
      <section class="panel findings-panel">
        ${finding('01', 'Which ingredients appear most often in skincare?', ingredientAnswer, `<details class="answer-more"><summary>Study details</summary><p>The ranking uses Global Cosmetics skin-care records with readable ingredient text. Each product contributes a token at most once. Missing text means the source did not provide a list.</p></details>`)}
        ${finding('02', 'Do ratings differ between skincare groups?', ratingAnswer, `<details class="answer-more"><summary>Study details</summary><p>The rating is the average shown for a product in the Sephora catalogue, not an individual customer’s review. A test across six skincare groups found some differences, but their size is small.</p><p>Welch ANOVA: p ${p(anova?.welch_p)}; ${n(anova?.n, 0)} rated products. The unequal-variance version is used because group spreads differ.</p></details>`)}
        ${finding('03', 'Does a higher price mean a higher rating?', priceAnswer, price?.n ? `<details class="answer-more"><summary>Study details</summary><p>For ${n(price.n, 0)} skincare products, the straight-line relationship is almost zero (r = ${n(price.pearson_r, 3)}, p ${p(price.pearson_p)}). A rank comparison shows a small positive pattern (rho = ${n(price.spearman_rho, 3)}). This is an association; it does not show price causes ratings.</p></details>` : '')}
      </section>
      <div class="section-grid"><section class="panel"><h2 class="panel-title">What the reviews add</h2><p>${esc(reviewText)}</p><p class="panel-sub">Review scores are separate from the product catalogue ratings used above.</p></section><section class="panel"><h2 class="panel-title">Keep in mind</h2><p>These public product records do not represent every skincare buyer. Ingredient lists can be missing or incomplete. A frequent ingredient is not necessarily effective, and a higher price does not prove better quality.</p></section></div>
      <div class="data-note"><strong>What this app is:</strong> a way to explore patterns in the supplied public product files. It is not a product recommendation or medical advice tool.</div>`;
  }

  async function load() {
    if (!global.GlowGrowApi) throw new Error('The shared Glow & Grow API client has not loaded.');
    const [overview, analysis, reviews] = await Promise.all([global.GlowGrowApi.overview(), global.GlowGrowApi.statistics(), global.GlowGrowApi.reviews()]);
    return { overview, analysis, reviews };
  }
  global.GlowGrowFindingsPage = Object.freeze({ load, render });
})(window);
