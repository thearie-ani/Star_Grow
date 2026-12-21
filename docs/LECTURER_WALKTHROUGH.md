# Lecturer walkthrough

Start the app from the repository root with `python backend/run.py`, then open `http://127.0.0.1:8000`.

## Walkthrough

1. **Home (about 1 minute):** introduce the three research questions. Explain that this is a secondary-data study and its public sources do not represent Cambodian consumers.
2. **Dataset Explorer (2 minutes):** show the verified raw dimensions: Global Cosmetics 3,913 × 56, Sephora product catalogue 8,494 × 27. Open the field missingness panel and point out that missing values are not zeros. Product ID repeats are reported, not automatically deleted.
3. **Ingredient Insights (2 minutes):** compare all product groups with the recorded skin-care subset. Explain token parsing: comma/semicolon split, once per eligible record, no synonym consolidation. Ingredient text can be noisy and presence does not indicate concentration.
4. **Rating & Price (2 minutes):** distinguish product catalogue ratings from individual reviews. Show rating/price distributions, category filtering, the log-price scatterplot and the weak linear association.
5. **Statistical Lab (3 minutes):** use the Welch two-category comparison, the six-category ANOVA with Levene and Shapiro checks, Welch fallback and Kruskal sensitivity, then chi-square expected counts and Cramér’s V. Finish with Pearson/Spearman and robust log-price regression.
6. **Research Findings (1 minute):** answer each research question in plain language. State that statistical significance is not causation or necessarily practical importance.
7. **Review time series (optional, first load takes longer):** open Rating & Price or the Statistical Lab to aggregate the local review chunks server-side. Point out the review/product distinction, 176-month submission history and the boundary that submission month is not season of product use.

## Verified values in the local files

- Global Cosmetics ingredient text: 2,419 eligible records; Aqua is the most frequent token in the all-category view (1,352 product records, 55.9% of eligible text records). The skin-care group has 319 eligible ingredient-text records.
- Sephora catalogue: 8,216 complete price-rating pairs. Pearson r = 0.057, 95% Fisher interval [0.035, 0.078], p < 0.001; Spearman rho = 0.149, p < 0.001. The linear association is very weak.
- Skincare vs Makeup catalogue mean rating: 4.229 vs 4.147; Welch mean difference = 0.082, 95% CI [0.054, 0.110], p < 0.001, Cohen’s d = 0.166.
- Six-category catalogue rating ANOVA: n = 8,103, eta-squared about 0.009. Levene flags unequal variances, so the app also reports Welch ANOVA and Kruskal-Wallis sensitivity results. The large sample makes small differences statistically detectable.
- Review chunks: 1,094,411 review rows, all with a parseable submission date. Recommendation rate is about 84.0% among rows with a recorded recommendation. Review rows repeat products and are not treated as independent product observations.

The API recomputes results from the local raw CSVs. The numbers above describe this local copy and can change if the source files change.
