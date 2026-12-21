/* Shared editorial components used by all journal sections. */
(function (global) {
  global.GlowGrowUI = Object.freeze({
    head: (kicker, title, description, extra = '') => `<div class="page-head"><div class="head-row"><div><div class="eyebrow">${kicker}</div><h1 class="title">${title}</h1><p class="subtitle">${description}</p></div>${extra}</div></div>`,
    stat: (label, value, caption) => `<div class="stat-card"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${caption}</div></div>`,
    note: content => `<div class="data-note">${content}</div>`,
    table: rows => {
      if (!rows?.length) return '<div class="empty">No records available for this view.</div>';
      const columns = Object.keys(rows[0]);
      return `<div class="table-wrap"><table class="data-table"><thead><tr>${columns.map(c => `<th>${esc(String(c).replaceAll('_',' '))}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${columns.map(c => `<td>${esc(row[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    },
  });
})(window);
