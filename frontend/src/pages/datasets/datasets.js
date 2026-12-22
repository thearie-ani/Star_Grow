/* Dataset Explorer page. Loads both source summaries, previews and quality reports. */
(function (global) {
  'use strict';

  const esc = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const n = (value, digits = 0) => value == null || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString('en-US', { maximumFractionDigits: digits });
  const empty = message => `<div class="empty">${esc(message)}</div>`;
  const header = () => `<div class="page-head"><div class="eyebrow">DATA SOURCES</div><h1 class="title">Dataset Explorer</h1><p class="subtitle">Inspect where each table came from, what one row represents, which fields it contains, and where information is missing.</p></div>`;

  function table(rows, columns) {
    if (!rows?.length) return empty('No preview rows were returned by the API.');
    const keys = columns || Object.keys(rows[0]);
    return `<div class="table-wrap"><table class="data-table"><thead><tr>${keys.map(key => `<th>${esc(key)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${keys.map(key => `<td>${esc(row[key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function fieldList(dataset, quality) {
    const fields = quality?.missing_by_column?.length
      ? quality.missing_by_column.map(field => ({ Field: field.column, Missing: n(field.missing), 'Missing %': `${n(field.percent, 1)}%` }))
      : (dataset.fields || []).map(field => ({ Field: field, Missing: 'Not returned', 'Missing %': 'Not returned' }));
    return table(fields, ['Field', 'Missing', 'Missing %']);
  }

  function datasetCard(dataset) {
    const quality = dataset.quality;
    const preview = dataset.preview;
    const qualityUnavailable = dataset.qualityError
      ? `<div class="insight"><strong>Quality report unavailable:</strong> ${esc(dataset.qualityError)}</div>`
      : `<div class="quality-list"><div><b>${n(quality?.rows ?? dataset.rows)}</b>rows</div><div><b>${n(quality?.columns ?? dataset.columns)}</b>columns</div><div><b>${n(quality?.exact_duplicate_rows)}</b>exact duplicate rows</div><div><b>${n(quality?.duplicate_key_rows)}</b>repeated ${esc(quality?.duplicate_key || 'key')} values</div></div>`;
    const previewMarkup = dataset.previewError
      ? empty(`Preview unavailable: ${dataset.previewError}`)
      : table(preview?.rows || dataset.preview_rows || []);
    const reviewNote = dataset.review_files == null ? '' : `<div class="insight">${n(dataset.review_files)} local review chunk files are associated with the Sephora source. Review rows are summarized separately from this product catalogue.</div>`;
    const source = dataset.source_url && /^https:\/\//i.test(dataset.source_url)
      ? `<a class="eyebrow" href="${esc(dataset.source_url)}" target="_blank" rel="noopener noreferrer">${esc(dataset.source)} ↗</a>`
      : `<span class="eyebrow">${esc(dataset.source || 'Source URL unavailable')}</span>`;
    const rows = preview?.rows || dataset.preview_rows || [];
    return `<article class="dataset-card"><div class="dataset-card-head"><div><h2>${esc(dataset.name)}</h2>${source}</div><div class="count">${n(dataset.rows)}</div></div>
      <p>${esc(dataset.role || 'Dataset description unavailable.')}</p><p class="panel-sub">File: <code>${esc(dataset.path || 'path not returned')}</code> · one row represents ${esc(dataset.unit || 'an unspecified observation')} · ${n(dataset.file_bytes / 1048576, 1)} MB locally</p>
      ${qualityUnavailable}${reviewNote}
      <details class="dataset-details"><summary>Show all ${n(quality?.columns ?? dataset.columns)} fields and missingness</summary>${fieldList(dataset, quality)}</details>
      <details class="dataset-details"><summary>Small source preview (${n(rows.length)} rows)</summary>${previewMarkup}</details>
      <p class="panel-sub">The preview is a small sample of source rows. IDs are reported for duplicates but are not automatically removed.</p>
    </article>`;
  }

  function render({ datasets, loading = false, error = null } = {}) {
    if (loading) return `<div class="loading"><span class="spinner"></span>Inspecting local datasets…</div>`;
    if (error) return empty(`Dataset information could not be loaded: ${error}`);
    if (!Array.isArray(datasets)) return empty('Dataset metadata is unavailable. Check that the local API is running.');
    if (!datasets.length) return empty('The API did not find any configured dataset files.');
    return `${header()}<div class="dataset-grid">${datasets.map(datasetCard).join('')}</div>
      <div class="data-note"><strong>Missing does not mean zero.</strong> Blank ingredient text means the source did not record a list. Numeric summaries exclude missing or invalid values only for calculations that need them; raw files stay in their original folders.</div>`;
  }

  async function load() {
    if (!global.GlowGrowApi) throw new Error('The shared Glow & Grow API client has not loaded.');
    const summaries = await global.GlowGrowApi.datasets();
    return Promise.all((summaries || []).map(async dataset => {
      const [qualityResult, previewResult] = await Promise.allSettled([
        global.GlowGrowApi.quality(dataset.id),
        global.GlowGrowApi.preview(dataset.id, 8),
      ]);
      return {
        ...dataset,
        quality: qualityResult.status === 'fulfilled' ? qualityResult.value : null,
        qualityError: qualityResult.status === 'rejected' ? qualityResult.reason?.message || 'Request failed.' : null,
        preview: previewResult.status === 'fulfilled' ? previewResult.value : null,
        previewError: previewResult.status === 'rejected' ? previewResult.reason?.message || 'Request failed.' : null,
      };
    }));
  }

  global.GlowGrowDatasetsPage = Object.freeze({ load, render });
})(window);
