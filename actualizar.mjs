// Calendario "¿Cuándo visitarnos?" — Reserva Añihue
// Descarga el pronóstico de Open-Meteo y las mareas de WorldTides,
// calcula el puntaje de cada día y guarda data.json.
//
// Uso:
//   WORLDTIDES_KEY=tu_clave node actualizar.mjs   (datos reales)
//   node actualizar.mjs --mock                     (datos simulados, sin internet)

import { writeFile } from 'node:fs/promises';

// ─── CONFIGURACIÓN ──────────────────────────────────────────────
const CONFIG = {
  // Punto de llegada a la reserva. CONFIRMAR: valores aproximados (Raúl Marín Balmaceda).
  lat: -43.77,
  lon: -72.95,
  timezone: 'America/Santiago',
  days: 14,

  // Horario de visita (horas de luz útiles) para evaluar viento y marea.
  visitStart: 10,   // 07:00
  visitEnd: 19,    // 21:00

  // Viento (m/s). El viento norte sobre este límite resta fuerte.
  northLimit: 5,
  // Otros vientos empiezan a restar fuerte sobre este valor.
  otherLimit: 8,
  // Sector que cuenta como "viento norte" (grados): de 315° (NO) a 45° (NE).
  northFrom: 315,
  northTo: 45,

  // Lluvia: solo resta desde aquí (mm en el día) y llega a 0 puntos en rainZero.
  rainFrom: 10,
  rainZero: 25,
  // Lluvia muy fuerte: sobre rainMaxRegular mm el día no pasa de Regular;
  // sobre rainNoGo mm queda No recomendado. Con null se desactiva.
  rainMaxRegular: 30,
  rainNoGo: 40,

  // Marea: alturas (m) para 0 y 35 puntos (marea alta más alta del horario de visita).
  // Con null se calculan solas comparando las dos semanas.
  tideLow: 1.8,
  tideHigh: 3.2,

  // Categorías
  excellentFrom: 80,
  regularFrom: 45,

  out: 'data.json',
};
// ────────────────────────────────────────────────────────────────

const MOCK = process.argv.includes('--mock');
const KEY = process.env.WORLDTIDES_KEY;

const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DOW_FULL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
const DIR_WORD = { N: 'norte', NNE: 'nor-noreste', NE: 'noreste', ENE: 'este-noreste', E: 'este', ESE: 'este-sureste', SE: 'sureste', SSE: 'sur-sureste', S: 'sur', SSO: 'sur-suroeste', SO: 'suroeste', OSO: 'oeste-suroeste', O: 'oeste', ONO: 'oeste-noroeste', NO: 'noroeste', NNO: 'nor-noroeste' };

const clamp = (x) => Math.max(0, Math.min(1, x));
const r1 = (x) => Math.round(x * 10) / 10;
const dec = (x) => r1(x).toFixed(1).replace('.', ',');
const mmTxt = (x) => (Math.round(x * 10) % 10 === 0 ? String(Math.round(x)) : dec(x));
const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
const dirOf = (deg) => DIRS[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16];
const isNorth = (deg) => (CONFIG.northFrom > CONFIG.northTo ? deg >= CONFIG.northFrom || deg <= CONFIG.northTo : deg >= CONFIG.northFrom && deg <= CONFIG.northTo);

// Códigos de clima WMO → íconos
function iconFor(code, mm) {
  if ([0, 1].includes(code)) return 'sun';
  if (code === 2) return 'partly';
  if ([3, 45, 48].includes(code)) return 'cloud';
  if (code >= 95) return 'heavyrain';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 71 && code <= 77) || code === 85 || code === 86) {
    return mm > CONFIG.rainFrom ? 'heavyrain' : 'rain';
  }
  return 'cloud';
}

// Puntos de viento (máx. 50)
const windNorth = (v) => (v <= CONFIG.northLimit ? 50 - 2 * v : Math.max(0, 40 - (v - CONFIG.northLimit) * 13));
const windOther = (v) => (v <= CONFIG.otherLimit ? 50 - 1.5 * v : Math.max(0, 38 - (v - CONFIG.otherLimit) * 8));

// ─── DESCARGA DE DATOS ─────────────────────────────────────────
async function getWeather() {
  if (MOCK) return mockWeather();
  const p = new URLSearchParams({
    latitude: CONFIG.lat, longitude: CONFIG.lon, timezone: CONFIG.timezone,
    forecast_days: CONFIG.days, wind_speed_unit: 'ms',
    hourly: 'temperature_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset',
  });
  const r = await fetch('https://api.open-meteo.com/v1/forecast?' + p);
  if (!r.ok) throw new Error('Open-Meteo respondió ' + r.status + ': ' + (await r.text()));
  return r.json();
}

