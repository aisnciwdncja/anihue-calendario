/* Calendario "¿Cuándo visitarnos?" — Reserva Añihue
   Se inserta en Squarespace con:
   <div id="anihue-cal"></div>
   <script src="https://aisnciwdncja.github.io/anihue-calendario/widget.js" defer></script>
*/
(function () {
  var script = document.currentScript;
  var BASE = script ? script.src.replace(/widget\.js(\?.*)?$/, '') : './';
  var root = document.getElementById('anihue-cal');
  if (!root) return;

  var COLORS = {
    'Excelente': { bg: '#2E3A33', fg: '#FFFFFF' },
    'Regular': { bg: '#D9D2C3', fg: '#000000' },
    'No recomendado': { bg: '#F0F0F0', fg: '#4A4A4A' }
  };
  var SKY = { sun: 'Despejado', partly: 'Parcialmente nublado', cloud: 'Nublado', rain: 'Lluvia', heavyrain: 'Lluvia intensa' };
  var CLOUD = { sun: 10, partly: 45, cloud: 85, rain: 95, heavyrain: 100 }; // solo si data.json aún no trae nubosidad
  var DIRW = { N: 'Norte', NNE: 'Nor-noreste', NE: 'Noreste', ENE: 'Este-noreste', E: 'Este', ESE: 'Este-sureste', SE: 'Sureste', SSE: 'Sur-sureste', S: 'Sur', SSO: 'Sur-suroeste', SO: 'Suroeste', OSO: 'Oeste-suroeste', O: 'Oeste', ONO: 'Oeste-noroeste', NO: 'Noroeste', NNO: 'Nor-noroeste' };
  var ICONS = ['sun', 'partly', 'cloud', 'rain', 'heavyrain', 'wind', 'thermo', 'umbrella', 'sunrise', 'sunset'];

  var css = [
    '#anihue-cal{font-family:halyard-display,Figtree,system-ui,sans-serif;font-weight:300;letter-spacing:.05em;color:#000;max-width:1120px;margin:0 auto;display:flex;flex-direction:column;gap:32px}',
    '#anihue-cal *{box-sizing:border-box}',
    '#anihue-cal .ac-ic{display:inline-block;flex-shrink:0;background-color:currentColor;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center}',
    ICONS.map(function (n) { var u = 'url(' + BASE + n + '.png)'; return '#anihue-cal .ac-i-' + n + '{-webkit-mask-image:' + u + ';mask-image:' + u + '}'; }).join(''),
    '#anihue-cal .ac-mock{align-self:flex-end;background:#DCDCDC;font-size:13px;font-weight:400;padding:6px 14px;border-radius:300px}',
    '#anihue-cal .ac-bar{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px 16px;border-top:1px solid #DCDCDC;border-bottom:1px solid #DCDCDC;padding:16px 0;font-size:13px}',
    '#anihue-cal .ac-bar span{display:flex;align-items:center;gap:6px}',
    '#anihue-cal .ac-sw{width:14px;height:14px}',
    '#anihue-cal .ac-week{display:flex;flex-direction:column;gap:12px}',
    '#anihue-cal .ac-note{font-size:13px;color:#555}',
    '#anihue-cal .ac-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}',
    '@media(max-width:760px){#anihue-cal .ac-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}',
    '@media(max-width:430px){#anihue-cal .ac-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '#anihue-cal button.ac-day{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px;border-radius:2px;text-align:left;min-height:128px;font:inherit;letter-spacing:.04em;font-weight:300;cursor:pointer;border:1px solid transparent;margin:0}',
    '#anihue-cal button.ac-day.ac-next{border:1px dashed #8A8A8A}',
    '#anihue-cal button.ac-day.ac-sel{box-shadow:0 0 0 2px #FAFAFA,0 0 0 4px #000}',
    '#anihue-cal .ac-top{display:flex;justify-content:space-between;align-items:flex-start;width:100%}',
    '#anihue-cal .ac-dow{font-size:12px;display:block}',
    '#anihue-cal .ac-num{font-size:22px;font-weight:400;line-height:1.1;display:block}',
    '#anihue-cal .ac-lab{font-size:12px;font-weight:500;line-height:1.2}',
    '#anihue-cal .ac-win{display:flex;flex-direction:column;gap:2px;margin-top:auto}',
    '#anihue-cal .ac-win small{font-size:11px;opacity:.8}',
    '#anihue-cal .ac-win b{font-size:16px;font-weight:400}',
    '@media(max-width:430px){#anihue-cal .ac-win b{font-size:13px;letter-spacing:0;white-space:nowrap}#anihue-cal button.ac-day{padding:10px}}',
    '#anihue-cal .ac-panel{background:#fff;border:1px solid #DCDCDC;padding:32px;display:flex;flex-direction:column;gap:28px}',
    '@media(max-width:600px){#anihue-cal .ac-panel{padding:20px}}',
    '#anihue-cal .ac-ph{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px}',
    '#anihue-cal .ac-ph h3{margin:0;font-size:28px;line-height:1.2;font-weight:300}',
    '#anihue-cal .ac-chip{font-size:13px;font-weight:400;padding:6px 14px;border-radius:300px;color:#333;background:#D2D2D2}',
    '#anihue-cal .ac-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}',
    '#anihue-cal .ac-tile{background:#F5F5F3;padding:20px;display:flex;flex-direction:column;gap:14px}',
    '#anihue-cal .ac-tt{display:flex;align-items:center;gap:8px;font-size:13px;color:#555}',
    '#anihue-cal .ac-big{display:flex;align-items:baseline;gap:10px}',
    '#anihue-cal .ac-big b{font-size:44px;font-weight:300;line-height:1}',
    '#anihue-cal .ac-big span{font-size:15px;color:#555}',
    '#anihue-cal .ac-col{display:flex;flex-direction:column;gap:6px}',
    '#anihue-cal .ac-track{position:relative;height:8px;background:#E4E4E4;border-radius:300px;overflow:hidden}',
    '#anihue-cal .ac-track i{position:absolute;top:0;height:8px;border-radius:300px}',
    '#anihue-cal .ac-scale{display:flex;justify-content:space-between;font-size:11px;color:#555}',
    '#anihue-cal .ac-s13{font-size:13px}',
    '#anihue-cal .ac-tl{display:flex;flex-direction:column;gap:10px}',
    '#anihue-cal .ac-tlh{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px}',
    '#anihue-cal .ac-tlr{display:flex;align-items:center;gap:12px}',
    '#anihue-cal .ac-sun{display:flex;align-items:center;gap:4px;font-size:12px;color:#555}',
    '#anihue-cal .ac-line{position:relative;flex:1 1 auto;height:40px}',
    '#anihue-cal .ac-line i{position:absolute;top:14px;height:12px;border-radius:300px}',
    '#anihue-cal .ac-line em{position:absolute;top:30px;font-size:10px;font-style:normal;color:#555;transform:translateX(-50%)}',
    '@media(max-width:500px){#anihue-cal .ac-line em:nth-of-type(even){display:none}}',
    '#anihue-cal .ac-foot{margin:0;font-size:12px;color:#555}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function ic(name, size) { return '<span class="ac-ic ac-i-' + name + '" style="width:' + size + 'px;height:' + size + 'px" aria-hidden="true"></span>'; }
  function dec(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); }
  function mm(x) { return Math.round(x * 10) % 10 === 0 ? String(Math.round(x)) : dec(x); }
  function r30(m) { var v = Math.round(m / 30) * 30; return String(Math.floor(v / 60)).padStart(2, '0') + ':' + (v % 60 ? '30' : '00'); }
  function toMin(t) { return +t.slice(0, 2) * 60 + +t.slice(3, 5); }
  function pct(m) { return Math.max(0, Math.min(100, (m - 300) / 1020 * 100)); }

  var data, picked;

  function card(d) {
    var c = COLORS[d.label], w = d.window;
    return '<button type="button" class="ac-day' + (d.i >= 7 ? ' ac-next' : '') + (d.i === picked ? ' ac-sel' : '') + '" data-i="' + d.i + '" style="background:' + c.bg + ';color:' + c.fg + '" aria-pressed="' + (d.i === picked) + '" aria-label="' + d.dowFull + ' ' + d.day + ': ' + d.label + '">' +
      '<div class="ac-top"><div><span class="ac-dow">' + d.dow + '</span><span class="ac-num">' + d.day + '</span></div>' + ic(d.icon, 28) + '</div>' +
      '<span class="ac-lab">' + d.label + '</span>' +
      '<span class="ac-win"><small>' + (w ? 'Mejor horario' : 'Sin buen horario') + '</small><b>' + (w ? r30(w.fromMin) + ' – ' + r30(w.toMin) : '—') + '</b></span>' +
      '</button>';
  }

  function panel(d) {
    var w = d.window;
    var rainLevel = d.mm === 0 ? 0 : d.mm < 2 ? 1 : d.mm < 5 ? 2 : d.mm < 10 ? 3 : d.mm < 20 ? 4 : 5;
    var rainWord = ['Sin lluvia', 'Llovizna', 'Lluvia débil', 'Lluvia moderada', 'Lluvia fuerte', 'Lluvia intensa'][rainLevel];
    var windLevel = d.ws < 2 ? 1 : d.ws < 4 ? 2 : d.ws < 6 ? 3 : d.ws < 9 ? 4 : 5;
    var windWord = ['', 'Calma', 'Suave', 'Moderado', 'Fuerte', 'Muy fuerte'][windLevel];
    var cloud = d.cloud != null ? d.cloud : (CLOUD[d.icon] != null ? CLOUD[d.icon] : 60);
    var drops = [0, 1, 2, 3, 4].map(function (k) { return '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z" fill="' + (k < rainLevel ? '#000' : 'none') + '" stroke="#000" stroke-width="1.5"/></svg>'; }).join('');
    var bars = [0, 1, 2, 3, 4].map(function (k) { return '<span style="display:block;width:6px;height:' + (6 + k * 4) + 'px;background:' + (k < windLevel ? '#000' : '#DCDCDC') + '"></span>'; }).join('');
    var sr = toMin(d.sunrise), ss = toMin(d.sunset);
    var w0 = w ? Math.round(w.fromMin / 30) * 30 : 0, w1 = w ? Math.round(w.toMin / 30) * 30 : 0;
    var ticks = [6, 9, 12, 15, 18, 21].map(function (h) { return '<em style="left:' + pct(h * 60).toFixed(1) + '%">' + String(h).padStart(2, '0') + ':00</em>'; }).join('');
    var upd = new Date(data.updated);
    var updTxt = upd.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'America/Santiago' }) + ', ' +
      upd.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Santiago' });

    return '<div class="ac-panel" aria-live="polite">' +
      '<div class="ac-ph"><h3>' + d.dowFull + ' ' + d.day + ' de ' + d.month + '</h3><span class="ac-chip">' + d.label + '</span></div>' +
      '<div class="ac-tiles">' +
        '<div class="ac-tile"><div class="ac-tt">' + ic('thermo', 22) + 'Temperatura</div>' +
          '<div class="ac-big"><b>' + d.tmax + '°</b><span>mín ' + d.tmin + '°</span></div>' +
          '<div class="ac-col"><div class="ac-track" style="overflow:visible"><i style="background:#000;left:' + Math.max(0, d.tmin / 30 * 100).toFixed(1) + '%;width:' + Math.max(2, (d.tmax - d.tmin) / 30 * 100).toFixed(1) + '%"></i></div>' +
          '<div class="ac-scale"><span>0°</span><span>15°</span><span>30°</span></div></div></div>' +
        '<div class="ac-tile"><div class="ac-tt">' + ic('umbrella', 22) + 'Lluvia</div>' +
          '<div class="ac-big"><b>' + mm(d.mm) + '</b><span>mm</span></div>' +
          '<div class="ac-col"><div style="display:flex;gap:4px">' + drops + '</div><span class="ac-s13">' + rainWord + '</span></div></div>' +
        '<div class="ac-tile"><div class="ac-tt">Cielo</div>' +
          '<div style="display:flex;align-items:center;gap:14px">' + ic(d.icon, 48) + '<span style="font-size:17px;line-height:1.3">' + SKY[d.icon] + '</span></div>' +
          '<div class="ac-col"><div class="ac-track"><i style="background:#8A8A8A;left:0;width:' + cloud + '%;border-radius:0"></i></div><span class="ac-s13">' + cloud + '% de nubes</span></div></div>' +
        '<div class="ac-tile"><div class="ac-tt">' + ic('wind', 22) + 'Viento</div>' +
          '<div style="display:flex;align-items:center;gap:16px">' +
            '<svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Viento desde el ' + DIRW[d.dir].toLowerCase() + '"><circle cx="32" cy="32" r="28" fill="#fff" stroke="#C8C8C8"/><text x="32" y="12" text-anchor="middle" font-size="9" fill="#555" font-family="Figtree,sans-serif">N</text><g transform="rotate(' + d.deg + ' 32 32)"><path d="M32 14v34M25 40l7 8 7-8" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>' +
            '<div style="display:flex;flex-direction:column;gap:2px"><span style="font-size:36px;font-weight:300;line-height:1">' + dec(d.ws) + '</span><span style="font-size:13px;color:#555">m/s · ' + DIRW[d.dir] + '</span></div></div>' +
          '<div style="display:flex;align-items:flex-end;gap:10px;flex-wrap:wrap"><div style="display:flex;align-items:flex-end;gap:3px">' + bars + '</div><span class="ac-s13">' + windWord + '</span>' +
          (d.northHit ? '<span style="font-size:11px;font-weight:500;padding:2px 8px;border-radius:300px;background:#000;color:#fff">Viento norte</span>' : '') + '</div></div>' +
      '</div>' +
      '<div class="ac-tl"><div class="ac-tlh"><span style="font-size:15px;font-weight:400">Mejor momento para visitar</span>' +
        (w ? '<span style="font-size:22px">' + r30(w.fromMin) + ' – ' + r30(w.toMin) + '</span>' : '<span style="font-size:15px;color:#4A4A4A">Hoy no recomendamos navegar hacia la reserva</span>') + '</div>' +
        '<div class="ac-tlr"><span class="ac-sun">' + ic('sunrise', 20) + d.sunrise + '</span>' +
          '<div class="ac-line"><i style="left:0;right:0;background:#EEEEEE"></i>' +
          '<i style="background:#E1E5DE;left:' + pct(sr).toFixed(1) + '%;width:' + (pct(ss) - pct(sr)).toFixed(1) + '%"></i>' +
          (w ? '<i style="background:#2E3A33;left:' + pct(w0).toFixed(1) + '%;width:' + (pct(w1) - pct(w0)).toFixed(1) + '%"></i>' : '') + ticks + '</div>' +
          '<span class="ac-sun">' + ic('sunset', 20) + d.sunset + '</span></div></div>' +
      '<p class="ac-foot">Clima: Open-Meteo | Mareas: WorldTides | Actualizado: ' + updTxt + '</p>' +
      '</div>';
  }

  function render() {
    var days = data.days;
    root.innerHTML =
      (data.mock ? '<span class="ac-mock">Datos de ejemplo</span>' : '') +
      '<div class="ac-bar"><span><span class="ac-sw" style="background:#2E3A33"></span>Excelente</span><span><span class="ac-sw" style="background:#D9D2C3"></span>Regular</span>' +
      '<span><span class="ac-sw" style="background:#F0F0F0;border:1px solid #C8C8C8"></span>No recomendado</span></div>' +
      '<div class="ac-week"><span class="ac-note">Pronostico teorico próximos días</span><div class="ac-grid">' + days.slice(0, 7).map(card).join('') + '</div></div>' +
      '<div class="ac-week"><div class="ac-grid">' + days.slice(7).map(card).join('') + '</div></div>' +
      panel(days[picked]);
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button.ac-day');
    if (!b) return;
    picked = +b.getAttribute('data-i');
    render();
    var p = root.querySelector('.ac-panel');
    if (p && window.innerWidth < 760) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  root.innerHTML = '<p style="color:#555">Cargando pronóstico…</p>';
  fetch(BASE + 'data.json?v=' + Math.floor(Date.now() / 3600000))
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) {
      data = j;
      picked = 0;
      data.days.slice(0, 7).forEach(function (d) { if (d.score > data.days[picked].score) picked = d.i; });
      render();
    })
    .catch(function () { root.innerHTML = '<p style="color:#555">No pudimos cargar el pronóstico en este momento.</p>'; });
})();
