import unittest
import tempfile
from pathlib import Path

import pandas as pd

from backend.app.main import ingredient_counts, summary
from backend.app.services.analysis import _anova, _chi_square, _welch
from backend.app.services.reviews import summarize_review_files


class SummaryTests(unittest.TestCase):
    def test_summary_excludes_missing_numeric_values(self):
        result = summary(pd.Series([1, 2, None, "bad", 5]))
        self.assertEqual(result["n"], 3)
        self.assertEqual(result["median"], 2)

    def test_ingredient_frequency_counts_each_token_once_per_product(self):
        frame = pd.DataFrame({"ingredients_text": ["Water, Water, Glycerin", "Water, Oats", None]})
        counts, parsed = ingredient_counts(frame)
        self.assertEqual(parsed, 2)
        self.assertEqual(counts["water"], 2)
        self.assertEqual(counts["glycerin"], 1)


class InferenceTests(unittest.TestCase):
    def test_welch_returns_interval_and_effect_size(self):
        result = _welch(pd.Series([1, 2, 3, 4]), pd.Series([3, 4, 5, 6]))
        self.assertTrue(result["available"])
        self.assertLess(result["ci95"][0], result["ci95"][1])
        self.assertGreaterEqual(result["p"], 0)
        self.assertLessEqual(result["p"], 1)

    def test_anova_reports_variance_fallback_and_holm_pairs(self):
        result = _anova([("a", pd.Series([1, 2, 3, 4])), ("b", pd.Series([4, 5, 6, 7])), ("c", pd.Series([2, 2, 3, 3]))])
        self.assertTrue(result["available"])
        self.assertGreaterEqual(result["welch_p"], 0)
        self.assertEqual(len(result["pairwise_welch_holm"]), 3)
        self.assertTrue(all(x["ci95"][0] <= x["ci95"][1] for x in result["pairwise_welch_holm"]))

    def test_chi_square_reports_expected_counts_and_effect_size(self):
        table = pd.DataFrame([[30, 20], [15, 35]], index=["a", "b"], columns=["x", "y"])
        result = _chi_square(table)
        self.assertTrue(result["available"])
        self.assertGreaterEqual(result["minimum_expected"], 5)
        self.assertGreaterEqual(result["cramers_v"], 0)


class ReviewAggregationTests(unittest.TestCase):
    def test_review_aggregation_omits_text_and_keeps_product_unit(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            products = root / "products.csv"
            reviews = root / "reviews.csv"
            pd.DataFrame({"product_id": ["p1", "p2"], "primary_category": ["Skin care", "Skin care"]}).to_csv(products, index=False)
            pd.DataFrame({"": [0, 1, 2], "rating": [5, 4, 2], "is_recommended": [1, 1, 0], "submission_time": ["2022-01-01", "2022-02-01", "2022-02-04"], "product_id": ["p1", "p1", "p2"], "review_text": ["private one", "private two", "private three"], "author_id": [11, 12, 13]}).to_csv(reviews, index=False)
            result = summarize_review_files((str(reviews),), str(products))
            self.assertEqual(result["review_rows_read"], 3)
            self.assertEqual(result["date"]["valid_n"], 3)
            self.assertEqual(result["product_level_mean_rating_by_category"][0]["n"], 2)
            self.assertNotIn("review_text", result)
            self.assertNotIn("author_id", result)


if __name__ == "__main__":
    unittest.main()
