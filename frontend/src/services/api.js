/* Stable browser contract for the local FastAPI endpoints. */
(function (global) {
  async function request(path, options) {
    const response = await fetch(path, options);
    if (!response.ok) {
      let detail = `Request failed (${response.status})`;
      try { detail = (await response.json()).detail || detail; } catch (_) { /* keep status */ }
      throw new Error(detail);
    }
    return response.json();
  }

  global.GlowGrowApi = Object.freeze({
    overview: () => request('/api/overview'),
    datasets: () => request('/api/datasets'),
    preview: (id, limit = 10) => request(`/api/datasets/${encodeURIComponent(id)}/preview?limit=${limit}`),
    quality: id => request(`/api/datasets/${encodeURIComponent(id)}/quality`),
    ingredients: () => request('/api/ingredients'),
    ratings: () => request('/api/ratings'),
    statistics: () => request('/api/statistics'),
    findings: () => request('/api/findings'),
    reviews: () => request('/api/reviews'),
  });
})(window);
