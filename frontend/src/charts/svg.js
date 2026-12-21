/* SVG chart primitives: labels, scales and tooltips remain data-driven. */
(function (global) {
  function bars(data, { key = 'name', val = 'count', pct = false } = {}) {
    if (!data?.length) return '<div class="empty">No records available for this view.</div>';
    const width=610,height=220,left=124,right=36,top=8,bottom=24,row=(height-top-bottom)/data.length,max=Math.max(...data.map(x=>Number(x[val])||0),1);
    const marks=data.map((x,i)=>{const y=top+i*row+4,w=(width-left-right)*(Number(x[val])||0)/max,label=esc(x[key]);return `<text x="${left-8}" y="${y+row*.52+3}" text-anchor="end" class="chart-label">${label.length>22?label.slice(0,20)+'…':label}</text><rect class="chart-bar ${i%4===3?'alt':''}" x="${left}" y="${y}" width="${Math.max(2,w)}" height="${Math.max(7,row-8)}" rx="2"><title>${label}: ${fmt(x[val],1)}${pct?'%':''}</title></rect><text x="${left+w+6}" y="${y+row*.52+3}" class="chart-value">${fmt(x[val],pct?1:0)}${pct?'%':''}</text>`}).join('');
    return `<div class="chart-wrap"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart">${[0,1,2,3,4].map(i=>`<line class="chart-axis" x1="${left+i*(width-left-right)/4}" x2="${left+i*(width-left-right)/4}" y1="${top}" y2="${height-bottom}"/>`).join('')}${marks}</svg></div>`;
  }
  function scatter(points) {
    if(!points?.length)return '<div class="empty">Price and rating pairs are unavailable.</div>';
    const w=600,h=255,l=42,r=16,t=12,b=32,maxX=2000;
    const dots=points.map(p=>{const x=l+(w-l-r)*Math.log10(1+Math.min(p.price,maxX))/Math.log10(1+maxX),y=t+(h-t-b)*(5-p.rating)/4;return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.3" fill="#64785f" fill-opacity=".48"><title>Price ${money(p.price)} · rating ${fmt(p.rating,2)}</title></circle>`}).join('');
    return `<div class="chart-wrap chart-large"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Scatter plot of product price and catalogue rating">${[1,2,3,4,5].map(v=>{const y=t+(h-t-b)*(5-v)/4;return `<line x1="${l}" x2="${w-r}" y1="${y}" y2="${y}" class="chart-axis"/><text x="${l-9}" y="${y+3}" text-anchor="end" class="chart-label">${v}</text>`}).join('')}${dots}<line x1="${l}" x2="${w-r}" y1="${h-b}" y2="${h-b}" class="chart-axis"/><text x="${l}" y="${h-8}" class="chart-label">$0</text><text x="${l+(w-l-r)*Math.log10(51)/Math.log10(2001)}" y="${h-8}" text-anchor="middle" class="chart-label">$50</text><text x="${l+(w-l-r)*Math.log10(201)/Math.log10(2001)}" y="${h-8}" text-anchor="middle" class="chart-label">$200</text><text x="${w-r}" y="${h-8}" text-anchor="end" class="chart-label">$2,000</text></svg></div>`;
  }
  global.GlowGrowCharts = Object.freeze({ bars, scatter });
})(window);
