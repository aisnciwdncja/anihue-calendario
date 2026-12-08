/* Calendario "¿Cuándo visitarnos?" — Reserva Añihue
   Se inserta en Squarespace con:
   <div id="anihue-cal"></div>
   <script src="https://USUARIO.github.io/anihue-calendario/widget.js" defer></script>
*/
(function () {
  var script = document.currentScript;
  var BASE = script ? script.src.replace(/widget\.js(\?.*)?$/, '') : './';
  var root = document.getElementById('anihue-cal');
  if (!root) return;

  var COLORS = {
    'Excelente': { bg: '#2E3A33', fg: '#FFFFFF', line: '#2E3A33' },
    'Regular': { bg: '#D9D2C3', fg: '#000000', line: '#D9D2C3' },
    'No recomendado': { bg: '#F0F0F0', fg: '#4A4A4A', line: '#C8C8C8' }
  };
  var ICONS = ['sun', 'partly', 'cloud', 'rain', 'heavyrain', 'wind', 'thermo', 'umbrella', 'sunrise', 'sunset'];

  var css = [
    '#anihue-cal{font-family:halyard-display,Figtree,system-ui,sans-serif;font-weight:300;letter-spacing:.05em;color:#000;max-width:1120px;margin:0 auto}',
    '#anihue-cal *{box-sizing:border-box}',
    '#anihue-cal .ac-ic{display:inline-block;flex-shrink:0;background-color:currentColor;-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center}',
    ICONS.map(function (n) { var u = 'url(' + BASE + 'icons/' + n + '.png)'; return '#anihue-cal .ac-i-' + n + '{-webkit-mask-image:' + u + ';mask-image:' + u + '}'; }).join(''),
    '#anihue-cal .ac-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:28px}',
    '#anihue-cal h2.ac-title{margin:0 0 8px;font-size:42px;line-height:1.1;font-weight:300;letter-spacing:.02em}',
    '#anihue-cal .ac-sub{margin:0;font-size:16px;line-height:1.6;color:#333}',
    '#anihue-cal .ac-upd{font-size:13px;color:#555}',
    '#anihue-cal .ac-bar{display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px;border-top:1px solid #DCDCDC;border-bottom:1px solid #DCDCDC;padding:16px 0;margin-bottom:28px;font-size:15px}',
    '#anihue-cal .ac-legend{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:13px;margin-left:auto}',
    '#anihue-cal .ac-legend span{display:flex;align-items:center;gap:6px}',
    '#anihue-cal .ac-sw{width:14px;height:14px}',
    '#anihue-cal .ac-wk{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin:0 0 12px}',
    '#anihue-cal .ac-wk h3{margin:0;font-size:22px;font-weight:300}',
    '#anihue-cal .ac-wk span{font-size:13px;color:#555}',
    '#anihue-cal .ac-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;margin-bottom:28px}',
    '@media(max-width:760px){#anihue-cal .ac-grid{grid-template-columns:repeat(4,minmax(0,1fr))}#anihue-cal h2.ac-title{font-size:32px}}',
    '@media(max-width:430px){#anihue-cal .ac-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '#anihue-cal button.ac-day{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px;border-radius:2px;text-align:left;min-height:150px;font:inherit;letter-spacing:.04em;font-weight:300;cursor:pointer;border:1px solid transparent;margin:0}',
    '#anihue-cal button.ac-day.ac-next{border:1px dashed #8A8A8A}',
    '#anihue-cal button.ac-day.ac-sel{box-shadow:0 0 0 2px #FAFAFA,0 0 0 4px #000}',
    '#anihue-cal .ac-top{display:flex;justify-content:space-between;align-items:flex-start;width:100%}',
    '#anihue-cal .ac-dow{font-size:12px;display:block}',
    '#anihue-cal .ac-num{font-size:22px;font-weight:400;line-height:1.1;display:block}',
    '#anihue-cal .ac-lab{font-size:12px;font-weight:500;line-height:1.2}',
    '#anihue-cal .ac-row{display:flex;align-items:center;gap:4px;font-size:12px}',
    '#anihue-cal .ac-panel{background:#fff;border:1px solid #DCDCDC;padding:32px;display:flex;flex-direction:column;gap:28px}',
    '@media(max-width:600px){#anihue-cal .ac-panel{padding:20px}#anihue-cal .ac-pr{align-items:flex-start}}',
    '#anihue-cal .ac-ptop{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:20px}',
    '#anihue-cal .ac-pl{flex:1 1 420px;min-width:0;display:flex;flex-direction:column;gap:12px}',
    '#anihue-cal .ac-pt{display:flex;align-items:center;gap:14px}',
    '#anihue-cal .ac-pt h3{margin:0;font-size:28px;line-height:1.2;font-weight:300}',
    '#anihue-cal .ac-verdict{margin:0;font-size:20px;line-height:1.45;max-width:640px}',
    '#anihue-cal .ac-pr{display:flex;flex-direction:column;align-items:flex-end;gap:10px;font-size:13px;color:#333}',
    '#anihue-cal .ac-chip{font-size:13px;font-weight:400;padding:6px 14px;border-radius:300px}',
    '#anihue-cal .ac-sun{display:flex;align-items:center;gap:14px}',
    '#anihue-cal .ac-sun span{display:flex;align-items:center;gap:6px}',
    '#anihue-cal .ac-win{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 20px;border-top:1px solid #DCDCDC;border-bottom:1px solid #DCDCDC;padding:18px 0}',
    '#anihue-cal .ac-k{font-size:13px;color:#555}',
    '#anihue-cal .ac-big{font-size:26px}',
    '#anihue-cal .ac-scroll{overflow-x:auto}',
    '#anihue-cal .ac-hours{min-width:640px}',
    '#anihue-cal .ac-hgrid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr))}',
    '#anihue-cal .ac-h{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 4px}',
    '#anihue-cal .ac-h.ac-on{background:#EEF0EC}',
    '#anihue-cal .ac-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px}',
    '#anihue-cal .ac-facts div{display:flex;flex-direction:column;gap:4px;border-left:1px solid #DCDCDC;padding-left:12px}',
    '#anihue-cal .ac-facts b{font-size:16px;font-weight:400}',
    '#anihue-cal .ac-foot{margin-top:16px;font-size:12px;color:#555}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function ic(name, size, extra) { return '<span class="ac-ic ac-i-' + name + '" style="width:' + size + 'px;height:' + size + 'px' + (extra || '') + '" aria-hidden="true"></span>'; }
  function arrow(deg) { return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(' + deg + ' 12 12)"><path d="M12 4v16M6 14l6 6 6-6"/></g></svg>'; }
  function dec(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); }
  function mm(x) { return Math.round(x * 10) % 10 === 0 ? String(Math.round(x)) : dec(x); }
  function evs(a) { return a.map(function (e) { return e.t + ' (' + dec(e.h) + ' m)'; }).join('  ·  ') || '–'; }

  var data, picked;

  function card(d) {
    var c = COLORS[d.label];
    return '<button type="button" class="ac-day' + (d.i >= 7 ? ' ac-next' : '') + (d.i === picked ? ' ac-sel' : '') + '" data-i="' + d.i + '" style="background:' + c.bg + ';color:' + c.fg + '" aria-pressed="' + (d.i === picked) + '" aria-label="' + d.dowFull + ' ' + d.day + ': ' + d.label + '">' +
      '<div class="ac-top"><div><span class="ac-dow">' + d.dow + '</span><span class="ac-num">' + d.day + '</span></div>' + ic(d.icon, 28) + '</div>' +
      '<span class="ac-lab">' + d.label + '</span>' +
      '<span class="ac-row">' + ic('wind', 18) + dec(d.ws) + ' m/s ' + d.dir + '</span>' +
      '<span class="ac-row">' + ic('thermo', 18) + d.tmin + '° / ' + d.tmax + '°</span>' +
      '<span class="ac-row">' + ic('umbrella', 18) + mm(d.mm) + ' mm</span>' +
      '</button>';
  }

  function panel(d) {
    var c = COLORS[d.label];
    var lo = data.tideRange[0], hi = data.tideRange[1];
    var x = function (m) { return ((m / 60 - 5) / 16 * 800).toFixed(1); };
    var y = function (h) { return (76 - (h - lo) / (hi - lo || 1) * 70).toFixed(1); };
    var line = d.curve.map(function (p, k) { return (k ? 'L' : 'M') + x(p[0]) + ',' + y(p[1]); }).join(' ');
    var band = d.window ? '<rect x="' + x(d.window.fromMin) + '" y="0" width="' + (x(d.window.toMin) - x(d.window.fromMin)).toFixed(1) + '" height="80" fill="#EEF0EC"/>' : '';
    var hours = d.hours.map(function (h) {
      var m = +h.hour.slice(0, 2) * 60;
      var on = d.window && m + 60 > d.window.fromMin && m - 60 < d.window.toMin;
      return '<div class="ac-h' + (on ? ' ac-on' : '') + '"><span style="font-size:12px;color:#555">' + h.hour + '</span>' + ic(h.icon, 26) +
        '<span style="font-size:17px;font-weight:400">' + h.temp + '</span><span class="ac-row" style="gap:3px">' + arrow(h.deg) + h.ws + '</span>' +
        '<span style="font-size:12px;color:#333">' + h.tide + '</span></div>';
    }).join('');
    var win = d.window
      ? '<span class="ac-big">' + d.window.from + ' – ' + d.window.to + '</span><span style="font-size:14px;color:#333">' + d.window.why + '</span>'
      : '<span style="font-size:18px">Hoy no recomendamos navegar hacia la reserva.</span>';
    return '<div class="ac-panel" aria-live="polite">' +
      '<div class="ac-ptop"><div class="ac-pl"><div class="ac-pt">' + ic(d.icon, 40) + '<h3>' + d.dowFull + ' ' + d.day + ' de ' + d.month + '</h3></div>' +
      '<p class="ac-verdict">' + d.verdict + '</p></div>' +
      '<div class="ac-pr"><span class="ac-chip" style="background:' + c.bg + ';color:' + c.fg + ';border:1px solid ' + c.line + '">' + d.label + '</span>' +
      '<div class="ac-sun"><span>' + ic('sunrise', 20) + d.sunrise + '</span><span>' + ic('sunset', 20) + d.sunset + '</span></div></div></div>' +
      '<div class="ac-win"><span class="ac-k">Mejor momento para llegar</span>' + win + '</div>' +
      '<div><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px"><span class="ac-k">Hora a hora</span><span style="font-size:12px;color:#555">Temperatura · viento · altura de marea</span></div>' +
      '<div class="ac-scroll"><div class="ac-hours"><div class="ac-hgrid">' + hours + '</div>' +
      '<svg viewBox="0 0 800 80" preserveAspectRatio="none" width="100%" height="80" style="display:block" role="img" aria-label="Curva de marea entre 05:00 y 21:00">' + band +
      '<path d="' + line + ' L' + x(d.curve[d.curve.length - 1][0]) + ',80 L' + x(d.curve[0][0]) + ',80 Z" fill="#E4E4E4"/>' +
      '<path d="' + line + '" fill="none" stroke="#000" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg></div></div></div>' +
      '<div class="ac-facts"><div><span class="ac-k">Marea alta</span><b>' + evs(d.highs) + '</b></div><div><span class="ac-k">Marea baja</span><b>' + evs(d.lows) + '</b></div>' +
      '<div><span class="ac-k">Viento máximo</span><b>' + dec(d.ws) + ' m/s ' + d.dir + '</b></div><div><span class="ac-k">Lluvia del día</span><b>' + mm(d.mm) + ' mm</b></div></div>' +
      '</div>';
  }

  function render() {
    var days = data.days;
    var upd = new Date(data.updated);
    var updTxt = upd.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'America/Santiago' }) + ', ' +
      upd.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Santiago' });
    var best = data.best.map(function (i) { return days[i].dow + ' ' + days[i].day; }).join(' · ');
    root.innerHTML =
      '<div class="ac-head"><div style="max-width:640px"><h2 class="ac-title">¿Cuándo visitarnos?</h2>' +
      '<p class="ac-sub">Los mejores días de las próximas dos semanas, según el viento, las mareas y la lluvia.</p></div>' +
      '<span class="ac-upd">' + (data.mock ? 'Datos de ejemplo · ' : '') + 'Actualizado: ' + updTxt + '</span></div>' +
      '<div class="ac-bar"><span><span style="font-weight:500">Mejores días:</span> ' + best + '</span><div class="ac-legend">' +
      '<span><span class="ac-sw" style="background:#2E3A33"></span>Excelente</span><span><span class="ac-sw" style="background:#D9D2C3"></span>Regular</span>' +
      '<span><span class="ac-sw" style="background:#F0F0F0;border:1px solid #C8C8C8"></span>No recomendado</span></div></div>' +
      '<div class="ac-wk"><h3>Esta semana</h3><span>Pronóstico confiable</span></div>' +
      '<div class="ac-grid">' + days.slice(0, 7).map(card).join('') + '</div>' +
      '<div class="ac-wk"><h3>Próxima semana</h3><span>Tendencia: el pronóstico puede cambiar</span></div>' +
      '<div class="ac-grid">' + days.slice(7).map(card).join('') + '</div>' +
      panel(days[picked]) +
      '<p class="ac-foot">Clima: Open-Meteo · Mareas: WorldTides · Pronóstico referencial; confirma tu viaje con la reserva.</p>';
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button.ac-day');
    if (!b) return;
    picked = +b.getAttribute('data-i');
    render();
    var p = root.querySelector('.ac-panel');
    if (p && window.innerWidth < 760) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  root.innerHTML = '<p style="font-family:inherit;color:#555">Cargando pronóstico…</p>';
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