async function getTides(start, length) {
  if (MOCK) return mockTides(start, length);
  if (!KEY) throw new Error('Falta la clave WORLDTIDES_KEY (agrégala como secreto en GitHub).');
  const p = new URLSearchParams({ lat: CONFIG.lat, lon: CONFIG.lon, start, length, step: 1800, datum: 'LAT', key: KEY });
  const r = await fetch('https://www.worldtides.info/api/v3?heights&extremes&' + p);
  const j = await r.json();
  if (j.status !== 200) throw new Error('WorldTides respondió ' + j.status + ': ' + (j.error || 'error desconocido'));
  return j;
}

// Hora local (fecha y minuto del día) de un timestamp UNIX
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: CONFIG.timezone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function local(dt) {
  const p = Object.fromEntries(fmt.formatToParts(new Date(dt * 1000)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}

// ─── CÁLCULO ───────────────────────────────────────────────────
async function main() {
  const W = await getWeather();
  const dates = W.daily.time.slice(0, CONFIG.days);
  const start = Date.parse(dates[0] + 'T00:00:00Z') / 1000 - W.utc_offset_seconds;
  const T = await getTides(start, (CONFIG.days + 1) * 86400);

  const heights = T.heights.map((h) => ({ ...local(h.dt), h: h.height }));
  const extremes = T.extremes.map((e) => ({ ...local(e.dt), h: e.height, high: /high/i.test(e.type) }));
  const allH = heights.map((x) => x.h);
  const tideMin = Math.min(...allH), tideMax = Math.max(...allH);

  const hourly = W.hourly.time.map((t, i) => ({
    date: t.slice(0, 10), hour: +t.slice(11, 13),
    temp: W.hourly.temperature_2m[i], mm: W.hourly.precipitation[i], code: W.hourly.weather_code[i],
    ws: W.hourly.wind_speed_10m[i], deg: W.hourly.wind_direction_10m[i], cloud: W.hourly.cloud_cover ? W.hourly.cloud_cover[i] : null,
  }));

  const tideAt = (date, min) => {
    const pts = heights.filter((x) => x.date === date);
    let a = pts[0], b = pts[pts.length - 1];
    for (let k = 0; k < pts.length - 1; k++) if (pts[k].min <= min && pts[k + 1].min >= min) { a = pts[k]; b = pts[k + 1]; break; }
    if (!a || !b) return null;
    return b.min === a.min ? a.h : a.h + (b.h - a.h) * (min - a.min) / (b.min - a.min);
  };

  const days = dates.map((date, i) => {
    const d = new Date(date + 'T12:00:00Z');
    const hrs = hourly.filter((x) => x.date === date);
    const visit = hrs.filter((x) => x.hour >= CONFIG.visitStart && x.hour <= CONFIG.visitEnd);
    const maxWind = visit.reduce((a, b) => (b.ws > a.ws ? b : a), visit[0]);
    const northWinds = visit.filter((x) => isNorth(x.deg));
    const maxNorth = northWinds.length ? Math.max(...northWinds.map((x) => x.ws)) : 0;
    const windP = Math.round(Math.min(windOther(maxWind.ws), maxNorth > 0 ? windNorth(maxNorth) : 50));
    const northHit = maxNorth > CONFIG.northLimit;

    const mm = W.daily.precipitation_sum[i] ?? 0;
    const rainP = Math.round(15 * clamp(1 - (mm - CONFIG.rainFrom) / (CONFIG.rainZero - CONFIG.rainFrom)));

    const dayEx = extremes.filter((e) => e.date === date);
    const highs = dayEx.filter((e) => e.high), lows = dayEx.filter((e) => !e.high);
    const visitHighs = highs.filter((e) => e.min >= CONFIG.visitStart * 60 && e.min <= CONFIG.visitEnd * 60);
    const best = (visitHighs.length ? visitHighs : highs).reduce((a, b) => (b.h > a.h ? b : a), { h: tideMin, min: 720 });

    const sr = W.daily.sunrise[i].slice(11, 16), ss = W.daily.sunset[i].slice(11, 16);
    const srMin = +sr.slice(0, 2) * 60 + +sr.slice(3), ssMin = +ss.slice(0, 2) * 60 + +ss.slice(3);

    const hours = [6, 8, 10, 12, 14, 16, 18, 20].map((h) => {
      const x = hrs.find((y) => y.hour === h) || hrs[0];
      const t = tideAt(date, h * 60);
      return { hour: hhmm(h * 60), icon: iconFor(x.code, x.mm * 6), temp: Math.round(x.temp) + '°', ws: Math.round(x.ws) + ' m/s', deg: Math.round(x.deg), tide: t == null ? '–' : dec(t) + ' m' };
    });
    const curve = heights.filter((x) => x.date === date && x.min >= 300 && x.min <= 1260).map((x) => [x.min, r1(x.h)]);

    return {
      date, i, dow: DOW[d.getUTCDay()], dowFull: DOW_FULL[d.getUTCDay()], day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()],
      icon: iconFor(W.daily.weather_code[i], mm),
      tmin: Math.round(W.daily.temperature_2m_min[i]), tmax: Math.round(W.daily.temperature_2m_max[i]), mm: r1(mm),
      cloud: visit.some((x) => x.cloud != null) ? Math.round(visit.reduce((a, x) => a + (x.cloud ?? 0), 0) / visit.length) : null,
      ws: r1(maxWind.ws), deg: Math.round(maxWind.deg), dir: dirOf(maxWind.deg), maxNorth: r1(maxNorth), northHit,
      sunrise: sr, sunset: ss, srMin, ssMin,
      highs: highs.map((e) => ({ t: hhmm(e.min), h: r1(e.h) })), lows: lows.map((e) => ({ t: hhmm(e.min), h: r1(e.h) })),
      best: { t: hhmm(best.min), min: best.min, h: r1(best.h) },
      hours, curve, windP, rainP, visit,
    };
  });

  // Puntos de marea (máx. 35): más alta, mejor
  const bests = days.map((d) => d.best.h);
  const lo = CONFIG.tideLow ?? Math.min(...bests), hi = CONFIG.tideHigh ?? Math.max(...bests);
  for (const d of days) {
    d.tideP = Math.round(35 * clamp(hi === lo ? 1 : (d.best.h - lo) / (hi - lo)));
    d.score = d.windP + d.tideP + d.rainP;
    d.label = d.score >= CONFIG.excellentFrom ? 'Excelente' : d.score >= CONFIG.regularFrom ? 'Regular' : 'No recomendado';
    if (CONFIG.rainMaxRegular != null && d.mm > CONFIG.rainMaxRegular && d.label === 'Excelente') d.label = 'Regular';
    if (CONFIG.rainNoGo != null && d.mm > CONFIG.rainNoGo) d.label = 'No recomendado';

    const windDesc = d.northHit ? `viento norte de ${dec(d.maxNorth)} m/s`
      : d.ws <= 5 ? `viento suave del ${DIR_WORD[d.dir]}` : `viento de ${dec(d.ws)} m/s del ${DIR_WORD[d.dir]}`;
    const rainDesc = d.mm === 0 ? 'sin lluvia' : d.mm <= CONFIG.rainFrom ? 'poca lluvia' : `${mmTxt(d.mm)} mm de lluvia`;
    const issue = [
      [d.windP / 50, windDesc],
      [d.tideP / 35, 'condiciones del mar menos favorables'],
      [d.rainP / 15, `lluvia intensa, ${mmTxt(d.mm)} mm`],
    ].sort((a, b) => a[0] - b[0])[0][1];
    d.verdict = d.label === 'Excelente' ? `Gran día para visitar la reserva: ${windDesc}, marea alta de ${dec(d.best.h)} m y ${rainDesc}.`
      : d.label === 'Regular' ? `Día posible, con precaución. Lo que más pesa: ${issue}.`
        : `Mejor elegir otro día. Lo que más pesa: ${issue}.`;

    if (d.label !== 'No recomendado') {
      const w0 = Math.max(d.best.min - 120, d.srMin, CONFIG.visitStart * 60);
      const w1 = Math.min(d.best.min + 120, d.ssMin, CONFIG.visitEnd * 60);
      const inWin = d.visit.filter((x) => x.hour * 60 + 59 >= w0 && x.hour * 60 <= w1);
      const winWind = inWin.length ? Math.max(...inWin.map((x) => x.ws)) : d.ws;
      d.window = {
        from: hhmm(w0), to: hhmm(w1), fromMin: w0, toMin: w1,
        why: `Marea alta de ${dec(d.best.h)} m a las ${d.best.t}` + (winWind <= 5 ? ', con viento bajo 5 m/s.' : `, viento hasta ${Math.round(winWind)} m/s.`),
      };
    } else d.window = null;
    delete d.visit; delete d.srMin; delete d.ssMin;
  }

  const top = [...days].sort((a, b) => b.score - a.score).slice(0, 3).map((d) => d.i).sort((a, b) => a - b);
  const data = {
    updated: new Date().toISOString(),
    mock: MOCK,
    location: { lat: CONFIG.lat, lon: CONFIG.lon },
    tideRange: [r1(tideMin), r1(tideMax)],
    best: top,
    days,
  };
  await writeFile(CONFIG.out, JSON.stringify(data, null, 1));
  console.log(`Listo: ${days.length} días → ${CONFIG.out}`);
  for (const d of days) console.log(`${d.dow} ${d.day}: ${d.score} ${d.label} (viento ${d.windP}, marea ${d.tideP}, lluvia ${d.rainP})`);
}

// ─── DATOS SIMULADOS (modo --mock) ─────────────────────────────
function mockWeather() {
  const RAW = [['cloud', 15, 8, 3, 4, 180], ['rain', 12, 7, 18, 9, 350], ['sun', 19, 9, 0, 3, 225], ['partly', 18, 9, 1, 6.5, 10],
    ['sun', 20, 10, 0, 4, 270], ['cloud', 14, 8, 6, 4.5, 320], ['rain', 11, 6, 26, 12, 0], ['rain', 12, 7, 12, 7, 335],
    ['cloud', 14, 8, 4, 4, 225], ['partly', 17, 9, 2, 3, 180], ['partly', 18, 9, 0.5, 5, 135], ['cloud', 15, 8, 8, 8, 5],
    ['sun', 21, 10, 0, 2, 190], ['rain', 14, 8, 11, 6, 270]];
  const CODE = { sun: 0, partly: 2, cloud: 3, rain: 61 };
  const t0 = new Date(); const base = Date.UTC(t0.getUTCFullYear(), t0.getUTCMonth(), t0.getUTCDate());
  const daily = { time: [], weather_code: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_sum: [], sunrise: [], sunset: [] };
  const hourly = { time: [], temperature_2m: [], precipitation: [], weather_code: [], wind_speed_10m: [], wind_direction_10m: [] };
  RAW.forEach(([sky, tmax, tmin, mm, ws, deg], i) => {
    const date = new Date(base + i * 86400000).toISOString().slice(0, 10);
    daily.time.push(date); daily.weather_code.push(CODE[sky]); daily.temperature_2m_max.push(tmax); daily.temperature_2m_min.push(tmin);
    daily.precipitation_sum.push(mm); daily.sunrise.push(`${date}T05:5${3 - Math.min(3, i >> 2)}`); daily.sunset.push(`${date}T21:${40 + (i >> 1)}`);
    for (let h = 0; h < 24; h++) {
      const frac = h < 6 ? 0 : h <= 15 ? (h - 6) / 9 : Math.max(0, 1 - (h - 15) / 12);
      hourly.time.push(`${date}T${String(h).padStart(2, '0')}:00`);
      hourly.temperature_2m.push(tmin + (tmax - tmin) * frac);
      hourly.precipitation.push(mm / 24);
      hourly.weather_code.push(sky === 'partly' && h % 6 === 0 ? 0 : CODE[sky]);
      hourly.wind_speed_10m.push(h >= 7 && h <= 21 ? ws * (0.6 + 0.4 * Math.sin(Math.PI * (h - 7) / 14)) : ws * 0.5);
      hourly.wind_direction_10m.push(deg);
      hourly.cloud_cover = hourly.cloud_cover || [];
      hourly.cloud_cover.push({ sun: 10, partly: 45, cloud: 85, rain: 95 }[sky]);
    }
  });
  return { utc_offset_seconds: -3 * 3600, daily, hourly };
}

function mockTides(start, length) {
  const P = 745 * 60, H0 = start + 310 * 60;
  const amp = (dt) => 0.85 + 0.45 * Math.cos(2 * Math.PI * ((dt - start) / 86400 - 3.5) / 14.77);
  const heights = [], extremes = [];
  for (let dt = start; dt <= start + length; dt += 1800) heights.push({ dt, height: 1.9 + amp(dt) * Math.cos(2 * Math.PI * (dt - H0) / P) });
  for (let k = 0; H0 + k * P / 2 <= start + length; k++) {
    const dt = H0 + k * P / 2;
    extremes.push({ dt: Math.round(dt), height: k % 2 === 0 ? 1.9 + amp(dt) : 1.9 - amp(dt), type: k % 2 === 0 ? 'High' : 'Low' });
  }
  return { status: 200, heights, extremes };
}

main().catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
