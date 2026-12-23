# Lecturer walkthrough

Start the app from the repository root with `python backend/run.py`, then open `http://127.0.0.1:8000`.

## Walkthrough

1. **Home (about 1 minute):** introduce the motivation and three research questions. Explain that this is secondary-data research and does not establish consumer information needs or represent Cambodian consumers.
2. **Products (2 minutes):** search and filter actual skincare catalogue entries by name, brand, category, price, and rating. Open a product data panel and explain that missing source fields are labelled, while photos and descriptions are not invented.
3. **Ingredients (2 minutes):** search the parsed ingredient tokens. Explain comma/semicolon token parsing, once-per-product counting, no synonym consolidation, and that ingredient presence does not indicate concentration or effectiveness.
4. **Compare (1 minute):** select two or three products and compare recorded category, price, catalogue rating, size, and ingredient text. The comparison does not select a winner.
5. **Insights (3 minutes):** explain the Welch two-group test, six-category Welch ANOVA and adjusted follow-ups, rating-band chi-square and Cramér’s V, plus price correlations and robust regression. Distinguish catalogue averages from individual reviews.
6. **About & Methodology (1 minute):** show the data sources, observational units, workflow, limitations, and references.
7. **Review activity (optional, first load takes longer):** open Insights to aggregate local review chunks server-side. Point out the review/product distinction, 176-month submission history, estimated upward submission trend, and that submission month is not product-use season or demand.

## Verified values in the local files

- Global Cosmetics skin-care ingredient text: 319 eligible product records; Glycerin is the most frequent token in that subset (194 records, 60.8%). This is a recorded-token frequency, not evidence of ingredient effectiveness.
- Sephora skincare catalogue: 2,351 complete price-rating pairs. Pearson r = -0.005, 95% Fisher interval [-0.045, 0.035], p = 0.808; Spearman rho = 0.130, p < 0.001. The linear association is effectively zero; the rank association is weak and positive.
- Two largest rated skincare subcategories: Moisturizers mean = 4.277 (n = 538) and Treatments mean = 4.306 (n = 452); Welch mean difference = -0.029, 95% CI [-0.079, 0.022], p = 0.266. The Mann–Whitney sensitivity test also finds insufficient evidence of different distributions (p = 0.093).
- Six-category skincare rating comparison: n = 1,863; Welch ANOVA F(5, 613.4) = 8.577, p < 0.001; eta-squared = 0.0255. Levene indicates unequal variances, so Welch ANOVA is emphasized. The effect is small; adjusted pairwise tests are needed to identify category pairs.
- Rating band by skincare subcategory: chi-square = 57.987, df = 5, p < 0.001, Cramer's V = 0.176; minimum expected count = 36.1. Rating-band distribution is associated with category in these records, with a small association.
- Review chunks: 1,094,411 review rows, all with parseable submission dates. Across 176 months, the HAC-adjusted linear trend is +112.5 review submissions per month (95% CI [84.9, 140.2], p < 0.001). A three-month moving-average forecast was off by about 4,333 reviews/month on a six-month holdout. These are submission counts, not product demand.

The Statistics page and Research Findings page use the same backend product-analysis service as the notebook. The app emphasizes the three core questions and also exposes supporting rating probability, chi-square, category comparison, and review summaries. Results are recomputed from local files and can change if source files change.

