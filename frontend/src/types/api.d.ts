export interface DatasetSummary {
  id: string;
  name: string;
  source: string;
  source_url: string;
  path: string;
  file_bytes: number;
  rows: number;
  columns: number;
  unit: string;
  role: string;
  fields: string[];
  missing: Record<string, number>;
  preview: Array<Record<string, unknown>>;
  valid_ingredients?: number;
  review_files?: number;
}

export interface DatasetPreview {
  available: boolean;
  dataset_id: string;
  columns: string[];
  rows: Array<Record<string, unknown>>;
  sample_is_first_rows: boolean;
}

export interface MissingColumn {
  column: string;
  missing: number;
  percent: number;
}

export interface DatasetQuality {
  available: boolean;
  rows: number;
  columns: number;
  missing_by_column: MissingColumn[];
  duplicate_key: string;
  duplicate_key_rows: number | null;
  exact_duplicate_rows: number;
  key_note: string;
}

export interface NumericSummary {
  n: number;
  mean?: number;
  median?: number;
  sd?: number;
  min?: number;
  q1?: number;
  q3?: number;
  max?: number;
}
