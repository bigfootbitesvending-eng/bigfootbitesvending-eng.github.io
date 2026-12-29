/* ============================================================
   Bigfoot Bites: the Restock Run pages. The button names its own workflow:
     <button id="trigger-btn" data-webhook="...">Run Now</button>
   Load after /shared/config.js. A page on the new server has no config.js: its
   server adds the key, so the page sends none.
   ============================================================ */
(function () {
  var btn = document.getElementById('trigger-btn');
  var statusLine = document.getElementById('status-line');
  var webhook = btn.getAttribute('data-webhook');

  function setStatus(html, cls) {
    statusLine.className = cls || '';
    statusLine.innerHTML = html;
  }

  function formatTime(iso) {
    if (!iso) return '—';
    var when = new Date(iso);
    if (isNaN(when.getTime())) return '—';
    return when.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  // The last full day of sales the plan used, sent as yyyy-mm-dd. Read by its parts, so the time zone can't move the day.
  function formatDay(ymd) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || '');
    if (!m) return '—';
    return 'through ' + new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function row(label, value) {
    return '<div class="result-row"><span>' + label + '</span><span>' + value + '</span></div>';
  }

  // How fresh the numbers were. Only a run that reports them gets these rows.
  function freshRows(body) {
    if (!('stock_as_of' in body) && !('sales_through' in body)) return '';
    return row('Stock as of', formatTime(body.stock_as_of)) + row('Sales as of', formatDay(body.sales_through));
  }

  function box(text) {
    var div = document.createElement('div');
    div.className = 'result-box error-box';
    div.textContent = text;
    return div.outerHTML;
  }

  btn.addEventListener('click', function () {
    btn.disabled = true;
    setStatus('<span class="spinner"></span>Running — this can take up to 2 minutes. Leave this page open.', 'pending');

    var headers = { 'Content-Type': 'application/json' };
    if (typeof API_KEY !== 'undefined') headers['X-API-Key'] = API_KEY;
    fetch(webhook, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({})
    })
      .then(function (res) { return res.json().then(function (body) { return { ok: res.ok, body: body }; }); })
      .then(function (r) {
        if (r.ok) {
          setStatus(
            'Run complete.' +
            '<div class="result-box">' +
              row('Started', formatTime(r.body.triggered_at)) +
              row('Finished', formatTime(r.body.completed_at)) +
              freshRows(r.body) +
            '</div>',
            'success'
          );
        } else {
          setStatus('Run failed.' + box(JSON.stringify(r.body)), 'error');
        }
      })
      .catch(function (err) {
        setStatus('Run failed — request error.' + box(err.message), 'error');
      })
      .finally(function () { btn.disabled = false; });
  });
})();
