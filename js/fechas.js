// Cálculo de fechas: semanas, feriados de Ecuador y fechas de corte/pago de tarjetas.
const Fechas = (() => {
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const diasEnMes = (y, m) => new Date(y, m + 1, 0).getDate();
  const fechaDia = (y, m, dia) => { const b = new Date(y, m, 1); return new Date(b.getFullYear(), b.getMonth(), Math.min(Number(dia) || 1, diasEnMes(b.getFullYear(), b.getMonth()))); };
  const sumarDias = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
  const diff = (a, b) => Math.round((b - a) / 86400000);

  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const corta = d => `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`;
  const mesNombre = d => ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getMonth()] + ' ' + d.getFullYear();

  // Semana de lunes a domingo
  const inicioSemana = d => sumarDias(d, -((d.getDay() + 6) % 7));
  const inicioMes = d => new Date(d.getFullYear(), d.getMonth(), 1);

  function pascua(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mes - 1, dia);
  }
  const cache = {};
  function feriados(y) {
    if (cache[y]) return cache[y];
    const s = new Set(['01-01', '05-01', '05-24', '08-10', '10-09', '11-02', '11-03', '12-25'].map(x => `${y}-${x}`));
    const p = pascua(y);
    [-48, -47, -2].forEach(n => s.add(iso(sumarDias(p, n)))); // Carnaval y Viernes Santo
    return (cache[y] = s);
  }
  const esHabil = d => d.getDay() !== 0 && d.getDay() !== 6 && !feriados(d.getFullYear()).has(iso(d));
  const habilAnterior = d => { let r = new Date(d); while (!esHabil(r)) r = sumarDias(r, -1); return r; };

  // --- Tarjetas de crédito ---
  const corteEn = (t, y, m) => fechaDia(y, m, t.corteDia);
  function proximoCorteDesde(t, desde) {
    let c = corteEn(t, desde.getFullYear(), desde.getMonth());
    if (c < desde) c = corteEn(t, desde.getFullYear(), desde.getMonth() + 1);
    return c;
  }
  function corteAnterior(t, antesDe) {
    let c = corteEn(t, antesDe.getFullYear(), antesDe.getMonth());
    if (c >= antesDe) c = corteEn(t, antesDe.getFullYear(), antesDe.getMonth() - 1);
    return c;
  }
  // Fecha máxima real (sin mover por fin de semana o feriado).
  function pagoExacto(t, corte) {
    let p;
    if (t.pagoTipo === 'dias') p = sumarDias(corte, Number(t.pagoDias) || 15);
    else {
      const sig = Number(t.pagoDia) <= corte.getDate() ? 1 : 0;
      p = fechaDia(corte.getFullYear(), corte.getMonth() + sig, t.pagoDia);
    }
    return p;
  }
  const pagoDeCorte = (t, corte) => habilAnterior(pagoExacto(t, corte)); // si cae en fin de semana o feriado, avisar con el día hábil anterior
  // Pago del último corte cuya fecha de aviso ya pasó: { corte, fecha } o null si todavía está por venir.
  function pagoPasado(t, h = hoy()) {
    const corte = infoTarjeta(t, h).ultCorte, man = t.manual || {};
    let aviso = pagoDeCorte(t, corte), fecha = pagoExacto(t, corte);
    if (man.pago) { const mp = parse(man.pago); if (mp > corte && diff(corte, mp) <= 60) aviso = fecha = mp; }
    return aviso < h ? { corte, fecha } : null;
  }
  function infoTarjeta(t, h = hoy()) {
    const man = t.manual || {};
    let proxCorte = proximoCorteDesde(t, h), ultCorte = corteAnterior(t, h);
    // Corte real escrito a mano: si ya pasó (hasta 45 días) es el último corte; si viene, es el próximo.
    if (man.corte) {
      const mc = parse(man.corte);
      if (mc >= h && diff(h, mc) <= 45) proxCorte = mc;
      else if (mc < h && diff(mc, proxCorte) <= 15) { ultCorte = mc; proxCorte = corteEn(t, proxCorte.getFullYear(), proxCorte.getMonth() + 1); } // cortó antes de lo normal
      else if (mc < h && Math.abs(diff(mc, ultCorte)) <= 15) ultCorte = mc;
    }
    let pago = pagoDeCorte(t, ultCorte), cortePago = ultCorte;
    if (pago < h) { pago = pagoDeCorte(t, proxCorte); cortePago = proxCorte; }
    if (man.pago) { const mp = parse(man.pago); if (mp >= h) pago = mp; }
    const pagoCompraHoy = pagoDeCorte(t, proxCorte);
    // cortePago: el corte al que corresponde el pago que viene (si ya pasó, la tarjeta lo muestra como "Cortó").
    return { proxCorte, ultCorte, cortePago, pago, pagoCompraHoy, diasCompra: diff(h, pagoCompraHoy) };
  }
  // Último corte ya hecho, contando el de hoy: lo comprado desde ese día se paga el mes siguiente.
  const corteHecho = (t, h = hoy()) => infoTarjeta(t, sumarDias(h, 1)).ultCorte;
  // Cuántos cortes hubo después de la fecha dada (los de los primeros 15 días son el mismo corte, movido a mano).
  function cortesDesde(t, desde, h = hoy()) {
    let n = 0;
    for (let k = 0; ; k++) { const c = corteEn(t, desde.getFullYear(), desde.getMonth() + k); if (c > h) return n; if (diff(desde, c) > 15) n++; }
  }
  // Ciclos futuros para el calendario
  function ciclos(t, n, h = hoy()) {
    const out = [];
    const ant = corteAnterior(t, h), pAnt = pagoDeCorte(t, ant);
    if (pAnt >= h) out.push({ corte: null, pago: pAnt });
    const c0 = proximoCorteDesde(t, h);
    for (let k = 0; k < n; k++) {
      const c = corteEn(t, c0.getFullYear(), c0.getMonth() + k);
      out.push({ corte: c, pago: pagoDeCorte(t, c) });
    }
    return out;
  }
  function proximoPagoPrestamo(p, h = hoy()) {
    let d = habilAnterior(fechaDia(h.getFullYear(), h.getMonth(), p.diaPago));
    if (d < h) d = habilAnterior(fechaDia(h.getFullYear(), h.getMonth() + 1, p.diaPago));
    return d;
  }

  return { iso, parse, hoy, sumarDias, diff, corta, mesNombre, inicioSemana, inicioMes, fechaDia, habilAnterior, infoTarjeta, pagoPasado, corteHecho, cortesDesde, ciclos, proximoPagoPrestamo };
})();
