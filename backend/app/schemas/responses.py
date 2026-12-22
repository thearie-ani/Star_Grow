"""Stable documented shapes for the dataset APIs used by the browser."""
from typing import Any

from pydantic import BaseModel


class DatasetSummary(BaseModel):
    id: str
    name: str
    source: str
    source_url: str
    path: str
    file_bytes: int
    rows: int
    columns: int
    unit: str
    role: str
    missing: dict[str, int]
    preview: list[dict[str, Any]]
    fields: list[str]
    valid_ingredients: int | None = None
    review_files: int | None = None


class DatasetPreview(BaseModel):
    available: bool
    dataset_id: str
    columns: list[str]
    rows: list[dict[str, Any]]
    sample_is_first_rows: bool


class MissingColumn(BaseModel):
    column: str
    missing: int
    percent: float


class QualityReport(BaseModel):
    available: bool
    rows: int
    columns: int
    missing_by_column: list[MissingColumn]
    duplicate_key: str
    duplicate_key_rows: int | None
    exact_duplicate_rows: int
    key_note: str
