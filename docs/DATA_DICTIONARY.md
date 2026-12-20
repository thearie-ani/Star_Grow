# Dataset Inventory and Data Dictionary

## Global Cosmetics and Personal Care

Local files: `global_cosmetics/cosmetics.csv`, `global_cosmetics/data_dictionary.csv`.

The supplied dictionary describes fields including product code/name, brands, category, countries, ingredient text/count, product claims, Eco-Score and NOVA fields. Verify actual headers, types, row/column counts, missing values and duplicates from the CSV before analysis. An empty ingredient field means unknown/missing, not zero ingredients.

## Sephora products

Local file: `sephora/product_info.csv`.

Observed columns include `product_id`, `product_name`, `brand_name`, `rating`, `reviews`, `ingredients`, `price_usd`, `primary_category`, `secondary_category` and `tertiary_category`. Confirm actual meanings and types against the source before use. In particular, `reviews` is a product-level count and is not the individual review table.

## Sephora reviews

Five local chunks are expected under `sephora/`: `reviews_0-250.csv`, `reviews_250-500.csv`, `reviews_500-750.csv`, `reviews_750-1250.csv` and `reviews_1250-end.csv`. Together they are approximately 530 MB in this checkout and are excluded from Git. Inspect the headers and validate chunk boundaries and duplicate records before concatenating. Join to products on `product_id` only after checking key uniqueness and unmatched rows.

The project report estimates 4,498 × 56 Global Cosmetics rows/columns, 8,494 × 27 product rows/columns and 1,094,411 × 19 review rows/columns. These counts are unverified estimates; report actual counts after inspection and cleaning.

## Cleaning and analysis notes

- Preserve raw files unchanged; describe any cleaned output separately.
- Convert numeric variables explicitly and report excluded invalid values.
- Standardize category labels and parse ingredient text carefully; Sephora ingredient strings may resemble serialized lists.
- Distinguish product-level analysis from review-level analysis. Reviews from the same product are not independent.
- Check date coverage before time-series analysis; do not create dates when absent.
- Record source URL, access date, version and license/terms in a source log before sharing or publishing data.

## Large-file handling

Review chunks remain local and are ignored in Git due to their size. Teammates should obtain the authorized original files or use a controlled team transfer, verify filenames and integrity, and keep them under `sephora/`. Do not force-add them. Process/aggregate on the backend and expose only the required summaries to the frontend.
