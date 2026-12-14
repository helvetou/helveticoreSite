/**
 * AI Economy widget — framework-free, no build step, no dependencies.
 * Fetches the Worker's /data JSON and renders KPI cards + SVG charts.
 *
 * Embed in any static page:
 *   <div data-economy-widget data-worker-url="https://<worker>.<subdomain>.workers.dev/data"></div>
 *   <script src="/assets/js/economy-widget.js" defer></script>
 */
(function () {
  'use strict';

  function initEconomyWidget(root, workerUrl) {
    root.classList.add('economy-widget-host');
    root.innerHTML = '<p class="economy-widget-loading">Loading\u2026</p>';
    fetch(workerUrl, { headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        render(root, data);
      })
      .catch(function (err) {
        root.innerHTML = '<p class="economy-widget-error">Data unavailable (' + escapeHtml(String(err)) + ')</p>';
      });
  }

  function render(root, d) {
    var updated = d.meta && d.meta.updatedAt ? relativeTime(d.meta.updatedAt) : 'unknown';
    var status = (d.meta && d.meta.sourcesStatus) || {};

    var kpis = [
      { label: 'Frontier output (proprietary)', value: '$' + fmt(d.tokenEconomy.frontierProprietaryAvgOut) + ' /1M', sub: 'vs $' + fmt(d.tokenEconomy.frontierOpenWeightAvgOut) + ' open-weight' },
      { label: 'Arbitrage ratio', value: d.tokenEconomy.arbitrageRatio ? d.tokenEconomy.arbitrageRatio.toFixed(1) + 'x' : '\u2014', sub: 'proprietary \u00f7 open-weight output' },
      { label: 'H100 spot (median)', value: '$' + fmt(d.gpuMarket.currentH100Median) + '/h', sub: 'floor $' + fmt(d.gpuMarket.currentH100Min) + '/h' },
      { label: 'Big Tech capex (latest Q)', value: '$' + fmt(d.hyperscalerCapex.latestQuarterTotalBillions) + 'B', sub: 'MSFT + GOOG + META + AMZN' },
    ];

    var statusChips = Object.keys(status).map(function (k) {
      return '<span class="economy-widget-status economy-widget-status--' + escapeHtml(status[k]) + '">' + escapeHtml(k) + '</span>';
    }).join('');

    root.innerHTML =
      '<div class="economy-widget">' +
        '<header class="economy-widget-head">' +
          '<strong>AI Economy</strong>' +
          '<span class="economy-widget-meta">updated ' + escapeHtml(updated) + '</span>' +
          '<span class="economy-widget-statuses">' + statusChips + '</span>' +
        '</header>' +
        '<div class="economy-widget-kpis">' + kpis.map(kpiHtml).join('') + '</div>' +
        '<div class="economy-widget-grid">' +
          '<figure class="economy-widget-panel"><figcaption>Token output price ($/1M, 90d)</figcaption>' + lineChart(d.tokenEconomy.history) + '</figure>' +
          '<figure class="economy-widget-panel"><figcaption>Big Tech capex ($B/quarter)</figcaption>' + barChart(d.hyperscalerCapex.quarters) + '</figure>' +
        '</div>' +
        '<div class="economy-widget-news">' + (d.newsFeed || []).map(newsHtml).join('') + '</div>' +
      '</div>';
  }

  function kpiHtml(k) {
    return '<div class="economy-widget-kpi">' +
      '<div class="economy-widget-kpi-label">' + escapeHtml(k.label) + '</div>' +
      '<div class="economy-widget-kpi-value">' + escapeHtml(k.value) + '</div>' +
      '<div class="economy-widget-kpi-sub">' + escapeHtml(k.sub) + '</div>' +
      '</div>';
  }

  function lineChart(history) {
    var pts = (history || []).filter(function (h) {
      return Number.isFinite(h.proprietaryOut) || Number.isFinite(h.openWeightOut);
    });
    if (pts.length < 2) return '<p class="economy-widget-empty">Not enough data yet</p>';

    var W = 460, H = 220, padL = 42, padR = 10, padT = 14, padB = 26;
    var max = 0;
    pts.forEach(function (p) {
      max = Math.max(max, p.proprietaryOut || 0, p.openWeightOut || 0);
    });
    var top = Math.max(max * 1.1, 0.001);
    var x = function (i) { return padL + (i * (W - padL - padR)) / (pts.length - 1); };
    var y = function (v) { return padT + (H - padT - padB) * (1 - v / top); };
    var line = function (k) {
      return pts.map(function (p, i) {
        return (i ? ' L ' : 'M') + x(i).toFixed(1) + ' ' + y(p[k] || 0).toFixed(1);
      }).join('');
    };
    var first = pts[0], last = pts[pts.length - 1];

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="token price chart">' +
      '<path d="' + line('proprietaryOut') + '" fill="none" stroke="#d97757" stroke-width="1.6"/>' +
      '<path d="' + line('openWeightOut') + '" fill="none" stroke="#10a37f" stroke-width="1.6"/>' +
      '<text x="' + padL + '" y="' + (padT - 2) + '" class="economy-widget-axis">' + fmt(top) + '</text>' +
      '<text x="' + padL + '" y="' + (H - 8) + '" class="economy-widget-axis">' + escapeHtml(first.date) + '</text>' +
      '<text x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end" class="economy-widget-axis">' + escapeHtml(last.date) + '</text>' +
      '<rect x="' + (W - padR - 122) + '" y="4" width="8" height="8" fill="#d97757"/>' +
      '<text x="' + (W - padR - 110) + '" y="12" class="economy-widget-legend">proprietary</text>' +
      '<rect x="' + (W - padR - 56) + '" y="4" width="8" height="8" fill="#10a37f"/>' +
      '<text x="' + (W - padR - 44) + '" y="12" class="economy-widget-legend">open-weight</text>' +
      '</svg>';
  }

  function barChart(quarters) {
    var qs = quarters || [];
    if (!qs.length) return '<p class="economy-widget-empty">No data yet</p>';

    var W = 460, H = 220, padL = 40, padR = 10, padT = 14, padB = 26;
    var max = 0;
    qs.forEach(function (q) { max = Math.max(max, q.total || 0); });
    var top = Math.max(max * 1.1, 1);
    var bw = (W - padL - padR) / qs.length;
    var colors = { msft: '#4285f4', goog: '#ea4335', meta: '#1877f2', amzn: '#ff9900' };
    var bars = '';
    var labels = '';

    qs.forEach(function (q, i) {
      var acc = 0;
      var x = padL + i * bw;
      ['msft', 'goog', 'meta', 'amzn'].forEach(function (k) {
        var h = ((q[k] || 0) / top) * (H - padT - padB);
        var yy = padT + (H - padT - padB) - h - acc;
        bars += '<rect x="' + (x + 1).toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + colors[k] + '"/>';
        acc += h;
      });
      labels += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" class="economy-widget-axis">' + escapeHtml(q.period) + '</text>';
    });

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="capex chart">' + bars + labels + '</svg>';
  }

  function newsHtml(item) {
    return '<a class="economy-widget-news-item" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="economy-widget-news-title">' + escapeHtml(item.title) + '</span>' +
      '<span class="economy-widget-news-meta">' + escapeHtml(item.source) + '</span>' +
      '</a>';
  }

  function fmt(n) {
    if (n === null || n === undefined || !Number.isFinite(n)) return '\u2014';
    var abs = Math.abs(n);
    if (abs >= 100) return n.toFixed(0);
    if (abs >= 10) return n.toFixed(1);
    if (abs >= 1) return n.toFixed(2);
    return n.toFixed(3);
  }

  function relativeTime(iso) {
    var t = Date.parse(iso);
    if (!Number.isFinite(t)) return '\u2014';
    var mins = Math.round((Date.now() - t) / 60000);
    if (mins < 60) return mins + 'm ago';
    var hrs = Math.round(mins / 60);
    if (hrs < 24) return hrs + 'h ago';
    return Math.round(hrs / 24) + 'd ago';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-economy-widget]').forEach(function (el) {
      var url = el.getAttribute('data-worker-url');
      if (url) initEconomyWidget(el, url);
    });
  });

  window.initEconomyWidget = initEconomyWidget;
})();
