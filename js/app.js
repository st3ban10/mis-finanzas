'use strict';
// ===================== Utilidades =====================
const F = Fechas;
const D = () => Datos.e;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Acepta "12.50", "12,50", "1.234,56" y "1,234.56": el último signo es el decimal y los demás se quitan.
const num = v => {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  let s = String(v ?? '').trim().replace(/[\s$]/g, '');
  const ult = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
  if (ult >= 0) s = s.slice(0, ult).replace(/[.,]/g, '') + '.' + s.slice(ult + 1).replace(/[.,]/g, '');
  const n = parseFloat(s); return isFinite(n) ? n : 0;
};
const r2 = n => Math.round(n * 100) / 100;
// Con el ojo del Inicio cerrado, los montos de esa pantalla se ven como puntos.
let montosOcultos = false;
const money = n => montosOcultos ? '$ ••••' : (n < -0.004 ? '-' : '') + '$' + Math.abs(r2(n)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);

const ICON = {
  ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  ojoNo: '<path d="M4 4l16 16"/><path d="M10 5.2A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.2 7.2A16.500 16.500 0 0 0 2 12s3.500 7 10 7a9.600 9.600 0 0 0 4-.9"/><path d="M9.900 9.900a3 3 0 0 0 4.200 4.200"/>',
  tijera: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8l11.500 10M8.500 16L20 6"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M10 8.500v5l4-2.500z"/>',
  ia: '<path d="M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800z"/><path d="M19 16v5M16.500 18.500h5"/>',
  musica: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  nube: '<path d="M7 18a4.500 4.500 0 0 1-.5-9A6 6 0 0 1 18 10a4 4 0 0 1 0 8z"/>',
  celular: '<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18.500h2"/>',
  juego: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.500v4M5 12.500h4M15.500 11.500h.01M18 13.500h.01"/>',
  repetir: '<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  debt: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>',
  gear: '<path d="M10.3 4.3c.4-1.8 2.9-1.8 3.4 0a1.7 1.7 0 002.6 1.1c1.5-.9 3.3.8 2.4 2.4a1.7 1.7 0 001 2.5c1.8.4 1.8 2.9 0 3.4a1.7 1.7 0 00-1 2.6c.9 1.5-.8 3.3-2.4 2.4a1.7 1.7 0 00-2.6 1c-.4 1.8-2.9 1.8-3.4 0a1.7 1.7 0 00-2.5-1c-1.6.9-3.3-.9-2.4-2.4a1.7 1.7 0 00-1.1-2.6c-1.8-.5-1.8-3 0-3.4a1.7 1.7 0 001.1-2.5c-.9-1.6.8-3.3 2.4-2.4 1 .6 2.3.1 2.5-1.1z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8"/>',
  cart: '<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M2 3h3l2.7 12.4a2 2 0 002 1.6h8.6a2 2 0 002-1.6L22 7H6"/>',
  truck: '<path d="M1 4h14v12H1zM15 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  chart: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  seed: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

function aviso(txt) {
  const el = $('#aviso'); el.textContent = txt; el.hidden = false;
  clearTimeout(aviso.t); aviso.t = setTimeout(() => { el.hidden = true; }, 2200);
}

// ===================== Cálculos =====================
const cuenta = id => D().cuentas.find(c => c.id === id);
const ENTRA = new Set(['ingreso', 'venta', 'servicio', 'ingreso_inversion', 'retiro_ahorro']);
const TIPO_CUENTA = { credito: 'Tarjeta de crédito', debito: 'Tarjeta de débito', ahorros: 'Cuenta de ahorros', flexible: 'Ahorro flexible', corriente: 'Cuenta corriente', billetera: 'Billetera virtual', efectivo: 'Efectivo' };

function saldo(id) {
  const c = cuenta(id); if (!c) return 0;
  let s = c.tipo === 'credito' ? -num(c.saldoInicial) : num(c.saldoInicial);
  for (const m of D().movimientos) {
    const a = num(m.monto);
    if (m.cuentaId === id) s += ENTRA.has(m.tipo) ? a : -(a + num(m.intereses));
    if (m.cuentaDestinoId === id) s += a;
  }
  return r2(s);
}
const deudaTarjeta = id => Math.max(0, -saldo(id));
const cuentasDe = (esp, conCredito = true) => D().cuentas.filter(c => c.espacio === esp && (conCredito || c.tipo !== 'credito'));
// Cuentas donde se lleva saldo (efectivo, débito, ahorros y las billeteras a las que les pusiste saldo).
const cuentasConSaldo = esp => D().cuentas.filter(c => c.espacio === esp && c.tipo !== 'credito' && (c.tipo !== 'billetera' || c.llevaSaldo) && !(c.tipo === 'debito' && c.cuentaVinculadaId));

// Compras diferidas: cuántas cuotas ya se facturaron (cortes pasados desde la compra) y cuánto falta facturar.
function diferidoInfo(m, c) {
  const meses = Math.max(1, Math.round(num(m.meses))), f = F.parse(m.fecha), h = F.hoy();
  let facturadas = 0;
  if (c.corteDia) for (let k = 0; k <= meses + 1; k++) { const cc = F.fechaDia(f.getFullYear(), f.getMonth() + k, c.corteDia); if (cc > f && cc <= h) facturadas++; }
  facturadas = Math.min(meses, facturadas);
  const cuota = (num(m.monto) + num(m.intereses)) / meses;
  return { meses, cuota, facturadas, restantes: meses - facturadas, pendiente: r2((meses - facturadas) * cuota) };
}
const diferidosDe = c => D().movimientos.filter(m => m.tipo === 'gasto' && m.cuentaId === c.id && num(m.meses) > 1).map(m => ({ m, i: diferidoInfo(m, c) })).filter(x => x.i.restantes > 0);
// Diferidos que ya existían antes de usar la app (se cargan en "Actualizar deuda"). No suman deuda: solo dicen qué parte se paga después.
// deudaBase = { corte, diferidos: [{ nombre, cuota, faltan }], despues }; "faltan" cuenta la cuota facturada en ese corte.
function infoBase(c) {
  const b = c.deudaBase; if (!b || !c.corteDia) return { lista: [], pendiente: 0 };
  const n = F.cortesDesde(c, F.parse(b.corte));
  const lista = (b.diferidos || []).map(d => ({ nombre: d.nombre, cuota: num(d.cuota), quedan: num(d.faltan) - n })).filter(d => d.quedan > 0);
  return { lista, pendiente: r2(sum(lista, d => d.cuota * (d.quedan - 1)) + (n === 0 ? num(b.despues) : 0)) };
}
// Compras corrientes hechas desde el último corte: se pagan el mes siguiente.
function comprasTrasCorte(c) {
  if (!c.corteDia) return 0;
  const corte = F.corteHecho(c);
  return r2(sum(D().movimientos.filter(m => m.cuentaId === c.id && !ENTRA.has(m.tipo) && !(m.tipo === 'gasto' && num(m.meses) > 1) && F.parse(m.fecha) >= corte), m => num(m.monto) + num(m.intereses)));
}
// Lo que toca pagar en este ciclo: la deuda menos las cuotas que aún no se facturan y menos lo comprado después del corte.
const pagoExactoMes = c => r2(-saldo(c.id) - sum(diferidosDe(c), x => x.i.pendiente) - infoBase(c).pendiente - comprasTrasCorte(c));
const pagoDelMes = c => c.corteDia && c.pagadoCiclo === F.iso(F.corteHecho(c)) ? 0 : Math.max(0, pagoExactoMes(c));
// Pago de tarjeta que ya pasó de fecha y no se ha registrado. "pagadoCiclo" = corte que marcaste como pagado sin anotarlo.
function pagoVencido(c, h = F.hoy()) {
  if (!c.corteDia || deudaTarjeta(c.id) <= 0.004) return null;
  const p = F.pagoPasado(c, h); if (!p || c.pagadoCiclo === F.iso(p.corte)) return null;
  let deudaCorte = num(c.saldoInicial);
  for (const m of D().movimientos) {
    const f = F.parse(m.fecha);
    if (m.cuentaDestinoId === c.id) { if (f >= p.corte) return null; deudaCorte -= num(m.monto); } // ya pagaste después del corte
    else if (m.cuentaId === c.id && f <= p.corte) deudaCorte += num(m.monto) + num(m.intereses);
  }
  return deudaCorte > 0.004 ? { fecha: p.fecha, corte: p.corte, vencida: h > p.fecha } : null;
}
const cicloPagado = (c, i) => !!c.pagadoCiclo && c.pagadoCiclo === F.iso(i.cortePago);
const tarjetasCredito = () => D().cuentas.filter(c => c.tipo === 'credito');
const nombreCuenta = c => c ? c.nombre + (c.institucion ? ' · ' + c.institucion : '') : '—';

function stock(p) {
  let s = num(p.stockInicial);
  for (const m of D().movimientos) if (m.productoId === p.id) {
    if (m.tipo === 'compra' || m.tipo === 'ajuste') s += num(m.cantidad);
    if (m.tipo === 'venta') s -= num(m.cantidad);
  }
  return s;
}
const ahorrado = meta => r2(num(meta.inicial) + sum(D().movimientos.filter(m => m.metaId === meta.id && (m.tipo === 'ahorro' || m.tipo === 'retiro_ahorro')), m => m.tipo === 'ahorro' ? num(m.monto) : -num(m.monto)));
function prestamoInfo(p) {
  // Se cuenta por monto pagado, así un pago parcial o un abono extra se reflejan bien.
  const pagado = sum(D().movimientos.filter(m => m.tipo === 'pago_prestamo' && m.prestamoId === p.id), m => num(m.monto));
  const ini = num(p.cuotasPagadasInicial);
  // Con tabla de cuotas (por ejemplo amortización alemana: cada cuota es distinta).
  if (Array.isArray(p.tabla) && p.tabla.length) {
    const t = p.tabla, total = t.length;
    let resto = pagado, pagadas = Math.min(ini, total), parcial = 0;
    for (let i = pagadas; i < total; i++) {
      const c = num(t[i].cuota);
      if (resto + 0.005 >= c) { resto -= c; pagadas++; } else { parcial = resto; break; }
    }
    const totalPagar = sum(t, c => num(c.cuota)), porPagar = sum(t.slice(Math.min(ini, total)), c => num(c.cuota));
    const deuda = r2(Math.max(0, porPagar - pagado)), sig = t[pagadas];
    return {
      pagadas, total, rest: total - pagadas, deuda, tabla: true, totalPagar: r2(totalPagar),
      capitalPagado: r2(sum(t.slice(0, pagadas), c => num(c.capital))), capitalTotal: r2(sum(t, c => num(c.capital))),
      costoTotal: r2(sum(t, c => num(c.interes) + num(c.seguro))),
      proximo: sig ? F.habilAnterior(F.parse(sig.fecha)) : null, fechaTabla: sig ? F.parse(sig.fecha) : null,
      cuotaActual: sig ? r2(num(sig.cuota) - parcial) : 0, fin: F.parse(t[total - 1].fecha)
    };
  }
  const cuota = num(p.cuota), total = num(p.totalCuotas);
  const deuda = r2(Math.max(0, (total - ini) * cuota - pagado));
  const pagadas = Math.min(total, ini + (cuota > 0 ? Math.floor((pagado + 0.005) / cuota) : 0));
  const rest = Math.max(0, total - pagadas);
  return { pagadas, total, rest, deuda, cuotaActual: cuota, proximo: deuda > 0 && p.diaPago ? F.proximoPagoPrestamo(p) : null };
}
const deudaPendiente = d => r2(Math.max(0, num(d.monto) - sum(D().movimientos.filter(m => m.tipo === 'pago_deuda' && m.deudaId === d.id), m => num(m.monto))));
const enRango = (m, desde, hasta) => { const f = F.parse(m.fecha); return f >= desde && f < hasta; };
const esRetiro = m => m.tipo === 'transferencia' && cuenta(m.cuentaId)?.espacio === 'negocio' && cuenta(m.cuentaDestinoId)?.espacio === 'personal';
const esAporte = m => m.tipo === 'transferencia' && cuenta(m.cuentaId)?.espacio === 'personal' && cuenta(m.cuentaDestinoId)?.espacio === 'negocio';

function resumenPersonal() {
  const h = F.hoy(), ini = F.inicioSemana(h), fin = F.sumarDias(ini, 7);
  let ingresos = 0, gastos = 0, ahorroSemana = 0;
  for (const m of D().movimientos) {
    if (!enRango(m, ini, fin)) continue;
    if (m.espacio === 'personal' && m.tipo === 'ingreso') ingresos += num(m.monto);
    if (esRetiro(m)) ingresos += num(m.monto);
    if (m.espacio === 'personal' && m.tipo === 'gasto') gastos += num(m.monto);
    if (m.espacio === 'personal' && m.tipo === 'ahorro') ahorroSemana += num(m.monto);
    if (m.espacio === 'personal' && m.tipo === 'retiro_ahorro') ahorroSemana -= num(m.monto);
  }
  const disponible = sum(cuentasConSaldo('personal'), c => saldo(c.id));
  const deudaT = sum(tarjetasCredito(), c => deudaTarjeta(c.id));
  const deudaP = sum(D().prestamos, p => prestamoInfo(p).deuda);
  const deudaI = sum(D().deudas, deudaPendiente);
  return { ini, fin, ingresos, gastos, ahorroSemana, disponible, deudaT, deudaP, deudaI, deudaTotal: deudaT + deudaP + deudaI };
}

// ===== Patrimonio neto: lo que tienes − lo que debes =====
function patrimonioDetalle() {
  const disponible = sum(cuentasConSaldo('personal'), c => saldo(c.id));
  const caja = sum(cuentasConSaldo('negocio'), c => saldo(c.id));
  const ahorros = sum(D().metas, ahorrado);
  const inventario = sum(D().productos, p => Math.max(0, stock(p)) * num(p.costo));
  const inversiones = sum(D().inversiones, i => { const r = resumenInversion(i); return Math.max(0, r.invertido - r.recuperado); });
  const deudas = sum(tarjetasCredito(), c => deudaTarjeta(c.id)) + sum(D().prestamos, p => prestamoInfo(p).deuda) + sum(D().deudas, deudaPendiente);
  return { disponible, caja, ahorros, inventario, inversiones, deudas, total: disponible + caja + ahorros + inventario + inversiones - deudas };
}
// Cuánto cambia el patrimonio con cada movimiento (aproximado para inversiones).
function flujoPatrimonio(m) {
  if (m.tipo === 'ingreso' || m.tipo === 'servicio') return num(m.monto);
  if (m.tipo === 'venta') return num(m.monto) - num(m.cantidad) * num(m.costoUnit);
  if (m.tipo === 'gasto') return -(num(m.monto) + num(m.intereses));
  return 0;
}
// Patrimonio al cierre de los últimos n meses (el último es hoy).
function historialPatrimonio(n = 6) {
  const actual = patrimonioDetalle().total, h = F.hoy(), out = [];
  for (let k = n - 1; k >= 0; k--) {
    const fin = new Date(h.getFullYear(), h.getMonth() - k + 1, 1);
    const despues = k === 0 ? 0 : sum(D().movimientos.filter(m => F.parse(m.fecha) >= fin), flujoPatrimonio);
    out.push({ mes: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][new Date(fin.getFullYear(), fin.getMonth() - 1, 1).getMonth()], valor: actual - despues });
  }
  return out;
}
const corto = v => { if (montosOcultos) return ''; const a = Math.abs(v), s = v < 0 ? '-$' : '$'; return a >= 1e6 ? s + (a / 1e6).toFixed(1) + 'M' : a >= 1e4 ? s + Math.round(a / 1e3) + 'k' : s + Math.round(a); };
function miniBarras(datos, fmt = corto) {
  const max = Math.max(...datos.map(d => Math.abs(d.valor)), 1);
  return `<div class="mini">${datos.map(d => `<div title="${esc(money(d.valor))}"><span>${d.valor ? fmt(d.valor) : ''}</span><i class="${d.valor < 0 ? 'neg' : ''}" style="height:${Math.abs(d.valor) / max * 60}px"></i><span>${d.mes}</span></div>`).join('')}</div>`;
}
function tarjetaPatrimonio() {
  const p = patrimonioDetalle(), hist = historialPatrimonio(6), cambio = hist.length > 1 ? hist[hist.length - 1].valor - hist[hist.length - 2].valor : 0;
  const fila = (l, v, neg) => v ? `<div style="display:flex;justify-content:space-between;padding:2px 0"><span>${l}</span><span class="${neg ? 'neg' : ''}">${neg ? '-' : ''}${money(v)}</span></div>` : '';
  return `<div class="card"><div class="sub">Tu patrimonio (lo que tienes menos lo que debes)</div><div style="font-size:24px;font-weight:650;margin:2px 0" class="${p.total < 0 ? 'neg' : ''}">${money(p.total)}</div>${cambio ? `<div class="cmp" style="color:var(--${cambio >= 0 ? 'ok' : 'bad'})">${cambio >= 0 ? '▲' : '▼'} ${money(Math.abs(cambio))} este mes</div>` : ''}${miniBarras(hist)}
    <details class="info"><summary>${ico('info')} Ver de qué se compone</summary><div style="margin-top:6px">${fila('Dinero disponible', p.disponible)}${fila('Ahorros y fondos', p.ahorros)}${fila('Caja del negocio', p.caja)}${fila('Mercadería (al costo)', p.inventario)}${fila('Inversiones (por recuperar)', p.inversiones)}${fila('Deudas', p.deudas, true)}<p class="hint" style="margin-top:6px">Si este número sube mes a mes, vas bien, aunque gastes.</p></div></details></div>`;
}
function tarjetaSalud(rp) {
  const items = [];
  if (rp.ingresos > 0) {
    const t = Math.round(rp.ahorro / rp.ingresos * 100);
    items.push(['Tasa de ahorro', `${t}% de tus ingresos`, t >= 20 ? 'ok' : t >= 10 ? 'warn' : 'bad', 'Meta recomendada: 20% o más.']);
  }
  const cupo = sum(tarjetasCredito(), c => num(c.cupo));
  if (cupo > 0) {
    const u = Math.round(sum(tarjetasCredito(), c => deudaTarjeta(c.id)) / cupo * 100);
    items.push(['Uso de tus tarjetas', `${u}% del cupo`, u < 30 ? 'ok' : u <= 50 ? 'warn' : 'bad', 'Lo sano es usar menos del 30%.']);
  }
  const deuda = resumenPersonal().deudaTotal;
  if (deuda > 0) {
    const pagosMes = resumenPeriodo('3meses').pagos / 3;
    if (pagosMes > 0) {
      const meses = Math.ceil(deuda / pagosMes), f = new Date(F.hoy().getFullYear(), F.hoy().getMonth() + meses, 1);
      items.push(['Libre de deudas', `en unos ${meses} meses (${F.mesNombre(f)})`, meses <= 12 ? 'ok' : meses <= 36 ? 'warn' : 'bad', `A tu ritmo actual de pagos (${money(pagosMes)} al mes).`]);
    } else items.push(['Libre de deudas', 'Registra tus pagos para calcularlo', '', '']);
  }
  if (!items.length) return '';
  return `<h2>Salud financiera</h2><div class="card">${items.map(([t, v, c, d]) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0"><div><div class="t">${t}</div>${d ? `<div class="hint">${d}</div>` : ''}</div><div class="r">${c ? `<span class="pill ${c}">${v}</span>` : `<span class="hint">${v}</span>`}</div></div>`).join('')}</div>`;
}

// Suscripciones: próximo cobro. Si ya se registró el cobro de este mes, pasa al siguiente.
function proximoCobroSub(s, h = F.hoy()) {
  const ini = F.inicioMes(h), fin = new Date(h.getFullYear(), h.getMonth() + 1, 1);
  const cobrado = D().movimientos.some(m => m.subId === s.id && enRango(m, ini, fin));
  let d = F.fechaDia(h.getFullYear(), h.getMonth(), s.dia);
  if (cobrado || d < h) d = F.fechaDia(h.getFullYear(), h.getMonth() + 1, s.dia);
  return d;
}
const totalSuscripciones = () => sum(D().suscripciones || [], s => num(s.monto));

// Resumen personal para un período: semana (lunes a domingo), mes, últimos 3 meses o año.
// atras = 1 devuelve el período anterior del mismo tamaño (semana pasada, mes pasado, etc.)
function rangoPeriodo(p, atras = 0) {
  const h = F.hoy();
  if (p === 'mes') { const i = new Date(h.getFullYear(), h.getMonth() - atras, 1); return [i, new Date(i.getFullYear(), i.getMonth() + 1, 1), F.mesNombre(i)]; }
  if (p === '3meses') return [new Date(h.getFullYear(), h.getMonth() - 2 - 3 * atras, 1), new Date(h.getFullYear(), h.getMonth() + 1 - 3 * atras, 1), 'Últimos 3 meses'];
  if (p === 'anio') return [new Date(h.getFullYear() - atras, 0, 1), new Date(h.getFullYear() + 1 - atras, 0, 1), 'Año ' + (h.getFullYear() - atras)];
  const i = F.sumarDias(F.inicioSemana(h), -7 * atras); return [i, F.sumarDias(i, 7), `Semana del ${F.corta(i)} al ${F.corta(F.sumarDias(i, 6))}`];
}
const NOMBRE_ANTERIOR = { semana: 'la semana pasada', mes: 'el mes pasado', '3meses': 'los 3 meses anteriores', anio: 'el año pasado' };
// Texto de comparación: subirMalo = true cuando subir es mala noticia (gastos).
function cmpTxt(act, ant, subirMalo) {
  if (!(ant > 0) && !(act > 0)) return '';
  if (!(ant > 0)) return `<div class="cmp">aún sin datos para comparar</div>`;
  const pct = Math.round((act - ant) / ant * 100);
  if (pct === 0) return `<div class="cmp">igual que ${NOMBRE_ANTERIOR[ui.periodo]}</div>`;
  const malo = subirMalo ? pct > 0 : pct < 0;
  return `<div class="cmp" style="color:var(--${malo ? 'bad' : 'ok'})">${pct > 0 ? '▲' : '▼'} ${Math.abs(pct)}% vs ${NOMBRE_ANTERIOR[ui.periodo]}</div>`;
}
function resumenPeriodo(p, atras = 0) {
  const [ini, fin, titulo] = rangoPeriodo(p, atras), r = { titulo, ingresos: 0, gastos: 0, pagos: 0, ahorro: 0, cats: {} };
  for (const m of D().movimientos) {
    if (!enRango(m, ini, fin)) continue;
    const per = m.espacio === 'personal';
    if ((per && m.tipo === 'ingreso') || esRetiro(m)) r.ingresos += num(m.monto);
    if (per && m.tipo === 'gasto') {
      r.gastos += num(m.monto) + num(m.intereses);
      const c = m.categoria || 'Otros'; r.cats[c] = (r.cats[c] || 0) + num(m.monto);
      if (num(m.intereses)) r.cats['Intereses'] = (r.cats['Intereses'] || 0) + num(m.intereses);
    }
    if (per && (m.tipo === 'pago_prestamo' || m.tipo === 'pago_deuda' || (m.tipo === 'transferencia' && cuenta(m.cuentaDestinoId)?.tipo === 'credito'))) r.pagos += num(m.monto);
    if (per && m.tipo === 'ahorro') r.ahorro += num(m.monto);
    if (per && m.tipo === 'retiro_ahorro') r.ahorro -= num(m.monto);
  }
  return r;
}

function vencimientos(dias) {
  const h = F.hoy(), lim = F.sumarDias(h, dias), ev = [];
  for (const c of tarjetasCredito()) {
    if (!c.corteDia) continue;
    const i = F.infoTarjeta(c, h);
    const pv = pagoVencido(c, h);
    if (pv) ev.push({ fecha: pv.fecha, tipo: 'pago', nombre: c.nombre, monto: pagoDelMes(c), vencida: pv.vencida, cardId: c.id, corte: pv.corte });
    else if (i.pago <= lim) ev.push({ fecha: i.pago, tipo: 'pago', nombre: c.nombre, monto: cicloPagado(c, i) ? 0 : pagoDelMes(c), cardId: c.id, corte: i.cortePago });
    if (i.proxCorte <= lim) ev.push({ fecha: i.proxCorte, tipo: 'corte', nombre: c.nombre, cardId: c.id });
  }
  for (const p of D().prestamos) {
    const pi = prestamoInfo(p);
    if (pi.proximo && pi.proximo <= lim) ev.push({ fecha: pi.proximo, tipo: 'prestamo', nombre: p.nombre, monto: pi.cuotaActual, prestamoId: p.id, vencida: !!pi.fechaTabla && pi.fechaTabla < h });
  }
  for (const s of D().suscripciones || []) {
    const d = proximoCobroSub(s, h);
    if (d <= lim) ev.push({ fecha: d, tipo: 'sub', nombre: s.nombre, monto: num(s.monto), id: s.id, medio: cuenta(s.cuentaId)?.nombre });
  }
  return ev.sort((a, b) => a.fecha - b.fecha);
}
function urgencia(e) {
  const d = F.diff(F.hoy(), e.fecha);
  if (e.tipo === 'corte') return d === 0 ? 'warn' : '';
  if (!(e.monto > 0)) return '';
  return e.vencida ? 'bad' : d <= 5 ? 'naranja' : '';
}
const cuando = d => d < 0 ? `hace ${-d} día${d === -1 ? '' : 's'}` : d === 0 ? 'hoy' : d === 1 ? 'mañana' : `en ${d} días`;

// Tarjetas ordenadas de mejor a peor para comprar hoy: más días hasta pagar primero; si empatan, la de más cupo libre.
// Las que no tienen cupo libre van al final.
function rankingTarjetas() {
  return tarjetasCredito().filter(c => c.corteDia).map(c => {
    const libre = num(c.cupo) > 0 ? num(c.cupo) - deudaTarjeta(c.id) : Infinity;
    return { c, i: F.infoTarjeta(c), libre, sinCupo: libre <= 0 };
  }).sort((a, b) => a.sinCupo - b.sinCupo || b.i.diasCompra - a.i.diasCompra || b.libre - a.libre);
}
function mejorTarjeta() {
  const r = rankingTarjetas(); return r.length && !r[0].sinCupo ? r[0] : null;
}

function resumenNegocio() {
  const ini = F.inicioMes(F.hoy()), fin = new Date(ini.getFullYear(), ini.getMonth() + 1, 1), a = D().ajustes;
  const r = { ini, ventas: 0, costo: 0, servicios: 0, materiales: 0, gastos: 0, retiros: 0, aportes: 0, compras: 0, alFondo: 0 };
  for (const m of D().movimientos) {
    if (!enRango(m, ini, fin)) continue;
    if (m.tipo === 'venta') { r.ventas += num(m.monto); r.costo += num(m.cantidad) * num(m.costoUnit); }
    if (m.tipo === 'servicio') { r.servicios += num(m.monto); r.materiales += num(m.materiales); }
    if (m.tipo === 'compra') r.compras += num(m.monto);
    if (m.tipo === 'gasto' && m.espacio === 'negocio') r.gastos += num(m.monto);
    if (esRetiro(m)) r.retiros += num(m.monto);
    if (esAporte(m)) r.aportes += num(m.monto);
    if (m.tipo === 'ahorro' && m.espacio === 'negocio') r.alFondo += num(m.monto);
  }
  r.gananciaProd = r.ventas - r.costo;
  r.gananciaServ = r.servicios - r.materiales;
  r.crecerSug = Math.max(0, r.gananciaProd * num(a.pctCrecerProductos) / 100);
  r.fondoSug = Math.max(0, r.gananciaServ * num(a.pctEquiposServicio) / 100);
  r.caja = sum(cuentasConSaldo('negocio'), c => saldo(c.id));
  r.retirable = Math.max(0, Math.min(r.gananciaProd - r.crecerSug + r.gananciaServ - r.fondoSug - r.retiros, r.caja));
  r.fondoPendiente = Math.max(0, r.fondoSug - r.alFondo);
  return r;
}

// Ganancia del negocio por mes (productos + mano de obra − otros gastos) para la gráfica.
function gananciaNegocioMes(y, mo) {
  const ini = new Date(y, mo, 1), fin = new Date(y, mo + 1, 1);
  return sum(D().movimientos.filter(m => enRango(m, ini, fin)), m =>
    m.tipo === 'venta' ? num(m.monto) - num(m.cantidad) * num(m.costoUnit)
      : m.tipo === 'servicio' ? num(m.monto) - num(m.materiales)
        : m.tipo === 'gasto' && m.espacio === 'negocio' ? -(num(m.monto) + num(m.intereses)) : 0);
}
// Ventas por producto en el año: unidades y ganancia.
function rankingProductos() {
  const h = F.hoy(), ini = new Date(h.getFullYear(), 0, 1), fin = new Date(h.getFullYear() + 1, 0, 1), r = {};
  for (const m of D().movimientos) if (m.tipo === 'venta' && enRango(m, ini, fin)) {
    const x = r[m.productoId] || (r[m.productoId] = { unidades: 0, ventas: 0, ganancia: 0 });
    x.unidades += num(m.cantidad); x.ventas += num(m.monto); x.ganancia += num(m.monto) - num(m.cantidad) * num(m.costoUnit);
  }
  return Object.entries(r).map(([id, x]) => Object.assign({ p: D().productos.find(p => p.id === id) }, x)).filter(x => x.p);
}

function resumenInversion(inv) {
  let invertido = num(inv.invertidoAntes), recuperado = 0;
  for (const m of D().movimientos) if (m.inversionId === inv.id) {
    if (m.tipo === 'gasto_inversion') invertido += num(m.monto);
    if (m.tipo === 'ingreso_inversion') recuperado += num(m.monto);
  }
  return { invertido, recuperado, resultado: recuperado - invertido };
}

// ===================== Descripción de movimientos =====================
const TIPO_MOV = { ajuste: 'Ajuste de stock', gasto: 'Gasto', ingreso: 'Ingreso', transferencia: 'Transferencia', ahorro: 'Guardaste en ahorro', retiro_ahorro: 'Sacaste del ahorro', pago_prestamo: 'Cuota de préstamo', pago_deuda: 'Pago de deuda', venta: 'Venta', servicio: 'Mano de obra', compra: 'Compra de mercadería', gasto_inversion: 'Gasto de inversión', ingreso_inversion: 'Ingreso de inversión' };
function etiquetaMov(m) {
  if (m.tipo === 'transferencia') {
    if (esRetiro(m)) return 'Retiro del negocio';
    if (esAporte(m)) return 'Aporte al negocio';
    if (cuenta(m.cuentaDestinoId)?.tipo === 'credito') return 'Pago de tarjeta';
    return 'Entre mis cuentas';
  }
  return TIPO_MOV[m.tipo] || m.tipo;
}
function tituloMov(m) {
  const p = m.productoId && D().productos.find(x => x.id === m.productoId);
  const inv = m.inversionId && D().inversiones.find(x => x.id === m.inversionId);
  const meta = m.metaId && D().metas.find(x => x.id === m.metaId);
  const pr = m.prestamoId && D().prestamos.find(x => x.id === m.prestamoId);
  const de = m.deudaId && D().deudas.find(x => x.id === m.deudaId);
  if (p) return `${p.nombre} × ${num(m.cantidad)}`;
  if (inv) return `${inv.nombre}${m.categoria ? ' · ' + m.categoria : ''}`;
  if (meta) return meta.nombre;
  if (pr) return pr.nombre;
  if (de) return de.nombre;
  if (m.tipo === 'transferencia' && cuenta(m.cuentaDestinoId)?.tipo === 'credito') return cuenta(m.cuentaDestinoId).nombre;
  return m.categoria || etiquetaMov(m);
}
function signoMov(m, esp) {
  if (m.tipo === 'transferencia') {
    if (esp === 'personal' && esRetiro(m)) return 1;
    if (esp === 'personal' && esAporte(m)) return -1;
    if (esp === 'negocio' && esRetiro(m)) return -1;
    if (esp === 'negocio' && esAporte(m)) return 1;
    return 0;
  }
  if (m.tipo === 'ahorro' || m.tipo === 'retiro_ahorro') return 0;
  return ENTRA.has(m.tipo) ? 1 : -1;
}
const deEspacio = esp => m => m.espacio === esp || (m.tipo === 'transferencia' && [cuenta(m.cuentaId), cuenta(m.cuentaDestinoId)].some(c => c && c.espacio === esp));

function rowMov(m, esp) {
  const s = signoMov(m, esp), c = cuenta(m.medioId || m.cuentaId), dest = m.tipo === 'transferencia' ? cuenta(m.cuentaDestinoId) : null;
  const det = [F.corta(F.parse(m.fecha)), etiquetaMov(m), dest ? `${c?.nombre || '—'} → ${dest.nombre}` : c?.nombre, m.nota].filter(Boolean).map(esc).join(' · ');
  const derecha = m.tipo === 'ajuste' ? `<b class="${num(m.cantidad) < 0 ? 'neg' : 'pos'}">${num(m.cantidad) > 0 ? '+' : ''}${num(m.cantidad)} unid.</b>` : `<b class="${s > 0 ? 'pos' : s < 0 ? 'neg' : ''}">${s > 0 ? '+' : s < 0 ? '-' : ''}${money(num(m.monto))}</b>`;
  return `<div class="row click" data-a="verMov" data-v="${esc(m.id)}"><div><div class="t">${esc(tituloMov(m))}</div><div class="d">${det}</div></div><div class="r">${derecha}</div></div>`;
}
const ordenarMovs = arr => arr.slice().sort((a, b) => (b.fecha.localeCompare(a.fecha)) || (b.creado || 0) - (a.creado || 0));

// ===================== Estado de la interfaz =====================
const ui = {
  esp: localStorage.getItem('fin-esp') || 'personal',
  vista: { personal: 'inicio', negocio: 'resumen', inversiones: 'lista' },
  invSel: null,
  periodo: localStorage.getItem('fin-periodo') || 'semana',
  ojoCerrado: localStorage.getItem('fin-ojo') === '1'
};
const NAV = {
  personal: [['inicio', 'Inicio', 'home'], ['movs', 'Movimientos', 'list'], ['+'], ['tarjetas', 'Cuentas', 'card'], ['deudas', 'Deudas', 'debt']],
  negocio: [['resumen', 'Resumen', 'chart'], ['productos', 'Productos', 'box'], ['+'], ['ventas', 'Ventas', 'cart'], ['compras', 'Compras', 'truck']],
  inversiones: [['lista', 'Inversiones', 'seed'], ['+'], ['movs', 'Movimientos', 'list']]
};

function render() {
  const esp = ui.esp, v = ui.vista[esp];
  const head = `<div class="top"><h1>Mis finanzas</h1><button class="x" data-a="vista" data-v="ajustes" aria-label="Ajustes" style="display:flex;align-items:center;justify-content:center;padding:6px">${ico('gear')}</button></div>
    <div class="espacios">${[['personal', 'Personal', 'home'], ['negocio', 'Negocio', 'box'], ['inversiones', 'Inversiones', 'seed']].map(([k, l, i]) => `<button data-a="esp" data-v="${k}" class="${esp === k ? 'on' : ''}">${ico(i)}<span>${l}</span></button>`).join('')}</div>`;
  montosOcultos = ui.ojoCerrado && esp === 'personal' && v === 'inicio';
  let body;
  try { body = (VISTAS[esp][v] || VISTAS.comun[v] || VISTAS[esp][NAV[esp][0][0]])(); } finally { montosOcultos = false; }
  const nav = `<nav class="tabs"><div class="in">${NAV[esp].map(n => n[0] === '+' ? `<button class="fab" data-a="nuevo" aria-label="Registrar">${ico('plus')}</button>` : `<button data-a="vista" data-v="${n[0]}" class="${v === n[0] ? 'on' : ''}">${ico(n[2])}<span>${n[1]}</span></button>`).join('')}</div></nav>`;
  $('#app').innerHTML = head + body + nav;
}

// ===================== Vistas: Personal =====================
// Ícono de cada aviso: color del banco en tarjetas y préstamos; en suscripciones, según el tipo (por el nombre).
const TIPO_SUB = [
  [/chatgpt|openai|claude|gemini|copilot|midjourney|perplexity|\bgrok\b|\bcursor\b|\bia\b/, 'ia', '#7c3aed'],
  [/spotify|music|deezer|tidal/, 'musica', '#15803d'],
  [/xbox|playstation|\bps ?plus|nintendo|steam|\bgame/, 'juego', '#4338ca'],
  [/icloud|google one|\bdrive\b|dropbox|onedrive|microsoft|office|canva|adobe/, 'nube', '#0369a1'],
  [/claro|movistar|\bcnt\b|tuenti|internet|celular|telefon|netlife|xtrim/, 'celular', '#0f766e'],
  [/netflix|disney|\bhbo\b|\bmax\b|prime|\bdgo\b|directv|youtube|crunchyroll|paramount|\bvix\b|\btv\b|streaming|\bstar\b|cine/, 'tv', '#be123c']
];
function iconoEvento(e) {
  const pinta = (n, bg, fg) => `<span class="icoev" style="background:${bg};color:${fg}" aria-hidden="true">${ico(n)}</span>`;
  if (e.tipo === 'sub') { const s = TIPO_SUB.find(([re]) => re.test(sinTildes(e.nombre))); return s ? pinta(s[1], s[2], '#fff') : pinta('repetir', '#64748b', '#fff'); }
  const de = e.tipo === 'prestamo' ? D().prestamos.find(p => p.id === e.prestamoId) : cuenta(e.cardId);
  const [bg, fg] = BANCO_COLOR[de?.institucion] || ['#8a909b', '#fff'];
  return pinta(e.tipo === 'corte' ? 'tijera' : e.tipo === 'prestamo' ? 'debt' : 'card', bg, fg);
}
function rowEvento(e) {
  const izq = t => `<div class="evento">${iconoEvento(e)}<div style="min-width:0">${t}</div></div>`;
  const d = F.diff(F.hoy(), e.fecha), u = urgencia(e);
  if (e.tipo === 'corte') {
    return `<div class="row ${u}">${izq(`<div class="t">${esc(e.nombre)}</div><div class="d">Corte · ${F.corta(e.fecha)}${d === 0 ? ' · desde hoy, mejor no uses esta tarjeta' : ''}</div>`)}<div class="r"><span class="pill ${u || 'info'}">${cuando(d)}</span></div></div>`;
  }
  if (e.tipo === 'sub') {
    return `<div class="row">${izq(`<div class="t">${esc(e.nombre)}</div><div class="d">Suscripción · se cobra ${F.corta(e.fecha)}${e.medio ? ' con ' + esc(e.medio) : ''}</div><button class="btn sm" style="margin-top:6px" data-a="cobrarSub" data-v="${esc(e.id)}">Ya se cobró</button>`)}<div class="r"><b>${money(e.monto)}</b><div class="d">${cuando(d)}</div></div></div>`;
  }
  const pagarHasta = F.sumarDias(e.fecha, -2);
  const sub = e.vencida ? `Venció el ${F.corta(e.fecha)}` : e.tipo === 'prestamo' ? `Cuota · ${F.corta(e.fecha)}` : `Pago máximo ${F.corta(e.fecha)}${e.monto > 0 && d > 2 ? ' · paga hasta el ' + F.corta(pagarHasta) : ''}`;
  const pill = u === 'bad' ? ' <span class="pill bad">Vencida</span>' : u === 'naranja' ? ' <span class="pill naranja">Por vencer</span>' : '';
  const botones = u ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn sm" data-a="pagar" data-v="${e.cardId ? 'c:' + esc(e.cardId) : 'p:' + esc(e.prestamoId)}">Registrar pago</button>${e.cardId ? `<button class="btn sm" data-a="yaPague" data-v="${esc(e.cardId)}|${F.iso(e.corte)}">Ya la pagué</button>` : ''}</div>` : '';
  return `<div class="row ${u}">${izq(`<div class="t">${esc(e.nombre)}${pill}</div><div class="d">${sub}</div>${botones}`)}<div class="r"><b>${e.monto > 0 ? money(e.monto) : 'Nada por pagar'}</b><div class="d ${u === 'bad' ? 'neg' : u === 'naranja' ? 'ntxt' : ''}">${cuando(d)}</div></div></div>`;
}
function rowMeta(m) {
  const a = ahorrado(m), obj = num(m.objetivo), pct = obj > 0 ? Math.min(100, a / obj * 100) : 0;
  const id = esc(m.id);
  return `<div class="card"><div style="display:flex;justify-content:space-between"><span class="t">${esc(m.nombre)}</span><span>${money(a)}${obj > 0 ? ' / ' + money(obj) : ''}</span></div>${obj > 0 ? `<div class="bar"><i class="ok" style="width:${pct}%"></i></div><div class="hint">${Math.round(pct)}% de tu meta</div>` : `<div class="hint" style="margin-top:4px">Aún no defines cuánto quieres juntar. Tócalo en "Editar meta".</div>`}
    <div class="btns" style="margin-top:10px"><button class="btn pri sm" data-a="guardarMeta" data-v="${id}">Guardar</button>${a > 0 ? `<button class="btn sm" data-a="sacarMeta" data-v="${id}">Sacar</button>` : ''}<button class="btn sm" data-a="editMeta" data-v="${id}">Editar meta</button></div></div>`;
}
function gastosPorCategoria(rp) {
  const ent = Object.entries(rp.cats).sort((a, b) => b[1] - a[1]);
  if (!ent.length) return '';
  const total = sum(ent, e => e[1]);
  const prev = rp.ant ? rp.ant.cats : {};
  return `<h2>En qué se fue tu dinero</h2><div class="card">${ent.map(([k, v]) => `<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${esc(k)}</span><span>${money(v)}</span></div><div class="bar"><i style="width:${v / total * 100}%"></i></div>${prev[k] ? `<div class="hint">Antes: ${money(prev[k])}</div>${cmpTxt(v, prev[k], true)}` : ''}</div>`).join('')}<div class="hint">Total: ${money(total)}${rp.ant ? ` · ${NOMBRE_ANTERIOR[ui.periodo]}: ${money(rp.ant.gastos)}` : ''}</div></div>`;
}
function vPInicio() {
  const r = resumenPersonal(), a = D().ajustes, rp = resumenPeriodo(ui.periodo), ant = resumenPeriodo(ui.periodo, 1);
  rp.ant = ant;
  let h = '';
  if (D().cuentas.length <= 2 && !D().movimientos.length) h += `<div class="tip">Primer paso: registra tu punto de partida. Agrega tus tarjetas, cuentas y billeteras con su saldo o deuda de hoy. <div style="margin-top:8px"><button class="btn sm" data-a="vista" data-v="tarjetas">Ir a Cuentas</button></div></div>`;
  h += `<div class="hero"><div class="sub" style="display:flex;justify-content:space-between;align-items:center">Dinero disponible<button class="x" data-a="ojo" aria-label="${ui.ojoCerrado ? 'Mostrar montos' : 'Ocultar montos'}">${ico(ui.ojoCerrado ? 'ojoNo' : 'ojo')}</button></div><div class="big">${money(r.disponible)}</div><div class="hint">Efectivo, cuentas y otros medios de pago personales</div></div>`;
  h += `<div class="seg" style="margin:4px 0 6px">${[['semana', 'Semana'], ['mes', 'Mes'], ['3meses', '3 meses'], ['anio', 'Año']].map(([k, l]) => `<button style="flex:1" data-a="periodo" data-v="${k}" class="${ui.periodo === k ? 'on' : ''}">${l}</button>`).join('')}</div><p class="sub" style="margin-bottom:8px">${esc(rp.titulo)}</p>`;
  h += `<div class="grid3"><div class="stat ok"><div class="l">Ingresos</div><div class="v">${money(rp.ingresos)}</div>${cmpTxt(rp.ingresos, ant.ingresos, false)}</div><div class="stat bad"><div class="l">Gastos</div><div class="v">${money(rp.gastos)}</div>${cmpTxt(rp.gastos, ant.gastos, true)}</div><div class="stat"><div class="l">Ahorrado</div><div class="v">${money(rp.ahorro)}</div>${cmpTxt(rp.ahorro, ant.ahorro, false)}</div></div>`;
  // Sábado y domingo: si aún no registras el sueldo de esta semana, un botón de un toque.
  const hoyD = F.hoy(), iniSem = F.inicioSemana(hoyD), finSem = F.sumarDias(iniSem, 7);
  const sueldoListo = D().movimientos.some(m => m.tipo === 'ingreso' && m.categoria === 'Sueldo' && enRango(m, iniSem, finSem));
  if ((hoyD.getDay() === 6 || hoyD.getDay() === 0) && !sueldoListo && num(a.sueldo ?? 100) > 0) h += `<div class="tip ok" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span>¿Ya te llegó tu sueldo de esta semana?</span><button class="btn pri sm" data-a="llegoSueldo">Llegó mi sueldo · ${money(num(a.sueldo ?? 100))}</button></div>`;
  const metaSem = num(a.ahorroSemanal);
  if (metaSem > 0 && r.ahorroSemana < metaSem) h += `<div class="tip ok">Págate primero: aparta ${money(metaSem - r.ahorroSemana)} para tu ahorro de esta semana. <div style="margin-top:8px"><button class="btn sm" data-a="nuevo" data-v="ahorro">Guardar en mi ahorro</button></div></div>`;
  else if (r.ahorroSemana > 0) h += `<div class="tip ok">Muy bien: esta semana ahorraste ${money(r.ahorroSemana)}${metaSem > 0 && r.ahorroSemana > metaSem ? `, ${money(r.ahorroSemana - metaSem)} más de tu meta semanal` : ''}.</div>`;
  const mt = tarjetasCredito().filter(c => c.corteDia).length >= 2 ? mejorTarjeta() : null;
  if (mt) {
    const resto = rankingTarjetas().filter(x => x !== mt && x.c.id !== mt.c.id);
    const filas = resto.map((x, k) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid rgba(0,0,0,.06)"><span>${k + 2}. ${esc(x.c.nombre)}</span><span style="text-align:right;white-space:nowrap">${x.sinCupo ? 'sin cupo libre' : `${F.corta(x.i.pagoCompraHoy)} · ${x.i.diasCompra} días`}</span></div>`).join('');
    h += `<div class="tip"><b>Mejor tarjeta para usar hoy: ${esc(mt.c.nombre)}</b><br>Lo que compres hoy se paga hasta el ${F.corta(mt.i.pagoCompraHoy)} (${mt.i.diasCompra} días).${resto.length ? `<details class="info" style="margin:8px 0 0;color:inherit"><summary style="text-decoration:underline">Ver el orden de las demás (${resto.length})</summary><div style="margin-top:6px">${filas}</div></details>` : ''}</div>`;
  }
  for (const c of tarjetasCredito()) if (c.consolidada && deudaTarjeta(c.id) > 0) h += `<div class="tip warn">${esc(c.nombre)} se pagó con tu préstamo y volvió a tener saldo (${money(deudaTarjeta(c.id))}). Cuidado con volver a acumular deuda.</div>`;
  const ev = vencimientos(15);
  h += `<h2>Próximos 15 días</h2>` + (ev.length ? ev.map(rowEvento).join('') : `<div class="empty">Nada por pagar en los próximos 15 días.</div>`);
  h += `<h2>Ahorro</h2>` + D().metas.filter(m => m.espacio === 'personal').map(rowMeta).join('') + `<button class="btn sm" data-a="nuevaMeta" data-v="personal">+ Nueva meta</button>`;
  h += gastosPorCategoria(rp);
  h += tarjetaSalud(rp);
  h += `<h2>Patrimonio</h2>` + tarjetaPatrimonio();
  return h;
}
// ===== Movimientos: buscar y filtrar por tipo y fecha =====
function claseMov(m) {
  if (m.tipo === 'transferencia') { if (esRetiro(m)) return 'retiro'; if (esAporte(m)) return 'aporte'; if (cuenta(m.cuentaDestinoId)?.tipo === 'credito') return 'deuda'; return 'mover'; }
  if (m.tipo === 'pago_prestamo' || m.tipo === 'pago_deuda') return 'deuda';
  if (m.tipo === 'retiro_ahorro') return 'ahorro';
  return m.tipo;
}
const FILTRO_TIPOS = {
  personal: [['', 'Todos los tipos'], ['gasto', 'Gastos'], ['ingreso', 'Ingresos'], ['deuda', 'Pagos de deudas'], ['ahorro', 'Ahorro'], ['retiro', 'Lo que pasé del negocio'], ['mover', 'Entre mis cuentas']],
  inversiones: [['', 'Todos los tipos'], ['gasto_inversion', 'Gastos'], ['ingreso_inversion', 'Ventas o ingresos']]
};
const FILTRO_FECHAS = [['', 'Todas las fechas'], ['semana', 'Esta semana'], ['mes', 'Este mes'], ['mesPasado', 'El mes pasado'], ['3meses', 'Últimos 3 meses'], ['anio', 'Este año'], ['rango', 'Elegir fechas…']];
const sinTildes = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function filtroDe(esp) { ui.filtros = ui.filtros || {}; return ui.filtros[esp] || (ui.filtros[esp] = { q: '', tipo: '', fecha: '', desde: '', hasta: '' }); }
function movsFiltrados(esp) {
  const f = filtroDe(esp);
  let lista = D().movimientos.filter(deEspacio(esp));
  if (f.tipo) lista = lista.filter(m => claseMov(m) === f.tipo);
  let ini = null, fin = null;
  if (f.fecha === 'mesPasado') [ini, fin] = rangoPeriodo('mes', 1);
  else if (f.fecha === 'rango') { if (f.desde) ini = F.parse(f.desde); if (f.hasta) fin = F.sumarDias(F.parse(f.hasta), 1); }
  else if (f.fecha) [ini, fin] = rangoPeriodo(f.fecha);
  if (ini) lista = lista.filter(m => F.parse(m.fecha) >= ini);
  if (fin) lista = lista.filter(m => F.parse(m.fecha) < fin);
  if (f.q.trim()) {
    const q = sinTildes(f.q.trim());
    lista = lista.filter(m => sinTildes([tituloMov(m), m.categoria, m.nota, etiquetaMov(m), cuenta(m.medioId || m.cuentaId)?.nombre, cuenta(m.cuentaDestinoId)?.nombre, num(m.monto).toFixed(2)].join(' ')).includes(q));
  }
  return ordenarMovs(lista);
}
function listaMovsHTML(esp) {
  const lista = movsFiltrados(esp), f = filtroDe(esp), filtrando = f.q || f.tipo || f.fecha;
  if (!lista.length) return `<div class="empty">${filtrando ? 'No hay movimientos con esos filtros.' : 'Todavía no hay movimientos. Toca el botón + para registrar el primero.'}</div>`;
  const entra = sum(lista.filter(m => signoMov(m, esp) > 0), m => num(m.monto)), sale = sum(lista.filter(m => signoMov(m, esp) < 0), m => num(m.monto) + num(m.intereses));
  return `<p class="hint" style="margin-bottom:8px">${lista.length} movimiento${lista.length === 1 ? '' : 's'}${entra ? ` · entró <b class="pos">${money(entra)}</b>` : ''}${sale ? ` · salió <b class="neg">${money(sale)}</b>` : ''}</p>` + lista.slice(0, 300).map(m => rowMov(m, esp)).join('');
}
function vMovs() {
  const esp = ui.esp, f = filtroDe(esp);
  let h = `<h2 style="margin-top:4px">Movimientos${f.q || f.tipo || f.fecha ? ' <button class="btn sm" data-a="limpiarFiltros">Quitar filtros</button>' : ''}</h2>`;
  h += `<label class="f" style="margin-bottom:8px"><input id="buscar" type="search" placeholder="Buscar: almuerzo, Visa, Netflix…" value="${esc(f.q)}" autocomplete="off"></label>`;
  h += `<div class="two"><label class="f"><select id="filtroTipo">${(FILTRO_TIPOS[esp] || FILTRO_TIPOS.personal).map(([v, l]) => `<option value="${v}" ${v === f.tipo ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="f"><select id="filtroFecha">${FILTRO_FECHAS.map(([v, l]) => `<option value="${v}" ${v === f.fecha ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
  if (f.fecha === 'rango') h += `<div class="two"><label class="f">Desde<input id="filtroDesde" type="date" value="${esc(f.desde)}"></label><label class="f">Hasta<input id="filtroHasta" type="date" value="${esc(f.hasta)}"></label></div>`;
  return h + `<div id="listaMovs">${listaMovsHTML(esp)}</div>`;
}
// Ordenar cuentas y tarjetas a gusto: el orden es el de la lista guardada; se cambia con ↑ ↓ dentro de cada grupo.
const GRUPOS_ORDEN = {
  bancos: c => !['credito', 'debito', 'billetera'].includes(c.tipo),
  credito: c => c.tipo === 'credito',
  debito: c => c.tipo === 'debito',
  billetera: c => c.tipo === 'billetera'
};
function flechasOrden(c, g) {
  const l = D().cuentas.filter(GRUPOS_ORDEN[g]), k = l.indexOf(c), id = esc(c.id);
  return `<span style="display:flex;gap:6px;flex-shrink:0"><button class="btn sm" data-a="moverCuenta" data-v="${id}|-1" ${k === 0 ? 'disabled' : ''}>↑</button><button class="btn sm" data-a="moverCuenta" data-v="${id}|1" ${k === l.length - 1 ? 'disabled' : ''}>↓</button></span>`;
}
const filaOrden = (c, g) => `<div class="row"><div style="display:flex;align-items:center">${bancoBadge(c)}<div class="t">${esc(nombreCuenta(c))}</div></div>${flechasOrden(c, g)}</div>`;
const botonOrden = (g, n) => n >= 2 ? `<button class="btn sm${ui.ordenar === g ? ' pri' : ''}" data-a="ordenar" data-v="${g}">${ui.ordenar === g ? 'Listo' : 'Ordenar'}</button> ` : '';
function rowTarjeta(c) {
  const deuda = deudaTarjeta(c.id), cupo = num(c.cupo), aPagar = pagoDelMes(c), difs = diferidosDe(c);
  let fechas = '<div class="hint">Configura corte y pago tocando la tarjeta</div>', pill = '';
  if (c.corteDia) {
    const i = F.infoTarjeta(c), dp = F.diff(F.hoy(), i.pago), pv = pagoVencido(c);
    fechas = i.cortePago < F.hoy()
      ? `<div class="d">Cortó: ${F.corta(i.cortePago)} · Pago máx: ${F.corta(i.pago)} · Próximo corte: ${F.corta(i.proxCorte)}</div>`
      : `<div class="d">Corte: ${F.corta(i.proxCorte)} · Pago máx: ${F.corta(i.pago)}</div>`;
    pill = pv && pv.vencida ? '<span class="pill bad">Vencida</span>' : aPagar <= 0 ? '<span class="pill ok">Sin pago pendiente</span>' : pv || dp <= 5 && !cicloPagado(c, i) ? '<span class="pill naranja">Por vencer</span>' : '<span class="pill ok">Al día</span>';
  }
  const pct = cupo > 0 ? Math.min(100, deuda / cupo * 100) : 0;
  const ib = infoBase(c), tras = comprasTrasCorte(c);
  const viejos = ib.lista.map(d => ({ ...d, quedan: aPagar > 0 ? d.quedan : d.quedan - 1 })).filter(d => d.quedan > 0);
  const nDif = viejos.length + difs.length, lineas = viejos.map(d => `<div class="hint">· ${esc(d.nombre)}: cuota ${money(d.cuota)}, faltan ${d.quedan}</div>`).join('') + difs.map(x => `<div class="hint">· ${esc(x.m.categoria || 'Compra')} ${money(num(x.m.monto))}: cuota ${money(x.i.cuota)}, faltan ${x.i.restantes} de ${x.i.meses}</div>`).join('');
  const dif = c.corteDia && deuda > 0 ? `<div class="hint" style="margin-top:4px">A pagar este mes: <b>${money(aPagar)}</b>${tras ? ` · Para el próximo mes: ${money(tras)}` : ''}</div>` + (nDif ? `<details class="info" style="margin:6px 0 0"><summary style="text-decoration:underline">Ver diferidos (${nDif})</summary><div style="margin-top:4px">${lineas}</div></details>` : "") : "";
  if (ui.ordenar === 'credito') return `<div class="card" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="t" style="display:flex;align-items:center">${bancoBadge(c)}${esc(nombreCuenta(c))}</span>${flechasOrden(c, 'credito')}</div>`;
  return `<div class="card click" data-a="editCuenta" data-v="${esc(c.id)}" style="cursor:pointer"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="t" style="display:flex;align-items:center">${bancoBadge(c)}${esc(nombreCuenta(c))}</span>${pill}</div>${fechas}${cupo > 0 ? `<div class="bar"><i class="${pct > 70 ? 'bad' : pct > 40 ? 'warn' : ''}" style="width:${pct}%"></i></div><div class="hint">${money(deuda)} usados de ${money(cupo)} · libre ${money(cupo - deuda)}</div>` : `<div class="hint" style="margin-top:4px">Deuda: ${money(deuda)}</div>`}${dif}</div>`;
}
function vTarjetas() {
  const cred = tarjetasCredito(), otras = D().cuentas.filter(c => c.tipo !== 'credito');
  const deudaT = sum(cred, c => deudaTarjeta(c.id)), cupoT = sum(cred, c => num(c.cupo));
  const bancos = otras.filter(GRUPOS_ORDEN.bancos);
  let h = `<h2 style="margin-top:4px">Cuentas bancarias y efectivo <span>${botonOrden('bancos', bancos.length)}<button class="btn sm" data-a="nuevaCuenta" data-v="ahorros">+ Agregar</button></span></h2>`;
  h += bancos.map(c => ui.ordenar === 'bancos' ? filaOrden(c, 'bancos') : `<div class="row click" data-a="editCuenta" data-v="${esc(c.id)}"><div style="display:flex;align-items:center">${bancoBadge(c)}<div><div class="t">${esc(nombreCuenta(c))}</div><div class="d">${TIPO_CUENTA[c.tipo] || ''} · ${c.espacio === 'negocio' ? 'Negocio' : 'Personal'}</div></div></div><div class="r"><b>${money(saldo(c.id))}</b></div></div>`).join('');
  if (cuentasConSaldo('personal').length >= 2) h += `<button class="btn sm" style="margin:2px 0 4px" data-a="nuevo" data-v="mover">Sacar del cajero o pasar entre mis cuentas</button>`;
  h += `<h2>Tarjetas de crédito <span>${botonOrden('credito', cred.length)}<button class="btn sm" data-a="nuevaCuenta" data-v="credito">+ Agregar</button></span></h2>`;
  if (cred.length) h += `<div class="grid2"><div class="stat warn"><div class="l">Deuda en tarjetas</div><div class="v">${money(deudaT)}</div></div><div class="stat"><div class="l">Cupo libre</div><div class="v">${money(Math.max(0, cupoT - deudaT))}</div></div></div>`;
  h += cred.length ? cred.map(rowTarjeta).join('') : `<div class="empty">Agrega tus tarjetas de crédito con su deuda actual, día de corte y día de pago.</div>`;
  const debs = otras.filter(c => c.tipo === 'debito');
  if (debs.length) h += `<h3 style="font-size:14px;margin:14px 0 6px;display:flex;justify-content:space-between;align-items:center">Tarjetas de débito <span>${botonOrden('debito', debs.length)}</span></h3>` + debs.map(c => { if (ui.ordenar === 'debito') return filaOrden(c, 'debito'); const v = c.cuentaVinculadaId && cuenta(c.cuentaVinculadaId); return `<div class="row click" data-a="editCuenta" data-v="${esc(c.id)}"><div style="display:flex;align-items:center">${bancoBadge(c)}<div><div class="t">${esc(nombreCuenta(c))}</div><div class="d">${v ? 'Sale de ' + esc(nombreCuenta(v)) : 'Lleva su propio saldo'}</div></div></div><div class="r"><b>${money(saldo(v ? v.id : c.id))}</b></div></div>`; }).join('');
  const bill = otras.filter(c => c.tipo === 'billetera');
  h += `<h2>Otros medios de pago <span>${botonOrden('billetera', bill.length)}<button class="btn sm" data-a="nuevaCuenta" data-v="billetera">+ Agregar</button></span></h2>`;
  h += bill.length ? bill.map(c => ui.ordenar === 'billetera' ? filaOrden(c, 'billetera') : `<div class="row click" data-a="editCuenta" data-v="${esc(c.id)}"><div style="display:flex;align-items:center">${bancoBadge(c)}<div><div class="t">${esc(nombreCuenta(c))}</div><div class="d">${c.llevaSaldo ? 'Saldo disponible' : 'Toca para poner tu saldo'}</div></div></div>${c.llevaSaldo ? `<div class="r"><b>${money(saldo(c.id))}</b><div style="margin-top:4px"><button class="btn sm" data-a="recargar" data-v="${esc(c.id)}">Recargar</button></div></div>` : ''}</div>`).join('') : `<div class="empty">Por ejemplo Ugly Cash o Binance. Puedes llevar su saldo.</div>`;
  const subs = D().suscripciones || [];
  h += `<h2>Suscripciones <button class="btn sm" data-a="nuevaSub">+ Agregar</button></h2>`;
  h += subs.length ? `<div class="stat" style="margin-bottom:8px"><div class="l">Total al mes en suscripciones</div><div class="v">${money(totalSuscripciones())}</div><div class="hint">${money(totalSuscripciones() * 12)} al año</div></div>` + subs.slice().sort((x, y) => num(x.dia) - num(y.dia)).map(s => `<div class="row click" data-a="editSub" data-v="${esc(s.id)}"><div><div class="t">${esc(s.nombre)}</div><div class="d">Se cobra el ${num(s.dia)} de cada mes · próximo ${F.corta(proximoCobroSub(s))}${cuenta(s.cuentaId) ? ' · ' + esc(cuenta(s.cuentaId).nombre) : ''}</div></div><div class="r"><b>${money(num(s.monto))}</b></div></div>`).join('') : `<div class="empty">Agrega tus streamings y cuentas de IA con lo que cuestan y el día de cobro.</div>`;
  if (Nube.usuario && !pushActivo()) h += `<h2>Alertas</h2><div class="card"><p class="sub">🔔 Activa las <b>notificaciones de la app</b> para que te avise antes de cada pago.</p><div class="btns" style="margin-top:10px"><button class="btn pri" data-a="vista" data-v="ajustes">Ir a Ajustes</button></div></div>`;
  return h;
}
// Préstamo con tabla de cuotas: lo importante arriba (próxima cuota, avance, cuánto falta) y la tabla completa plegada.
// Columnas que se pueden mostrar en la tabla de cuotas; cada préstamo guarda cuáles quieres ver.
const COLS_PRESTAMO = {
  fecha: ['Fecha', c => { const f = F.parse(c.fecha); return `${f.getDate()}/${f.getMonth() + 1}/${String(f.getFullYear()).slice(2)}`; }],
  saldo: ['Saldo', c => money(c._saldo)],
  capital: ['Capital', c => money(num(c.capital))],
  interes: ['Interés', c => money(num(c.interes))],
  seguro: ['Seguro', c => money(num(c.seguro))],
  cuota: ['Cuota', c => money(num(c.cuota))],
  estado: ['Estado', (c, k, i) => k < i.pagadas ? '<span class="pill ok">Pagada</span>' : k === i.pagadas ? '<span class="pill warn">Próxima</span>' : '']
};
const COLS_DEFECTO = ['fecha', 'saldo', 'capital', 'interes', 'cuota', 'estado'];
function tarjetaPrestamoTabla(p, i) {
  const pct = i.capitalTotal > 0 ? i.capitalPagado / i.capitalTotal * 100 : 0, id = esc(p.id);
  const cols = (Array.isArray(p.columnas) && p.columnas.length ? p.columnas : COLS_DEFECTO).filter(k => COLS_PRESTAMO[k]);
  // Saldo de capital antes de cada cuota: monto del préstamo menos el capital ya pagado.
  let saldoCap = num(p.montoOriginal) || i.capitalTotal;
  const tabla = p.tabla.map(c => { const x = Object.assign({}, c, { _saldo: r2(saldoCap) }); saldoCap -= num(c.capital); return x; });
  const der = k => k === 'fecha' || k === 'estado' ? '' : 'text-align:right;';
  const filas = tabla.map((c, k) => `<tr style="${k === i.pagadas ? 'font-weight:600' : k < i.pagadas ? 'color:var(--hint)' : ''}"><td>${c.n || k + 1}</td>${cols.map(col => `<td style="${der(col)}padding:3px 2px">${COLS_PRESTAMO[col][1](c, k, i)}</td>`).join('')}</tr>`).join('');
  const chips = Object.entries(COLS_PRESTAMO).map(([k, [l]]) => `<button type="button" data-a="colPrestamo" data-v="${id}|${k}" class="${cols.includes(k) ? 'on' : ''}">${l}</button>`).join('');
  return `<div class="card">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="t" style="display:flex;align-items:center">${bancoBadge(p)}${esc(p.nombre)}${p.institucion ? ' · ' + esc(p.institucion) : ''}</span><button class="btn sm" data-a="editPrestamo" data-v="${id}">Editar</button></div>
    ${i.rest ? `<div class="stat warn" style="margin:10px 0"><div class="l">Próxima cuota · ${F.corta(i.fechaTabla)} ${i.fechaTabla.getFullYear()}</div><div class="v">${money(i.cuotaActual)}</div></div>` : `<div class="tip ok" style="margin:10px 0">¡Préstamo pagado por completo!</div>`}
    <div style="display:flex;justify-content:space-between;font-size:14px"><span>Falta por pagar</span><b>${money(i.deuda)}</b></div>
    <div class="bar"><i class="ok" style="width:${pct}%"></i></div>
    <div class="hint">Cuota ${i.pagadas} de ${i.total} pagadas · capital pagado ${money(i.capitalPagado)} de ${money(i.capitalTotal)} (${Math.round(pct)}%) · terminas en ${F.mesNombre(i.fin)}</div>
    <div class="hint" style="margin-top:2px">En total pagarás ${money(i.totalPagar)}: ${money(i.capitalTotal)} del préstamo + ${money(i.costoTotal)} de intereses y seguro.</div>
    <details class="info" style="margin-top:10px" ${ui.tablaAbierta === p.id ? 'open' : ''} data-tabla="${id}"><summary>Ver tabla de cuotas (${i.total})</summary>
      <div class="hint" style="margin:8px 0 4px">Columnas que quieres ver:</div><div class="chips chicos" style="margin-bottom:6px">${chips}</div>
      <div style="overflow-x:auto"><table style="width:100%;font-size:12px;border-collapse:collapse"><thead><tr class="hint"><td>#</td>${cols.map(col => `<td style="${der(col)}">${COLS_PRESTAMO[col][0]}</td>`).join('')}</tr></thead><tbody>${filas}</tbody></table></div></details>
    ${i.rest ? `<div style="margin-top:10px"><button class="btn sm pri" data-a="pagar" data-v="p:${id}">Registrar pago de cuota</button></div>` : ''}
  </div>`;
}
// Lee el PDF de la tabla de amortización EN ESTE DISPOSITIVO (el archivo no se sube a ningún lado)
// y arma la tabla de cuotas. Funciona con PDFs que tienen texto (no con fotos escaneadas).
async function leerPdfPrestamo(file) {
  if (!window.pdfjsLib) {
    await cargarScript('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js');
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  }
  const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  let texto = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const pag = await (await pdf.getPage(i)).getTextContent();
    texto += ' ' + pag.items.map(x => x.str).join(' ');
  }
  texto = texto.replace(/\s+/g, ' ');
  const n = s => parseFloat(String(s).replace(/,/g, ''));
  // Fila: número, fecha (dd-mm-aaaa o dd/mm/aaaa), saldo, capital, interés, seguro, otros, abono, cuota
  const num2 = '(-?[\\d,]+\\.\\d{2})';
  const fila = new RegExp(`(?:^|\\s)(\\d{1,3})\\s+(\\d{2})[-/](\\d{2})[-/](\\d{4})\\s+${num2}\\s+${num2}\\s+${num2}\\s+${num2}\\s+${num2}\\s+${num2}\\s+${num2}`, 'g');
  const cuotas = []; let m;
  while ((m = fila.exec(texto))) {
    const [, div, dd, mm, aa, , capital, interes, seguro, otros, , cuota] = m;
    cuotas.push({ n: +div, fecha: `${aa}-${mm}-${dd}`, capital: n(capital), interes: n(interes), seguro: r2(n(seguro) + n(otros)), cuota: n(cuota) });
  }
  if (!cuotas.length) throw new Error('No encontré la tabla de cuotas en ese PDF. Asegúrate de que sea el PDF original del banco (no una foto).');
  const monto = (texto.match(/Monto\s*\$?\s*([\d,]+\.\d{2})/i) || [])[1];
  const banco = BANCOS_EC.find(b => sinTildes(texto).includes(sinTildes(b.replace(/^Banco\s+/, '')))) || (/banecuador/i.test(texto) ? 'BanEcuador' : '');
  return { tipo: 'tabla-prestamo', nombre: 'Préstamo', institucion: banco, monto: monto ? n(monto) : r2(sum(cuotas, c => c.capital)), cuotas };
}
let tablaPendiente = null;
function confirmarTablaPrestamo(d) {
  tablaPendiente = d;
  const c = d.cuotas, total = sum(c, x => num(x.cuota)), cap = sum(c, x => num(x.capital));
  abrir({
    html: () => cabecera('Tabla de cuotas encontrada') + `<div class="card">
      ${[['Banco', d.institucion || '—'], ['Monto del préstamo', money(num(d.monto))], ['Cuotas', c.length], ['Primera cuota', `${F.corta(F.parse(c[0].fecha))} ${c[0].fecha.slice(0, 4)} · ${money(num(c[0].cuota))}`], ['Última cuota', `${F.corta(F.parse(c[c.length - 1].fecha))} ${c[c.length - 1].fecha.slice(0, 4)} · ${money(num(c[c.length - 1].cuota))}`], ['Total a pagar', money(total)]].map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:4px 0"><span class="sub">${k}</span><b>${esc(v)}</b></div>`).join('')}
      ${Math.abs(cap - num(d.monto)) > 1 ? `<p class="hint" style="color:var(--warn)">Ojo: el capital de las cuotas (${money(cap)}) no coincide con el monto. Revisa que el PDF sea el correcto.</p>` : ''}
    </div><p class="hint" style="margin-bottom:12px">El PDF se leyó en este dispositivo y no se subió a ningún lado. Solo se guardan las fechas y montos de las cuotas en tu cuenta.</p>
    <div class="btns"><button type="button" class="btn pri" data-a="guardarTablaPrestamo">Guardar préstamo</button><button type="button" class="btn" data-a="cerrar">Cancelar</button></div>`
  });
}
function importarTablaPrestamo(d) {
  if (!d || d.tipo !== 'tabla-prestamo' || !Array.isArray(d.cuotas) || !d.cuotas.length) throw new Error('formato');
  const cuotas = d.cuotas.map((c, k) => ({ n: c.n || k + 1, fecha: String(c.fecha), capital: r2(num(c.capital)), interes: r2(num(c.interes)), seguro: r2(num(c.seguro)), cuota: r2(num(c.cuota)) }));
  if (cuotas.some(c => !/^\d{4}-\d{2}-\d{2}$/.test(c.fecha) || c.cuota <= 0)) throw new Error('formato');
  // Si ya existe el mismo préstamo (mismo banco y monto), se actualiza; si no, se crea.
  let p = D().prestamos.find(x => x.institucion === d.institucion && num(x.montoOriginal) === num(d.monto));
  if (!p) { p = { id: Datos.id(), cuotasPagadasInicial: 0 }; D().prestamos.push(p); }
  Object.assign(p, { nombre: p.nombre || d.nombre || 'Préstamo', institucion: d.institucion || p.institucion || '', montoOriginal: r2(num(d.monto)), tabla: cuotas, totalCuotas: cuotas.length, cuota: cuotas[0].cuota, diaPago: F.parse(cuotas[0].fecha).getDate() });
  Datos.guardar();
  return p;
}
function vDeudas() {
  const r = resumenPersonal();
  let h = `<div class="hero"><div class="sub">Deuda total</div><div class="big">${money(r.deudaTotal)}</div><div class="hint">Tarjetas ${money(r.deudaT)} · Sin fecha ${money(r.deudaI)} · Préstamos ${money(r.deudaP)}</div></div>`;
  // Orden: tarjetas, deudas sin fecha y al final préstamos.
  let pr = `<h2>Préstamos <span style="display:flex;gap:6px"><button class="btn sm" data-a="importarPrestamo">Subir PDF de la tabla</button><button class="btn sm" data-a="nuevoPrestamo">+ Agregar</button></span></h2><input type="file" id="archivoPrestamo" accept="application/pdf,.pdf,application/json,.json" hidden>`;
  pr += D().prestamos.length ? D().prestamos.map(p => {
    const i = prestamoInfo(p), pct = i.total > 0 ? i.pagadas / i.total * 100 : 0;
    if (i.tabla) return tarjetaPrestamoTabla(p, i);
    return `<div class="card click" data-a="editPrestamo" data-v="${esc(p.id)}" style="cursor:pointer"><div style="display:flex;justify-content:space-between"><span class="t" style="display:flex;align-items:center">${bancoBadge(p)}${esc(p.nombre)}${p.institucion ? ' · ' + esc(p.institucion) : ''}</span><b>${money(num(p.cuota))}/mes</b></div><div class="bar"><i class="ok" style="width:${pct}%"></i></div><div class="hint">Cuota ${i.pagadas} de ${i.total} · faltan ${i.rest} (${money(i.deuda)})${i.proximo ? ' · próxima: ' + F.corta(i.proximo) : ''}</div><div style="margin-top:8px"><button class="btn sm" data-a="pagar" data-v="p:${esc(p.id)}">Registrar pago de cuota</button></div></div>`;
  }).join('') : `<div class="empty">Agrega tu préstamo. Puedes cargarlo desde la tabla de amortización.</div>`;
  let sf = `<h2>Deudas sin fecha <button class="btn sm" data-a="nuevaDeuda">+ Agregar</button></h2>`;
  sf += D().deudas.length ? D().deudas.map(d => `<div class="card"><div class="click" data-a="editDeuda" data-v="${esc(d.id)}" style="cursor:pointer;display:flex;justify-content:space-between;gap:10px"><div><div class="t">${esc(d.nombre)}</div><div class="d">${d.nota ? esc(d.nota) + ' · ' : ''}de ${money(num(d.monto))}</div></div><div class="r"><b>${money(deudaPendiente(d))}</b><div class="d">pendiente</div></div></div>${deudaPendiente(d) > 0 ? `<div style="margin-top:8px"><button class="btn sm" data-a="pagar" data-v="d:${esc(d.id)}">Registrar un pago</button></div>` : ''}</div>`).join('') : `<div class="empty">Por ejemplo, dinero que te prestó un familiar o un amigo. No genera alertas.</div>`;
  h += `<h2>Tarjetas</h2>` + (tarjetasCredito().filter(c => deudaTarjeta(c.id) > 0).map(c => `<div class="row click" data-a="pagar" data-v="c:${esc(c.id)}"><div><div class="t" style="display:flex;align-items:center">${bancoBadge(c)}${esc(c.nombre)}</div><div class="d">A pagar este mes ${money(pagoDelMes(c))} · toca para registrar un pago</div></div><div class="r"><b>${money(deudaTarjeta(c.id))}</b><div class="d">deuda total</div></div></div>`).join('') || `<div class="empty">No tienes deuda en tarjetas.</div>`);
  return h + sf + pr;
}

// ===================== Vistas: Negocio =====================
function vNResumen() {
  const r = resumenNegocio(), a = D().ajustes, totalVentas = r.ventas + r.servicios;
  const pctRep = totalVentas > 0 ? r.costo / totalVentas * 100 : 0;
  let h = `<p class="sub" style="margin-bottom:8px">${F.mesNombre(r.ini)}</p>`;
  h += `<div class="hero"><div class="sub">Ventas del mes (productos + mano de obra)</div><div class="big">${money(totalVentas)}</div>${totalVentas > 0 ? `<div class="bar"><i class="warn" style="width:${pctRep}%"></i><i class="ok" style="width:${100 - pctRep}%"></i></div><div style="display:flex;justify-content:space-between" class="hint"><span>Para reponer ${money(r.costo)}</span><span>Ganancia ${money(r.gananciaProd + r.gananciaServ)}</span></div>` : ''}</div>`;
  h += `<div class="grid2"><div class="stat ok"><div class="l">Ganancia productos</div><div class="v">${money(r.gananciaProd)}</div></div><div class="stat ok"><div class="l">Mano de obra</div><div class="v">${money(r.gananciaServ)}</div></div><div class="stat bad"><div class="l">Salió (compras y gastos)</div><div class="v">${money(r.compras + r.gastos)}</div></div><div class="stat"><div class="l">Dinero en caja</div><div class="v">${money(r.caja)}</div></div></div>`;
  h += `<div class="card"><div class="t" style="margin-bottom:6px">Movimiento del mes</div>
    <div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span>Entró por ventas y mano de obra</span><b class="pos">+${money(r.ventas + r.servicios)}</b></div>
    <div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span>Compras para reponer stock</span><b class="neg">-${money(r.compras)}</b></div>
    <div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span>Otros gastos (herramientas, equipos…)</span><b class="neg">-${money(r.gastos)}</b></div>
    <div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span>Pasaste a personal</span><b class="neg">-${money(r.retiros)}</b></div>
    ${r.aportes ? `<div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span>Pusiste de tu dinero personal</span><b class="pos">+${money(r.aportes)}</b></div>` : ''}
    <div class="btns" style="margin-top:10px"><button class="btn" data-a="nuevo" data-v="venta">Registrar venta</button><button class="btn" data-a="nuevo" data-v="compra">Registrar compra</button></div></div>`;
  h += `<div class="card" style="border-color:var(--ok)"><div class="t pos" style="font-weight:600">Puedes retirar ${money(r.retirable)}</div><p class="hint" style="margin-top:4px">${num(a.pctCrecerProductos)}% de la ganancia de productos se queda para crecer el inventario (${money(r.crecerSug)}) y ${num(a.pctEquiposServicio)}% de la mano de obra va al fondo de equipos (${money(r.fondoSug)}). Ya retiraste ${money(r.retiros)} este mes. Si quieres dejar todo para crecer, no retires.</p><div class="btns" style="margin-top:10px"><button class="btn pri" data-a="nuevo" data-v="retiro">Pasar a personal</button><button class="btn" data-a="nuevo" data-v="aporte">Poner dinero mío</button></div></div>`;
  if (r.fondoPendiente > 0.004) h += `<div class="tip">Aparta ${money(r.fondoPendiente)} al fondo de equipos y herramientas este mes. <div style="margin-top:8px"><button class="btn sm" data-a="nuevo" data-v="ahorro">Apartar</button></div></div>`;
  const bajos = D().productos.filter(p => stock(p) <= num(p.minimo));
  if (bajos.length) h += `<div class="tip warn">Quedan pocas unidades: ${bajos.map(p => `${esc(p.nombre)} (${stock(p)})`).join(', ')}</div>`;
  h += `<h2>Fondos</h2>` + D().metas.filter(m => m.espacio === 'negocio').map(rowMeta).join('');
  const hoy = F.hoy(), meses = [];
  for (let k = 5; k >= 0; k--) { const d = new Date(hoy.getFullYear(), hoy.getMonth() - k, 1); meses.push({ mes: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()], valor: gananciaNegocioMes(d.getFullYear(), d.getMonth()) }); }
  const actual = meses[5].valor, anterior = meses[4].valor;
  h += `<h2>Ganancia de cada mes</h2><div class="card">${miniBarras(meses)}<div class="hint">Productos + mano de obra − otros gastos del negocio.</div>${anterior ? cmpTxt(actual, anterior, false).replace(NOMBRE_ANTERIOR[ui.periodo], 'el mes pasado') : ''}</div>`;
  return h;
}
function vNProductos() {
  let h = `<h2 style="margin-top:4px">Productos <button class="btn sm" data-a="nuevoProducto">+ Agregar</button></h2>`;
  if (!D().productos.length) return h + `<div class="empty">Agrega tus productos con su costo, precio de venta y cuántos tienes.</div>`;
  const valor = sum(D().productos, p => stock(p) * num(p.costo));
  h += `<div class="grid2"><div class="stat"><div class="l">Productos</div><div class="v">${D().productos.length}</div></div><div class="stat"><div class="l">Valor del inventario</div><div class="v">${money(valor)}</div></div></div>`;
  h += D().productos.slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map(p => {
    const s = stock(p), g = num(p.precio) - num(p.costo), bajo = s <= num(p.minimo);
    const margen = num(p.precio) > 0 ? Math.round(g / num(p.precio) * 100) : 0;
    return `<div class="row click ${bajo ? 'warn' : ''}" data-a="editProducto" data-v="${esc(p.id)}"><div><div class="t">${esc(p.nombre)}</div><div class="d">Costo ${money(num(p.costo))} · Venta ${money(num(p.precio))} · margen ${margen}%</div></div><div class="r"><b class="pos">+${money(g)}</b><div class="d ${bajo ? 'wtxt' : ''}">${s} en stock</div></div></div>`;
  }).join('');
  const rk = rankingProductos();
  if (rk.length) {
    const top = (lista, campo, fmt) => lista.slice().sort((a, b) => b[campo] - a[campo]).slice(0, 5).map((x, i) => `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:14px"><span>${i + 1}. ${esc(x.p.nombre)}</span><b>${fmt(x)}</b></div>`).join('');
    h += `<h2>Lo que más se vende · ${F.hoy().getFullYear()}</h2><div class="card">${top(rk, 'unidades', x => `${x.unidades} unid.`)}</div>`;
    h += `<h2>Lo que más ganancia deja</h2><div class="card">${top(rk, 'ganancia', x => `${money(x.ganancia)} · ${x.ventas > 0 ? Math.round(x.ganancia / x.ventas * 100) : 0}%`)}<p class="hint" style="margin-top:6px">Conviene tener siempre en stock lo que aparece arriba en las dos listas.</p></div>`;
  }
  return h;
}
// Una venta = todos sus productos + su mano de obra (comparten "grupo"). Las ventas antiguas sin grupo van solas.
function gruposVentas() {
  const g = new Map();
  for (const m of D().movimientos) if (m.tipo === 'venta' || m.tipo === 'servicio') { const k = m.grupo || m.id; if (!g.has(k)) g.set(k, []); g.get(k).push(m); }
  return [...g.entries()].map(([k, ms]) => ({
    k, ms, fecha: ms[0].fecha, creado: Math.max(...ms.map(x => x.creado || 0)),
    total: sum(ms, x => num(x.monto)),
    ganancia: sum(ms, x => x.tipo === 'venta' ? num(x.monto) - num(x.cantidad) * num(x.costoUnit) : num(x.monto) - num(x.materiales))
  })).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado - a.creado);
}
const lineaProducto = x => { const p = D().productos.find(p => p.id === x.productoId); return `${p ? p.nombre : 'Producto'} ×${num(x.cantidad)}`; };
function rowVenta(g) {
  return `<div class="row click" data-a="verVenta" data-v="${esc(g.k)}"><div><div class="t">${esc(tituloVenta(g))}</div><div class="d">${F.corta(F.parse(g.fecha))} ${F.parse(g.fecha).getFullYear()}</div></div><div class="r"><b class="pos">+${money(g.total)}</b></div></div>`;
}
// Título de una venta: el que escribiste; en ventas antiguas, el trabajo o los productos.
function tituloVenta(g) {
  const t = g.ms.find(x => x.titulo)?.titulo; if (t) return t;
  const mano = g.ms.find(x => x.tipo === 'servicio'), prods = g.ms.filter(x => x.tipo === 'venta').map(lineaProducto);
  return mano && mano.nota ? mano.nota : prods.length ? prods.join(', ') : 'Mano de obra';
}
function vNVentas() {
  const gs = gruposVentas();
  return `<div class="btns" style="margin-bottom:10px"><button class="btn pri" data-a="nuevo" data-v="venta">Registrar venta</button></div>` + (gs.length ? gs.map(rowVenta).join('') : `<div class="empty">Aquí verás tus ventas y trabajos de mano de obra.</div>`);
}
function verVenta(k) {
  const g = gruposVentas().find(x => x.k === k); if (!g) return;
  if (g.ms.length === 1 && !g.ms[0].titulo) { verMov(g.ms[0].id); return; }
  const lineas = g.ms.map(x => `<div class="row click" data-a="verMov" data-v="${esc(x.id)}"><div><div class="t">${esc(x.tipo === 'venta' ? lineaProducto(x) : 'Mano de obra')}</div><div class="d">${x.tipo === 'venta' ? `${money(num(x.precio ?? num(x.monto) / num(x.cantidad)))} c/u · ganancia ${money(num(x.monto) - num(x.cantidad) * num(x.costoUnit))}` : 'Toda es ganancia'}</div></div><div class="r"><b>${money(num(x.monto))}</b></div></div>`).join('');
  abrir({
    html: () => cabecera(esc(tituloVenta(g))) + `<p class="sub" style="margin-bottom:8px">${F.corta(F.parse(g.fecha))} · toca una línea para editarla</p>${lineas}<div class="card"><div style="display:flex;justify-content:space-between"><b>Total cobrado</b><b class="pos">${money(g.total)}</b></div><div style="display:flex;justify-content:space-between;margin-top:4px" class="sub"><span>Ganancia</span><span>${money(g.ganancia)}</span></div></div><div class="err" id="err"></div><div class="btns"><button type="button" class="btn danger" data-a="eliminar">Eliminar toda la venta</button><button type="button" class="btn" data-a="cerrar">Cerrar</button></div>`,
    eliminar: () => { const ids = new Set(g.ms.map(x => x.id)); D().movimientos = D().movimientos.filter(x => !ids.has(x.id)); return null; },
    ok: 'Venta eliminada'
  });
}
function vNCompras() {
  const lista = ordenarMovs(D().movimientos.filter(m => m.tipo === 'compra' || m.tipo === 'ajuste' || (m.tipo === 'gasto' && m.espacio === 'negocio')));
  return `<div class="btns" style="margin-bottom:10px"><button class="btn pri" data-a="nuevo" data-v="compra">Registrar compra</button></div>` + (lista.length ? lista.map(m => rowMov(m, 'negocio')).join('') : `<div class="empty">Aquí verás tus compras de mercadería y gastos como equipos y herramientas.</div>`);
}

// ===================== Vistas: Inversiones =====================
function vILista() {
  if (ui.invSel) return vIDetalle();
  const invs = D().inversiones, tot = invs.map(resumenInversion);
  const ti = sum(tot, x => x.invertido), tr = sum(tot, x => x.recuperado);
  let h = `<div class="hero"><div class="sub">Total gastado en inversiones</div><div class="big">${money(ti)}</div><div class="hint">Todo lo que has puesto en tus inversiones.</div></div>`;
  h += `<div class="grid2"><div class="stat ok"><div class="l">Recuperado</div><div class="v">${money(tr)}</div></div><div class="stat ${tr - ti >= 0 ? 'ok' : 'warn'}"><div class="l">Resultado</div><div class="v">${money(tr - ti)}</div></div></div>`;
  h += `<h2>Mis inversiones <button class="btn sm" data-a="nuevaInv">+ Nueva</button></h2>`;
  h += invs.map((inv, k) => `<div class="row click" data-a="verInv" data-v="${esc(inv.id)}"><div><div class="t">${esc(inv.nombre)}</div><div class="d">Gastado ${money(tot[k].invertido)} · recuperado ${money(tot[k].recuperado)}${inv.fechaRetorno ? ' · retorno ' + F.corta(F.parse(inv.fechaRetorno)) : ''}</div></div><div class="r"><b class="${tot[k].resultado >= 0 ? 'pos' : 'neg'}">${money(tot[k].resultado)}</b>${tot[k].invertido > 0 && tot[k].recuperado > 0 ? `<div class="d">${Math.round(tot[k].resultado / tot[k].invertido * 100)}%</div>` : ''}</div></div>`).join('') || `<div class="empty">Crea tu primera inversión.</div>`;
  return h;
}
function vIDetalle() {
  const inv = D().inversiones.find(i => i.id === ui.invSel);
  if (!inv) { ui.invSel = null; return vILista(); }
  const r = resumenInversion(inv), lista = ordenarMovs(D().movimientos.filter(m => m.inversionId === inv.id));
  let h = `<button class="back" data-a="volverInv">‹ Todas las inversiones</button><h1>${esc(inv.nombre)}</h1>${inv.descripcion ? `<p class="sub">${esc(inv.descripcion)}</p>` : ''}`;
  h += `<div class="grid3" style="margin-top:10px"><div class="stat bad"><div class="l">Gastado</div><div class="v">${money(r.invertido)}</div></div><div class="stat ok"><div class="l">Recuperado</div><div class="v">${money(r.recuperado)}</div></div><div class="stat ${r.resultado >= 0 ? 'ok' : 'warn'}"><div class="l">${r.resultado >= 0 ? 'Ganancia' : 'Falta recuperar'}</div><div class="v">${money(Math.abs(r.resultado))}</div></div></div>`;
  const rent = r.invertido > 0 ? Math.round(r.resultado / r.invertido * 100) : null;
  const lineas = [];
  if (rent !== null && r.recuperado > 0) lineas.push(`<div style="display:flex;justify-content:space-between;padding:3px 0"><span>Rentabilidad hasta hoy</span><b class="${rent >= 0 ? 'pos' : 'neg'}">${rent}%</b></div><p class="hint">Por cada $1 que pusiste, ${rent >= 0 ? 'ganaste' : 'perdiste'} ${money(Math.abs(rent) / 100)}.</p>`);
  if (inv.fechaRetorno) { const fr = F.parse(inv.fechaRetorno), dd = F.diff(F.hoy(), fr); lineas.push(`<div style="display:flex;justify-content:space-between;padding:3px 0"><span>Fecha estimada de retorno</span><b>${F.corta(fr)} ${fr.getFullYear()}</b></div><p class="hint">${dd > 0 ? `Faltan ${dd} días.` : dd === 0 ? 'Es hoy.' : `Pasó hace ${-dd} días.`}</p>`); }
  if (num(inv.esperado) > 0 && r.invertido > 0) { const re = Math.round((num(inv.esperado) - r.invertido) / r.invertido * 100); lineas.push(`<div style="display:flex;justify-content:space-between;padding:3px 0"><span>Esperas recuperar</span><b>${money(num(inv.esperado))}</b></div><p class="hint">Si se cumple, la rentabilidad sería de ${re}% sobre lo gastado hasta hoy.</p>`); }
  h += lineas.length ? `<div class="card">${lineas.join('')}</div>` : `<p class="hint" style="margin-bottom:10px">Toca "Editar" para poner la fecha estimada de retorno y cuánto esperas recuperar.</p>`;
  h += `<div class="btns" style="margin-bottom:10px"><button class="btn pri" data-a="nuevo" data-v="gasto_inversion">Registrar gasto</button><button class="btn" data-a="nuevo" data-v="ingreso_inversion">Registrar venta</button><button class="btn" data-a="editInv" data-v="${esc(inv.id)}">Editar</button></div>`;
  const cats = {};
  if (num(inv.invertidoAntes)) cats['Antes de usar la app'] = num(inv.invertidoAntes);
  for (const m of lista) if (m.tipo === 'gasto_inversion') cats[m.categoria || 'Otros'] = (cats[m.categoria || 'Otros'] || 0) + num(m.monto);
  const ent = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  if (ent.length) h += `<h2>En qué se gastó</h2><div class="card">${ent.map(([k, v]) => `<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${esc(k)}</span><span>${money(v)}</span></div><div class="bar"><i class="bad" style="width:${r.invertido > 0 ? v / r.invertido * 100 : 0}%"></i></div></div>`).join('')}</div><h2>Movimientos</h2>`;
  h += lista.length ? lista.map(m => rowMov(m, 'inversiones')).join('') : `<div class="empty">Sin movimientos todavía.</div>`;
  return h;
}
const vIMovs = () => vMovs();

// ===================== Vista: Ajustes =====================
// ===== Notificaciones de la app (push): este dispositivo se registra y el servidor le avisa de pagos por vencer. =====
const URL_FUNCION = 'https://mlyzgiqqfwpajsiuaija.supabase.co/functions/v1/telegram';
const pushDisponible = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushActivo = () => pushDisponible() && Notification.permission === 'granted' && localStorage.getItem('fin-push') === (Nube.usuario && Nube.usuario.id);
function htmlPush() {
  if (!Nube.usuario) return '<p class="d">Inicia sesión para activarlas.</p>';
  if (!pushDisponible()) return '<p class="d">En el iPhone, abre la app desde el <b>ícono de la pantalla de inicio</b> (no desde Safari) y vuelve aquí para activarlas.</p>';
  if (pushActivo()) return `<p class="d">✅ Activas en este dispositivo. Te avisan todos los días desde 5 días antes de cada pago hasta que venza, y si se te pasa la fecha.</p><div class="btns" style="margin-top:10px"><button class="btn pri" data-a="probarPush">Enviar una prueba</button><button class="btn" data-a="quitarPush">Desactivar aquí</button></div>`;
  if (Notification.permission === 'denied') return '<p class="d">Están bloqueadas. Actívalas en los Ajustes de tu teléfono → Notificaciones → Finanzas, y vuelve aquí.</p>';
  return '<p class="d">Te avisan todos los días desde 5 días antes de cada pago hasta que venza, y si se te pasa la fecha.</p><div style="margin-top:10px"><button class="btn pri" data-a="activarPush">Activar notificaciones</button></div>';
}
const b64aBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
// Registra este dispositivo. Con renovar = true crea el registro desde cero.
async function registrarPush(renovar) {
  await navigator.serviceWorker.register('sw.js');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (sub && renovar) { await sub.unsubscribe(); sub = null; }
  if (!sub) {
    const r = await fetch(URL_FUNCION + '?push=clave'); const clave = r.ok ? (await r.text()).trim() : '';
    if (clave.length < 80) throw new Error('Falta actualizar el servidor');
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aBytes(clave) });
  }
  const j = sub.toJSON();
  const { error } = await Nube.cliente.from('push_subs').upsert({ user_id: Nube.usuario.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
  if (error) { if (renovar) await sub.unsubscribe(); throw error; }
}
// Al abrir la app: si el teléfono perdió el registro de notificaciones, se vuelve a activar solo.
async function revisarPush() {
  if (!Nube.usuario || !pushActivo()) return;
  try { await registrarPush(false); }
  catch (e) { console.error(e); if (e && e.name === 'NotAllowedError') localStorage.removeItem('fin-push'); } // así Ajustes vuelve a mostrar el botón Activar
}
async function activarPush() {
  try {
    if (await Notification.requestPermission() !== 'granted') { render(); aviso('No se dio el permiso'); return; }
    aviso('Activando…');
    await registrarPush(true);
    localStorage.setItem('fin-push', Nube.usuario.id);
    render(); aviso('Notificaciones activadas');
  } catch (e) { console.error(e); aviso('No se pudo activar: ' + (e.message || e)); }
}
async function probarPush() {
  try {
    const { data } = await Nube.cliente.auth.getSession();
    const r = await fetch(URL_FUNCION, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + data.session.access_token }, body: JSON.stringify({ tarea: 'push-prueba' }) });
    const x = await r.json().catch(() => ({}));
    aviso(r.ok && x.enviadas > 0 ? 'Enviada: debe llegarte en unos segundos' : 'No se pudo enviar' + (x.error ? ': ' + x.error : ''));
  } catch (e) { aviso('No se pudo enviar: ' + (e.message || e)); }
}
async function quitarPush(callado) {
  try {
    const reg = pushDisponible() && await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription();
    if (sub) { await Nube.cliente.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
  } catch (e) { console.error(e); }
  localStorage.removeItem('fin-push');
  if (callado !== true) { render(); aviso('Notificaciones desactivadas en este dispositivo'); }
}

function vAjustes() {
  const a = D().ajustes;
  return `<h2 style="margin-top:4px">Ajustes</h2>
  <div class="card"><div class="t">Tu cuenta</div><div class="d">${Nube.usuario ? esc(Nube.usuario.email) : 'Sin sesión'}</div><p class="sub" id="estadoNube" style="margin-top:8px">${textoEstadoNube()}</p>
  ${Nube.usuario ? `<div class="btns" style="margin-top:10px"><button class="btn" data-a="subirNube">Guardar en la nube ahora</button><button class="btn danger" data-a="cerrarSesion">Cerrar sesión</button></div>` : ''}</div>
  <div class="card"><div class="t">Notificaciones de la app</div>${htmlPush()}</div>
  <div class="card click" data-a="editTelegram" style="cursor:pointer"><div class="t">Telegram</div><div class="d">${a.telegramChatId ? `✅ Conectado a tu bot de Telegram (número ${esc(a.telegramChatId)})` : 'Sin conectar. Toca para conectar tu bot de Telegram.'}</div></div>
  <div class="card click" data-a="editAjustes" style="cursor:pointer"><div class="t">Sueldo, repartos y ahorro</div><div class="d">Sueldo: ${money(num(a.sueldo ?? 100))} semanales · Mano de obra: ${num(a.pctEquiposServicio)}% al fondo de equipos · Productos: ${num(a.pctCrecerProductos)}% de la ganancia para crecer · Ahorro semanal: ${money(num(a.ahorroSemanal))}</div></div>
  <h2>Exportar</h2>
  <div class="btns" style="margin-bottom:8px"><button class="btn" data-a="excel">Exportar a Excel</button></div>
  <h2>Respaldo</h2>
  <div class="card"><p class="sub">Tus datos se guardan en la nube automáticamente. Igual puedes descargar una copia en archivo, por si acaso.</p>
  <div class="btns" style="margin-top:10px"><button class="btn" data-a="respaldo">Descargar copia</button><button class="btn" data-a="restaurar">Restaurar copia</button></div>
  <input type="file" id="archivo" accept="application/json,.json" hidden></div>
  <h2>Zona de cuidado</h2><button class="btn danger" data-a="borrarTodo">Borrar todos los datos</button>`;
}

const VISTAS = {
  personal: { inicio: vPInicio, movs: vMovs, tarjetas: vTarjetas, deudas: vDeudas },
  negocio: { resumen: vNResumen, productos: vNProductos, ventas: vNVentas, compras: vNCompras },
  inversiones: { lista: vILista, movs: vIMovs },
  comun: { ajustes: vAjustes }
};

// ===================== Formularios =====================
let modal = null;
function abrir(m) { modal = m; pintarModal(); }
function cerrar() { modal = null; const el = $('#modal'); el.hidden = true; el.innerHTML = ''; }
function pintarModal() {
  const el = $('#modal');
  el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><form id="frm" novalidate>${modal.html()}</form></div>`;
  el.hidden = false;
  if (modal.calc) { const c = $('#calc'); if (c) c.innerHTML = modal.calc(leerForm()); }
}
function leerForm() {
  const f = $('#frm'); if (!f) return {};
  const o = Object.fromEntries(new FormData(f));
  f.querySelectorAll('input[type=checkbox]').forEach(cb => { o[cb.name] = cb.checked; });
  return o;
}
const fNum = (k, l, v, ph = '') => `<label class="f">${l}<input name="${k}" type="text" inputmode="decimal" autocomplete="off" value="${esc(v ?? '')}" placeholder="${esc(ph)}"></label>`;
const fInt = (k, l, v, min = 0, max = '') => `<label class="f">${l}<input name="${k}" type="number" inputmode="numeric" step="1" min="${min}" ${max ? `max="${max}"` : ''} value="${esc(v ?? '')}"></label>`;
const fTxt = (k, l, v, ph = '') => `<label class="f">${l}<input name="${k}" value="${esc(v ?? '')}" placeholder="${esc(ph)}" autocomplete="off"></label>`;
const fFecha = (k, l, v) => `<label class="f">${l}<input name="${k}" type="date" value="${esc(v ?? '')}"></label>`;
const fSel = (k, l, opts, v, r = false) => `<label class="f">${l}<select name="${k}" ${r ? 'data-r' : ''}>${opts.map(([val, lab]) => `<option value="${esc(val)}" ${String(val) === String(v ?? '') ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select></label>`;
const fChk = (k, l, v) => `<label class="f" style="display:flex;gap:8px;align-items:center;color:var(--text)"><input type="checkbox" name="${k}" ${v ? 'checked' : ''} style="width:auto;margin:0">${l}</label>`;
const optsCuentas = (lista, conSaldo = true) => lista.map(c => [c.id, nombreCuenta(c) + (conSaldo ? (c.tipo === 'credito' ? ` (debe ${money(deudaTarjeta(c.id))})` : c.tipo === 'billetera' && !c.llevaSaldo ? '' : ` (${money(saldo(c.cuentaVinculadaId || c.id))})`) : '')]);
// Opciones de "qué pagaste" dentro de Gasto: tarjetas, préstamos y deudas sin fecha.
function opcionesPago() {
  return [
    ...tarjetasCredito().filter(c => c.espacio === 'personal').map(c => ['c:' + c.id, `Tarjeta ${nombreCuenta(c)} · a pagar ${money(pagoDelMes(c))}`]),
    ...D().prestamos.filter(p => prestamoInfo(p).rest > 0).map(p => ['p:' + p.id, `Cuota préstamo ${p.nombre} · ${money(prestamoInfo(p).cuotaActual)}`]),
    ...D().deudas.filter(d => deudaPendiente(d) > 0).map(d => ['d:' + d.id, `Deuda con ${d.nombre} · pendiente ${money(deudaPendiente(d))}`])
  ];
}
function montoSugeridoPago(dest) {
  const [t, id] = String(dest || '').split(':');
  if (t === 'c') { const c = cuenta(id); return c ? pagoDelMes(c) || '' : ''; }
  if (t === 'p') { const p = D().prestamos.find(x => x.id === id); return p ? prestamoInfo(p).cuotaActual || '' : ''; }
  return '';
}
const MESES_DIFERIDO = [[1, 'No, pago normal (corriente)'], [3, 'Diferido a 3 meses'], [6, 'Diferido a 6 meses'], [9, 'Diferido a 9 meses'], [12, 'Diferido a 12 meses'], [18, 'Diferido a 18 meses'], [24, 'Diferido a 24 meses'], [36, 'Diferido a 36 meses']];
const cabecera = t => `<h1>${t}<button type="button" class="x" data-a="cerrar" aria-label="Cerrar">×</button></h1>`;
const pie = (eliminar) => `<div class="err" id="err"></div><div class="btns">${eliminar ? '<button type="button" class="btn danger" data-a="eliminar">Eliminar</button>' : ''}<button class="btn pri" type="submit">Guardar</button></div>`;

const TIPOS_ESP = {
  // Las 3 primeras salen como botones; el resto va en "Otras opciones".
  personal: [['gasto', 'Gasto'], ['ingreso', 'Ingreso'], ['deuda', 'Pagar deuda']],
  negocio: [['venta', 'Venta'], ['compra', 'Compra']],
  inversiones: [['gasto_inversion', 'Gasto'], ['ingreso_inversion', 'Venta o ingreso']]
};

// Formularios que no salen en el botón +: se abren desde botones propios (Inicio, Cuentas, Resumen del negocio, fondos) o al editar.
const OCULTOS = { personal: ['ahorro', 'mover', 'retiro_ahorro'], negocio: ['retiro', 'aporte', 'ahorro', 'retiro_ahorro', 'servicio', 'gasto'] };
const TITULO_OCULTO = { ahorro: 'Guardar en mi ahorro', mover: 'Sacar del cajero o pasar entre cuentas', retiro_ahorro: 'Sacar del ahorro', retiro: 'Pasar dinero a personal', aporte: 'Poner dinero mío al negocio', servicio: 'Mano de obra', gasto: 'Gasto del negocio' };
function formMov(kind, pre = {}, editId = null) {
  const esp = ui.esp, kinds = TIPOS_ESP[esp];
  if (!kinds.some(k => k[0] === kind) && !(OCULTOS[esp] || []).includes(kind)) kind = kinds[0][0];
  const m = { vals: Object.assign({ kind, fecha: F.iso(F.hoy()), inversionId: ui.invSel || D().inversiones[0]?.id }, pre) };
  const a = D().ajustes;
  const persNoCred = cuentasConSaldo('personal'), negNoCred = cuentasConSaldo('negocio');
  const esCredito = id => cuenta(id)?.tipo === 'credito';
  const campoDiferido = v => {
    if (!esCredito(v.cuentaId)) return '';
    let h = fSel('meses', '¿Lo diferiste?', MESES_DIFERIDO, v.meses || 1, true);
    if (num(v.meses) > 1) {
      h += fSel('conIntereses', '¿Con intereses?', [['no', 'Sin intereses'], ['si', 'Con intereses']], v.conIntereses || 'no', true);
      if (v.conIntereses === 'si') h += fNum('cuotaReal', 'Cuota mensual que te cobra el banco', v.cuotaReal, '0.00') + `<p class="hint" style="margin:-4px 0 10px">La encuentras en tu estado de cuenta o te la dicen al diferir. Con eso la app calcula cuánto pagas de intereses.</p>`;
      else h += `<p class="hint" style="margin:-4px 0 10px">Cuota mensual: el monto dividido para ${num(v.meses)} meses.</p>`;
    }
    return h;
  };

  // Valores por defecto según el tipo
  m.defaults = () => {
    const v = m.vals;
    if (v.kind === 'ahorro' && !v.monto) v.monto = esp === 'negocio' ? (r2(resumenNegocio().fondoPendiente) || '') : (num(a.ahorroSemanal) || '');
    if (v.kind === 'retiro' && !v.monto) v.monto = r2(resumenNegocio().retirable) || '';
    if (esp === 'personal' && v.kind === 'deuda') {
      const ops = opcionesPago();
      if (!ops.some(o => o[0] === v.destino)) v.destino = ops[0]?.[0];
      if (v.monto === undefined || v.monto === '') v.monto = montoSugeridoPago(v.destino);
    }
    if (esp === 'personal' && (v.kind === 'deuda' || v.kind === 'mover' || v.kind === 'ingreso' || v.kind === 'ahorro') && !persNoCred.some(c => c.id === v.cuentaId)) v.cuentaId = persNoCred[0]?.id;
    if (esp === 'personal' && v.kind === 'gasto' && !cuentasDe('personal').some(c => c.id === v.cuentaId)) v.cuentaId = cuentasDe('personal')[0]?.id;
    if (v.kind === 'gasto' && esp === 'negocio') { const l = [...cuentasDe('negocio'), ...cuentasDe('personal').filter(c => c.tipo === 'credito')]; if (!l.some(c => c.id === v.cuentaId)) v.cuentaId = l[0]?.id; }
    if ((v.kind === 'venta' || v.kind === 'compra')) {
      const p = D().productos.find(x => x.id === v.productoId) || D().productos[0];
      if (p) { v.productoId = p.id; if (v.precio === undefined || v.precio === '') v.precio = num(p.precio); if (v.costoUnit === undefined || v.costoUnit === '') v.costoUnit = num(p.costo); }
      if (!v.cantidad) v.cantidad = 1;
    }
  };
  // Filas de productos (hasta 8): en Venta el precio es el de venta; en Compra es el costo.
  const esCompra = () => m.vals.kind === 'compra';
  const nUsados = v => Math.max(1, Math.min(8, num(v.nUsados) || 1));
  const leerUsados = f => {
    const out = [];
    for (let i = 0; i < 8; i++) {
      const p = D().productos.find(x => x.id === f['up_p_' + i]); if (!p) continue;
      const pr = f['up_pr_' + i];
      out.push({ p, q: Math.max(1, Math.round(num(f['up_q_' + i])) || 1), precio: pr === undefined || pr === '' ? num(esCompra() ? p.costo : p.precio) : num(pr) });
    }
    return out;
  };
  const filasUsados = (v, titulo) => {
    let h = `<div class="card" style="padding:10px 12px"><div class="t" style="margin-bottom:6px">${titulo}</div>`;
    for (let i = 0; i < nUsados(v); i++) h += `<div style="display:grid;grid-template-columns:2fr 1fr 1.2fr;gap:6px">${fSel('up_p_' + i, 'Producto', [['', '— Elegir —'], ...D().productos.map(p => [p.id, esCompra() ? p.nombre : `${p.nombre} (${stock(p)})`])], v['up_p_' + i], true)}${fInt('up_q_' + i, 'Cant.', v['up_q_' + i] || 1, 1)}${fNum('up_pr_' + i, esCompra() ? 'Costo c/u' : 'Precio c/u', v['up_pr_' + i])}</div>`;
    return h + (nUsados(v) < 8 ? `<button type="button" class="btn sm" data-a="masUsado">+ Otro producto</button>` : '') + `</div>`;
  };
  // Cuenta del negocio: si solo hay una (la caja), no se pregunta.
  const campoCaja = (v, etiqueta) => negNoCred.length === 1 ? `<input type="hidden" name="cuentaId" value="${esc(negNoCred[0].id)}">` : fSel('cuentaId', etiqueta, optsCuentas(negNoCred), v.cuentaId);
  m.cambio = name => {
    if (name.startsWith('up_p_')) { const i = name.slice(5), p = D().productos.find(x => x.id === m.vals[name]); m.vals['up_pr_' + i] = p ? num(esCompra() ? p.costo : p.precio) : ''; }
    if (name === 'productoId') { const p = D().productos.find(x => x.id === m.vals.productoId); if (p) { m.vals.precio = num(p.precio); m.vals.costoUnit = num(p.costo); } }
    if (name === 'destino') m.vals.monto = montoSugeridoPago(m.vals.destino);
    if (name === 'categoria' && String(m.vals.categoria).startsWith('__')) m.vals.monto = '';
  };
  m.calc = f => {
    if (m.vals.kind === 'venta' && !editId) {
      const us = leerUsados(f), prod = sum(us, u => u.q * u.precio), costo = sum(us, u => u.q * num(u.p.costo)), mano = num(f.manoObra), pf = num(a.pctEquiposServicio) / 100;
      if (!us.length && !mano) return 'Elige lo que vendiste y/o pon lo que cobraste de mano de obra.';
      return (us.length ? `Productos: ${money(prod)} → reponer ${money(costo)} · ganancia <b class="pos">${money(prod - costo)}</b><br>` : '') + (mano ? `Mano de obra: ${money(mano)} → fondo de equipos ${money(mano * pf)} · para ti ${money(mano * (1 - pf))}<br>` : '') + `<b>Total que entra a la caja: ${money(prod + mano)}</b>`;
    }
    if (m.vals.kind === 'compra' && !editId && (m.vals.tipoCompra || 'mercaderia') === 'mercaderia') { const us = leerUsados(f); return us.length ? `Total de la compra: <b>${money(sum(us, u => u.q * u.precio))}</b>` : 'Elige los productos que compraste.'; }
    if (m.vals.kind === 'venta') {
      const p = D().productos.find(x => x.id === f.productoId); if (!p) return '';
      const q = num(f.cantidad), total = q * num(f.precio), costo = q * num(p.costo);
      return `Total: <b>${money(total)}</b> · para reponer ${money(costo)} · ganancia <b class="pos">${money(total - costo)}</b><br>Quedarán ${stock(p) - q} en stock`;
    }
    if (m.vals.kind === 'compra') { const q = num(f.cantidad); return `Total de la compra: <b>${money(q * num(f.costoUnit))}</b>`; }
    if (m.vals.kind === 'servicio') {
      const us = editId ? [] : leerUsados(f), prod = sum(us, u => u.q * u.precio), costo = sum(us, u => u.q * num(u.p.costo));
      const mano = num(f.monto) - prod, g = mano - num(f.materiales), pf = num(a.pctEquiposServicio) / 100;
      return (us.length ? `Productos: ${money(prod)} → reponer ${money(costo)} · ganancia <b class="pos">${money(prod - costo)}</b> (${num(a.pctCrecerProductos)}% para crecer el inventario)<br>` : '') + `Mano de obra: ${money(mano)} → ganancia ${money(g)} · fondo de equipos ${money(g * pf)} · para ti ${money(g * (1 - pf))}`;
    }
    return '';
  };
  m.html = () => {
    m.defaults();
    const v = m.vals, k = v.kind;
    const prin = kinds.slice(0, 3), mas = kinds.slice(3), oculto = (OCULTOS[esp] || []).includes(k);
    const tituloEd = editId ? 'Editar movimiento' : null;
    let h = oculto ? cabecera(tituloEd || TITULO_OCULTO[k] || 'Registrar') : cabecera(tituloEd || 'Registrar') +`<div class="chips main">${prin.map(([id, l]) => `<button type="button" data-a="kind" data-v="${id}" class="${id === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    if (mas.length && !oculto) h +=`<label class="f">Otras opciones<select data-kind>${[['', 'Elegir…'], ...mas].map(([id, l]) => `<option value="${id}" ${id === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    const fecha = fFecha('fecha', 'Fecha', v.fecha), nota = fTxt('nota', 'Nota (opcional)', v.nota);
    const calc = '<div class="calc" id="calc"></div>';
    if (esp === 'personal') {
      if (k === 'gasto') {
        const cat = `<label class="f">¿En qué?<select name="categoria" data-r>${D().categorias.gastoPersonal.map(c => `<option value="${esc(c)}" ${c === v.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`;
        const dos = `<div class="two">${fecha}${nota}</div>`;
        h += fNum('monto', 'Monto', v.monto, '0.00') + cat + fSel('cuentaId', 'Pagado con', optsCuentas(cuentasDe('personal')), v.cuentaId, true) + campoDiferido(v) + dos;
      }
      if (k === 'deuda') {
        const ops = opcionesPago();
        h += ops.length ? fSel('destino', '¿Qué deuda pagaste?', ops, v.destino, true) + fNum('monto', 'Monto pagado', v.monto, '0.00') + fSel('cuentaId', '¿De dónde salió el dinero?', optsCuentas(persNoCred), v.cuentaId) + `<p class="hint" style="margin:-4px 0 10px">Baja lo que debes y sale de tu dinero disponible. No se suma a tus gastos, porque lo que compraste ya lo anotaste.</p><div class="two">${fecha}${nota}</div>` : `<div class="empty">Todavía no tienes deudas registradas. Agrega tus tarjetas en Cuentas, y tus préstamos o deudas personales en Deudas.</div>`;
      }
      if (k === 'mover') {
        const destinos = persNoCred.filter(c => c.id !== v.cuentaId);
        h += destinos.length ? fNum('monto', 'Monto', v.monto, '0.00') + fSel('cuentaId', 'Sale de', optsCuentas(persNoCred), v.cuentaId, true) + fSel('cuentaDestinoId', 'Va a', optsCuentas(destinos), v.cuentaDestinoId) + `<p class="hint" style="margin:-4px 0 10px">Por ejemplo, sacar del cajero: sale del débito y va al efectivo. No es un gasto, el dinero sigue siendo tuyo.</p><div class="two">${fecha}${nota}</div>` : `<div class="empty">Para esto necesitas al menos dos cuentas, por ejemplo Efectivo y un Débito.</div>`;
      }
      if (k === 'ingreso') h += fNum('monto', 'Monto', v.monto, '0.00') + fSel('categoria', 'Tipo de ingreso', D().categorias.ingresoPersonal.map(c => [c, c]), v.categoria) + fSel('cuentaId', 'Entra a', optsCuentas(persNoCred), v.cuentaId) + `<div class="two">${fecha}${nota}</div>`;
      if (k === 'pago_tarjeta') h += (tarjetasCredito().length ? fSel('cuentaDestinoId', 'Tarjeta', optsCuentas(tarjetasCredito()), v.cuentaDestinoId) + fSel('cuentaId', 'Pagado desde', optsCuentas(persNoCred), v.cuentaId) + fNum('monto', 'Monto pagado', v.monto, '0.00') + `<div class="two">${fecha}${nota}</div>` : `<div class="empty">Primero agrega tus tarjetas en Cuentas.</div>`);
      if (k === 'transferencia') h += fSel('cuentaId', 'Desde', optsCuentas(persNoCred), v.cuentaId) + fSel('cuentaDestinoId', 'Hacia', optsCuentas(persNoCred), v.cuentaDestinoId) + fNum('monto', 'Monto', v.monto, '0.00') + `<div class="two">${fecha}${nota}</div>`;
      if (k === 'ahorro') h += fSel('metaId', 'Meta', D().metas.filter(x => x.espacio === 'personal').map(x => [x.id, x.nombre]), v.metaId) + fSel('cuentaId', 'Sale de', optsCuentas(persNoCred), v.cuentaId) + fNum('monto', 'Monto', v.monto, '0.00') + fecha;
      if (k === 'pago_prestamo') h += (D().prestamos.length ? fSel('prestamoId', 'Préstamo', D().prestamos.map(x => [x.id, x.nombre]), v.prestamoId, true) + fSel('cuentaId', 'Pagado desde', optsCuentas(persNoCred), v.cuentaId) + fNum('monto', 'Monto', v.monto, '0.00') + fecha : `<div class="empty">Primero agrega tu préstamo en Deudas.</div>`);
      if (k === 'pago_deuda') h += (D().deudas.length ? fSel('deudaId', 'Deuda', D().deudas.map(x => [x.id, `${x.nombre} (${money(deudaPendiente(x))})`]), v.deudaId) + fSel('cuentaId', 'Pagado desde', optsCuentas(persNoCred), v.cuentaId) + fNum('monto', 'Monto', v.monto, '0.00') + `<div class="two">${fecha}${nota}</div>` : `<div class="empty">Primero agrega la deuda en Deudas.</div>`);
    }
    if (esp === 'negocio') {
      if (k === 'venta' && !editId) {
        h += fTxt('titulo', 'Título de la venta', v.titulo, 'Servicio, reparación, venta…');
        h += (D().productos.length ? filasUsados(v, '¿Qué usaste o vendiste de tu stock? (opcional)') : `<p class="hint" style="margin-bottom:10px">Aún no tienes productos. Agrégalos en la pestaña Productos para venderlos desde aquí.</p>`);
        h += `<label class="f">Mano de obra cobrada (opcional)<input name="manoObra" type="text" inputmode="decimal" autocomplete="off" value="${esc(v.manoObra ?? '')}" placeholder="0.00"></label>`;
        h += calc + campoCaja(v, 'Entra a') + fecha;
      }
      if (k === 'venta' && editId) h += (D().productos.length ? fSel('productoId', 'Producto', D().productos.map(p => [p.id, `${p.nombre} (${stock(p)} en stock)`]), v.productoId, true) + `<div class="two">${fInt('cantidad', 'Cantidad', v.cantidad, 1)}${fNum('precio', 'Precio unitario', v.precio)}</div>` + calc + fSel('cuentaId', 'Entra a', optsCuentas(negNoCred), v.cuentaId) + `<div class="two">${fecha}${nota}</div>` : `<div class="empty">Primero agrega tus productos en la pestaña Productos.</div>`);
      if (k === 'servicio') h += fNum('monto', 'Mano de obra cobrada', v.monto, '0.00') + (num(v.materiales) ? fNum('materiales', 'Materiales', v.materiales, '0.00') : '') + fTxt('nota', '¿Qué trabajo realizaste?', v.nota, 'Descripción del trabajo') + campoCaja(v, 'Entra a') + fecha;
      if (k === 'compra' && !editId) {
        const tc = v.tipoCompra || 'mercaderia';
        h += fSel('tipoCompra', '¿Qué compraste?', [['mercaderia', 'Mercadería para vender (stock)'], ['herramientas', 'Herramientas o equipos'], ['otro', 'Otro gasto del negocio']], tc, true);
        if (tc === 'mercaderia') h += (D().productos.length ? filasUsados(v, 'Productos que compraste') : '') + `<p class="hint" style="margin:-2px 0 10px">¿Un producto que aún no está en tu lista? <button type="button" class="btn sm" data-a="nuevoProducto">+ Producto nuevo</button></p>` + calc + campoCaja(v, 'Pagado con') + fecha;
        else h += fNum('monto', 'Monto', v.monto, '0.00') + fTxt('nota', '¿Qué compraste?', v.nota, tc === 'herramientas' ? 'Herramienta o equipo' : '') + fSel('cuentaId', 'Pagado con', optsCuentas([...cuentasDe('negocio'), ...cuentasDe('personal').filter(c => c.tipo === 'credito')]), v.cuentaId, true) + campoDiferido(v) + fecha;
      }
      if (k === 'compra' && editId) h +=`<p class="hint" style="margin:-4px 0 10px">Lo que compras para reponer sale del dinero del negocio y sube tu stock. ¿Es un producto que no tienes en la lista? <button type="button" class="btn sm" data-a="nuevoProducto">+ Producto nuevo</button></p>` + (D().productos.length ? fSel('productoId', 'Producto', D().productos.map(p => [p.id, p.nombre]), v.productoId, true) + `<div class="two">${fInt('cantidad', 'Cantidad', v.cantidad, 1)}${fNum('costoUnit', 'Costo unitario', v.costoUnit)}</div>` + calc + fSel('cuentaId', 'Pagado con', optsCuentas(negNoCred), v.cuentaId) + `<div class="two">${fecha}${nota}</div>` : `<div class="empty">Primero agrega tus productos en la pestaña Productos.</div>`);
      if (k === 'gasto') h += fNum('monto', 'Monto', v.monto, '0.00') + fSel('categoria', 'Categoría', D().categorias.gastoNegocio.map(c => [c, c]), v.categoria) + fSel('cuentaId', 'Pagado con', optsCuentas([...cuentasDe('negocio'), ...cuentasDe('personal').filter(c => c.tipo === 'credito')]), v.cuentaId, true) + campoDiferido(v) + `<div class="two">${fecha}${nota}</div>`;
      if (k === 'retiro') h += fSel('cuentaId', 'Sale de', optsCuentas(negNoCred), v.cuentaId) + fSel('cuentaDestinoId', 'Entra a (personal)', optsCuentas(persNoCred), v.cuentaDestinoId) + fNum('monto', 'Monto', v.monto, '0.00') + `<div class="two">${fecha}${nota}</div>`;
      if (k === 'aporte') h += fSel('cuentaId', 'Sale de (personal)', optsCuentas(persNoCred), v.cuentaId) + fSel('cuentaDestinoId', 'Entra a (negocio)', optsCuentas(negNoCred), v.cuentaDestinoId) + fNum('monto', 'Monto', v.monto, '0.00') + `<div class="two">${fecha}${nota}</div>`;
      if (k === 'ahorro') h += fSel('metaId', 'Fondo', D().metas.filter(x => x.espacio === 'negocio').map(x => [x.id, x.nombre]), v.metaId) + fSel('cuentaId', 'Sale de', optsCuentas(negNoCred), v.cuentaId) + fNum('monto', 'Monto', v.monto, '0.00') + fecha;
    }
    if (k === 'retiro_ahorro') {
      const metas = D().metas.filter(x => x.espacio === esp && ahorrado(x) > 0);
      h += metas.length ? fSel('metaId', 'De qué ahorro', metas.map(x => [x.id, `${x.nombre} (${money(ahorrado(x))})`]), v.metaId) + fNum('monto', 'Monto', v.monto, '0.00') + fSel('cuentaId', 'Vuelve a', optsCuentas(esp === 'negocio' ? negNoCred : persNoCred), v.cuentaId) + `<p class="hint" style="margin:-4px 0 10px">${esp === 'negocio' ? 'Por ejemplo, para comprar un equipo de diagnóstico. Después registra la compra como "Otro gasto".' : 'Úsalo para emergencias. El dinero vuelve a tu disponible.'}</p><div class="two">${fecha}${nota}</div>` : `<div class="empty">Todavía no tienes dinero ahorrado aquí.</div>`;
    }
    if (esp === 'inversiones') {
      const invs = D().inversiones.map(i => [i.id, i.nombre]);
      if (!invs.length) h += `<div class="empty">Primero crea una inversión.</div>`;
      else if (k === 'gasto_inversion') h += fSel('inversionId', 'Inversión', invs, v.inversionId) + fNum('monto', 'Monto', v.monto, '0.00') + fSel('categoria', 'En qué', D().categorias.inversion.map(c => [c, c]), v.categoria) + fSel('cuentaId', 'Pagado con (sale de tu dinero personal)', optsCuentas(cuentasDe('personal')), v.cuentaId) + `<div class="two">${fecha}${nota}</div>`;
      else h += fSel('inversionId', 'Inversión', invs, v.inversionId) + fNum('monto', 'Monto recibido', v.monto, '0.00') + fSel('cuentaId', 'Entra a', optsCuentas(persNoCred), v.cuentaId) + `<div class="two">${fecha}${fTxt('nota', 'Nota (opcional)', v.nota, 'Venta o ingreso')}</div>`;
    }
    return h + pie(false);
  };
  m.guardar = f => {
    let k = m.vals.kind;
    const mov = { id: Datos.id(), creado: Date.now(), fecha: f.fecha || F.iso(F.hoy()), espacio: esp, nota: (f.nota || '').trim() };
    if (!f.cuentaId) return 'Elige una cuenta.';
    mov.cuentaId = f.cuentaId;
    // Venta nueva: cada producto es una venta (baja stock, costo a reponer, ganancia 50-50)
    // y la mano de obra se guarda aparte (20% fondo de equipos, 80% para ti). Todo entra a la caja.
    if (k === 'venta' && !editId) {
      const us = leerUsados(f), mano = r2(num(f.manoObra)), titulo = (f.titulo || '').trim();
      if (!titulo) return 'Ponle un título a la venta, por ejemplo "Servicio de mantenimiento".';
      if (!us.length && mano <= 0) return 'Elige lo que vendiste o pon la mano de obra.';
      mov.nota = titulo; mov.titulo = titulo;
      const req = {}; us.forEach(u => { req[u.p.id] = (req[u.p.id] || 0) + u.q; });
      for (const [pid, q] of Object.entries(req)) { const p = D().productos.find(x => x.id === pid); if (q > stock(p)) return `Solo tienes ${stock(p)} de ${p.nombre}. Registra primero la compra.`; }
      if (us.some(u => u.precio <= 0)) return 'Pon el precio de cada producto.';
      const grupo = Datos.id();
      us.forEach(u => D().movimientos.push({ id: Datos.id(), creado: Date.now(), fecha: mov.fecha, espacio: 'negocio', tipo: 'venta', cuentaId: mov.cuentaId, productoId: u.p.id, cantidad: u.q, precio: u.precio, costoUnit: num(u.p.costo), monto: r2(u.q * u.precio), nota: titulo, titulo, grupo }));
      if (mano > 0) D().movimientos.push(Object.assign(mov, { tipo: 'servicio', monto: mano, materiales: 0, grupo }));
      return null;
    }
    // Compra nueva de mercadería: cada producto sube su stock y actualiza su costo.
    if (k === 'compra' && !editId) {
      const tc = f.tipoCompra || 'mercaderia';
      if (tc === 'mercaderia') {
        const us = leerUsados(f);
        if (!us.length) return 'Elige los productos que compraste.';
        if (us.some(u => u.precio <= 0)) return 'Pon el costo de cada producto.';
        const grupo = Datos.id();
        us.forEach(u => { D().movimientos.push({ id: Datos.id(), creado: Date.now(), fecha: mov.fecha, espacio: 'negocio', tipo: 'compra', cuentaId: mov.cuentaId, productoId: u.p.id, cantidad: u.q, costoUnit: u.precio, monto: r2(u.q * u.precio), nota: '', grupo }); u.p.costo = u.precio; });
        return null;
      }
      k = 'gasto'; f.categoria = tc === 'herramientas' ? 'Equipos y herramientas' : 'Otros';
      if (!mov.nota) return 'Escribe qué compraste.';
    }
    if (k === 'venta') {
      const p = D().productos.find(x => x.id === f.productoId); if (!p) return 'Elige un producto.';
      const q = Math.round(num(f.cantidad)); if (q <= 0) return 'Ingresa la cantidad.';
      if (q > stock(p)) return `Solo tienes ${stock(p)} en stock. Registra primero la compra.`;
      Object.assign(mov, { tipo: 'venta', productoId: p.id, cantidad: q, precio: num(f.precio), costoUnit: num(p.costo), monto: r2(q * num(f.precio)) });
    } else if (k === 'compra') {
      const p = D().productos.find(x => x.id === f.productoId); if (!p) return 'Elige un producto.';
      const q = Math.round(num(f.cantidad)); if (q <= 0) return 'Ingresa la cantidad.';
      Object.assign(mov, { tipo: 'compra', productoId: p.id, cantidad: q, costoUnit: num(f.costoUnit), monto: r2(q * num(f.costoUnit)) });
      p.costo = num(f.costoUnit);
    } else {
      mov.monto = r2(num(f.monto));
      if (mov.monto <= 0) return 'Ingresa un monto mayor a cero.';
      if (k === 'deuda') {
        const [t, id] = String(f.destino || '').split(':');
        if (t === 'c') { mov.tipo = 'transferencia'; mov.cuentaDestinoId = id; }
        else if (t === 'p') { mov.tipo = 'pago_prestamo'; mov.prestamoId = id; }
        else if (t === 'd') { mov.tipo = 'pago_deuda'; mov.deudaId = id; }
        else return 'Elige qué deuda pagaste.';
      }
      else if (k === 'mover') {
        if (!f.cuentaDestinoId) return 'Elige a dónde va el dinero.';
        if (f.cuentaDestinoId === f.cuentaId) return 'Origen y destino no pueden ser la misma cuenta.';
        mov.tipo = 'transferencia'; mov.cuentaDestinoId = f.cuentaDestinoId;
      }
      else if (k === 'gasto' || k === 'ingreso') {
        mov.tipo = k; mov.categoria = f.categoria;
        if (m.vals.subId) mov.subId = m.vals.subId;
        if (k === 'gasto' && esCredito(f.cuentaId) && num(f.meses) > 1) {
          mov.meses = Math.round(num(f.meses));
          if (f.conIntereses === 'si') {
            const cuota = num(f.cuotaReal);
            if (cuota <= 0) return 'Ingresa la cuota mensual que te cobra el banco.';
            const total = r2(cuota * mov.meses);
            if (total < mov.monto) return `Con esa cuota pagarías ${money(total)}, menos que la compra. Revisa la cuota.`;
            mov.intereses = r2(total - mov.monto);
          }
        }
      }
      else if (k === 'servicio') { mov.tipo = 'servicio'; mov.materiales = r2(num(f.materiales)); if (mov.materiales > mov.monto) return 'Los materiales no pueden ser más que lo cobrado.'; }
      else if (k === 'pago_tarjeta' || k === 'transferencia' || k === 'retiro' || k === 'aporte') {
        if (!f.cuentaDestinoId) return 'Elige la cuenta de destino.';
        if (f.cuentaDestinoId === f.cuentaId) return 'Origen y destino no pueden ser la misma cuenta.';
        mov.tipo = 'transferencia'; mov.cuentaDestinoId = f.cuentaDestinoId;
      }
      else if (k === 'ahorro') {
        if (!f.metaId) return 'Elige una meta.';
        if (mov.monto > saldo(f.cuentaId) + 0.004) return `En esa cuenta solo tienes ${money(saldo(f.cuentaId))}.`;
        mov.tipo = 'ahorro'; mov.metaId = f.metaId;
      }
      else if (k === 'retiro_ahorro') {
        const mt = D().metas.find(x => x.id === f.metaId); if (!mt) return 'Elige de qué ahorro sacas.';
        if (mov.monto > ahorrado(mt) + 0.004) return `En ${mt.nombre} solo tienes ${money(ahorrado(mt))}.`;
        mov.tipo = 'retiro_ahorro'; mov.metaId = mt.id;
      }
      else if (k === 'pago_prestamo') { if (!f.prestamoId) return 'Elige el préstamo.'; mov.tipo = 'pago_prestamo'; mov.prestamoId = f.prestamoId; }
      else if (k === 'pago_deuda') { if (!f.deudaId) return 'Elige la deuda.'; mov.tipo = 'pago_deuda'; mov.deudaId = f.deudaId; }
      else if (k === 'gasto_inversion' || k === 'ingreso_inversion') { if (!f.inversionId) return 'Elige la inversión.'; mov.tipo = k; mov.inversionId = f.inversionId; mov.categoria = f.categoria || ''; }
    }
    // Tarjeta de débito vinculada: el dinero sale de su cuenta; la tarjeta queda anotada como medio de pago.
    const vinc = id => { const x = cuenta(id); return x && x.tipo === 'debito' && x.cuentaVinculadaId ? x.cuentaVinculadaId : null; };
    const v1 = vinc(mov.cuentaId); if (v1) { mov.medioId = mov.cuentaId; mov.cuentaId = v1; }
    const v2 = mov.cuentaDestinoId && vinc(mov.cuentaDestinoId); if (v2) mov.cuentaDestinoId = v2;
    D().movimientos.push(mov);
    return null;
  };
  // Al editar: se quita el movimiento original, se valida y guarda el nuevo en su mismo lugar; si algo falla, se restaura.
  if (editId) {
    const guardarNuevo = m.guardar;
    m.guardar = f => {
      const lista = D().movimientos, idx = lista.findIndex(x => x.id === editId);
      if (idx < 0) return 'Ese movimiento ya no existe.';
      const viejo = lista.splice(idx, 1)[0];
      const err = guardarNuevo(f);
      if (err) { lista.splice(idx, 0, viejo); return err; }
      const nuevo = lista.pop(); nuevo.id = viejo.id; nuevo.creado = viejo.creado;
      if (viejo.grupo) nuevo.grupo = viejo.grupo; // sigue perteneciendo a la misma venta
      if (viejo.titulo) { nuevo.titulo = viejo.titulo; if (nuevo.tipo === 'venta') nuevo.nota = viejo.titulo; }
      lista.splice(idx, 0, nuevo);
      if (D().productos.some(p => stock(p) < 0)) { lista.splice(idx, 1, viejo); return 'Con ese cambio el stock quedaría negativo (ya vendiste parte de esa compra).'; }
      return null;
    };
  }
  m.ok = editId ? 'Cambios guardados' : 'Registrado';
  abrir(m);
}

function formEntidad({ titulo, campos, vals, guardar, eliminar, ok }) {
  const m = { vals: Object.assign({}, vals) };
  m.html = () => cabecera(titulo) + campos(m.vals) + pie(!!eliminar);
  m.guardar = guardar; m.eliminar = eliminar; m.ok = ok || 'Guardado';
  abrir(m);
}

// Bancos de la lista (se puede escribir otro). Cada uno con un color para reconocerlo en las listas.
const BANCOS_EC = ['Banco Pichincha', 'Banco Guayaquil', 'Banco del Pacífico', 'Produbanco', 'Banco Bolivariano', 'Diners Club', 'BanEcuador'];
const BANCO_COLOR = { 'Banco Pichincha': ['#FFD100', '#1d1d1d'], 'Banco Guayaquil': ['#D2006E', '#fff'], 'Banco del Pacífico': ['#0093D0', '#fff'], 'Produbanco': ['#2DB34A', '#fff'], 'Banco Bolivariano': ['#1ABFB0', '#fff'], 'Diners Club': ['#0B2E6B', '#fff'], 'BanEcuador': ['#E87722', '#fff'] };
const TIPO_COLOR = { efectivo: ['#1B5E20', '#fff'], billetera: ['#6a4cc2', '#fff'] };
function bancoBadge(c) {
  const inst = c.institucion || '';
  const [bg, fg] = BANCO_COLOR[inst] || TIPO_COLOR[c.tipo] || ['#8a909b', '#fff'];
  const letra = (inst ? inst.replace(/^(Banco|Cooperativa)\s+(del?\s+)?/i, '') : c.nombre || '?').trim().charAt(0).toUpperCase();
  return `<span class="banco" style="background:${bg};color:${fg}" aria-hidden="true">${esc(letra)}</span>`;
}
function campoBanco(v) {
  const enLista = BANCOS_EC.includes(v.institucion);
  const sel = v.bancoSel !== undefined ? v.bancoSel : (v.institucion ? (enLista ? v.institucion : '__otro') : '');
  return fSel('bancoSel', 'Banco o institución', [['', '— Elegir —'], ...BANCOS_EC.map(b => [b, b]), ['__otro', 'Otro (escribir el nombre)']], sel, true)
    + (sel === '__otro' ? fTxt('institucion', 'Nombre del banco o cooperativa', enLista ? '' : v.institucion, 'Cooperativa…') : '');
}
const bancoDe = f => f.bancoSel === '__otro' ? (f.institucion || '').trim() : (f.bancoSel || '');

function formCuenta(id, tipoInicial) {
  const c = id ? cuenta(id) : null;
  const vals = c ? Object.assign({}, c, { manualCorte: c.manual?.corte || '', manualPago: c.manual?.pago || '' }) : { tipo: tipoInicial || 'debito', espacio: 'personal', pagoTipo: 'fijo', saldoInicial: '' };
  formEntidad({
    titulo: (c ? 'Editar ' : 'Nueva ') + ((c ? c.tipo : tipoInicial) === 'credito' ? 'tarjeta' : (c ? c.tipo : tipoInicial) === 'billetera' ? (c ? 'medio de pago' : 'billetera virtual') : 'cuenta'), vals,
    campos: v => {
      // Los tipos dependen de la sección: Tarjetas (crédito/débito), Cuentas bancarias (ahorros/flexible/corriente/efectivo) u Otros medios (solo nombre).
      const base = c ? c.tipo : tipoInicial;
      const grupo = ['credito', 'debito'].includes(base) ? ['credito', 'debito'] : base === 'billetera' ? ['billetera'] : ['ahorros', 'flexible', 'corriente', 'efectivo'];
      if (!grupo.includes(v.tipo)) v.tipo = grupo[0];
      if (v.tipo === 'billetera') return `<input type="hidden" name="tipo" value="billetera"><input type="hidden" name="espacio" value="${esc(v.espacio || 'personal')}">` + fTxt('nombre', 'Nombre', v.nombre, 'Ugly Cash') + fNum('saldoHoy', 'Saldo que tienes hoy', v.saldoHoy ?? (c?.llevaSaldo ? saldo(c.id) : ''), '0.00') + `<p class="hint" style="margin:-4px 0 10px">Baja con cada gasto y sube con cada recarga. Si lo dejas vacío, se usa solo para anotar con qué pagaste.</p>`;
      let h = fSel('tipo', 'Tipo', grupo.map(t => [t, TIPO_CUENTA[t]]), v.tipo, true) + fTxt('nombre', 'Nombre', v.nombre, v.tipo === 'credito' ? 'Visa' : v.tipo === 'debito' ? 'Débito' : v.tipo === 'efectivo' ? 'Efectivo' : 'Ahorros') + (v.tipo === 'efectivo' ? '' : campoBanco(v));
      h += fSel('espacio', 'Pertenece a', [['personal', 'Personal'], ['negocio', 'Mi negocio']], v.espacio);
      if (v.tipo === 'debito') {
        const cuentasBanco = D().cuentas.filter(x => ['ahorros', 'flexible', 'corriente'].includes(x.tipo));
        h += fSel('cuentaVinculadaId', '¿De qué cuenta sale el dinero?', [['', 'Ninguna: la tarjeta lleva su propio saldo'], ...cuentasBanco.map(x => [x.id, nombreCuenta(x)])], v.cuentaVinculadaId || '', true);
        if (v.cuentaVinculadaId) h += `<p class="hint" style="margin:-4px 0 10px">Lo que pagues con esta tarjeta se descuenta de esa cuenta. Saldo de la cuenta: ${money(saldo(v.cuentaVinculadaId))}</p>`;
        else h += fNum('saldoInicial', c ? 'Saldo con el que empezaste' : 'Saldo actual', v.saldoInicial, '0.00');
        return h;
      }
      if (v.tipo === 'credito') {
        // Al editar, la deuda se cambia solo desde "Actualizar deuda" (así no se descuadra con los movimientos).
        if (c && c.tipo === 'credito') h += `<input type="hidden" name="saldoInicial" value="${esc(v.saldoInicial ?? 0)}"><div class="card" style="padding:10px 12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><div class="d">Deuda de hoy</div><b>${money(deudaTarjeta(c.id))}</b></div><button type="button" class="btn sm pri" data-a="actualizarDeuda" data-v="${esc(c.id)}">Actualizar deuda</button></div></div>` + fNum('cupo', 'Cupo total', v.cupo, '0.00');
        else h += `<div class="two">${fNum('saldoInicial', 'Deuda actual', v.saldoInicial, '0.00')}${fNum('cupo', 'Cupo total', v.cupo, '0.00')}</div>`;
        h += fInt('corteDia', 'Día de corte (1 a 31)', v.corteDia, 1, 31);
        h += fSel('pagoTipo', 'La fecha máxima de pago es…', [['fijo', 'Un día fijo del mes'], ['dias', 'Unos días después del corte']], v.pagoTipo, true);
        h += v.pagoTipo === 'dias' ? fInt('pagoDias', 'Días después del corte', v.pagoDias || 15, 1, 60) : fInt('pagoDia', 'Día de pago máximo (1 a 31)', v.pagoDia, 1, 31);
        h += fChk('consolidada', 'Esta tarjeta ya la pagué con un préstamo', v.consolidada);
        if (c) h += `<p class="hint" style="margin:6px 0 8px">¿La app calculó mal la fecha de este mes? Corrígela aquí (sirve también el último corte, aunque ya haya pasado). Solo aplica a este ciclo.</p><div class="two">${fFecha('manualCorte', 'Corte real', v.manualCorte)}${fFecha('manualPago', 'Pago máximo real', v.manualPago)}</div>`;
      } else if (v.tipo === 'billetera') {
        h += `<p class="hint" style="margin:0 0 10px">Se usa solo para anotar con qué pagaste (por ejemplo, streaming con Ugly Cash). No lleva saldo ni recargas.</p>`;
      } else {
        h += fNum('saldoInicial', c ? 'Saldo con el que empezaste' : 'Saldo actual', v.saldoInicial, '0.00');
        if (c) h += `<p class="hint" style="margin:-4px 0 10px">Saldo de hoy según tus movimientos: ${money(saldo(c.id))}</p>`;
      }
      return h;
    },
    guardar: f => {
      if (!f.nombre?.trim()) return 'Ponle un nombre.';
      const o = c || { id: Datos.id() };
      Object.assign(o, { tipo: f.tipo, nombre: f.nombre.trim(), institucion: f.tipo === 'billetera' || f.tipo === 'efectivo' ? '' : bancoDe(f), espacio: f.espacio || 'personal', saldoInicial: r2(num(f.saldoInicial)) });
      if (f.tipo === 'debito') { o.cuentaVinculadaId = f.cuentaVinculadaId || ''; if (o.cuentaVinculadaId) o.saldoInicial = 0; } else delete o.cuentaVinculadaId;
      if (f.tipo === 'credito') {
        const cd = Math.round(num(f.corteDia));
        if (cd < 1 || cd > 31) return 'Ingresa el día de corte (1 a 31).';
        o.corteDia = cd; o.cupo = r2(num(f.cupo)); o.pagoTipo = f.pagoTipo; o.consolidada = !!f.consolidada;
        if (f.pagoTipo === 'dias') { o.pagoDias = Math.round(num(f.pagoDias)) || 15; delete o.pagoDia; }
        else { const pd = Math.round(num(f.pagoDia)); if (pd < 1 || pd > 31) return 'Ingresa el día de pago (1 a 31).'; o.pagoDia = pd; delete o.pagoDias; }
        o.manual = { corte: f.manualCorte || '', pago: f.manualPago || '' };
      }
      if (!c) D().cuentas.push(o);
      // Billetera: el saldo que escribes es el de hoy, así que los gastos ya anotados no se descuentan otra vez.
      if (f.tipo === 'billetera') {
        o.llevaSaldo = String(f.saldoHoy ?? '').trim() !== '';
        o.saldoInicial = 0;
        if (o.llevaSaldo) o.saldoInicial = r2(num(f.saldoHoy) - saldo(o.id));
      }
      return null;
    },
    // Borrar cuenta o tarjeta. Si tiene movimientos, se avisa primero y, si confirmas, se borran con ella.
    eliminar: c && !['efectivo', 'caja-negocio'].includes(c.id) ? () => {
      const usa = m => m.cuentaId === c.id || m.cuentaDestinoId === c.id || m.medioId === c.id;
      const movs = D().movimientos.filter(usa).length;
      if (movs && !modal.confirmoTodo) {
        modal.pideConfirmarTodo = true;
        return `Esta ${c.tipo === 'credito' || c.tipo === 'debito' ? 'tarjeta' : 'cuenta'} tiene ${movs} movimiento${movs === 1 ? '' : 's'}. Si la eliminas, también se borrarán. Toca "Sí, eliminar todo" para confirmar.`;
      }
      D().movimientos = D().movimientos.filter(m => !usa(m));
      D().cuentas.forEach(x => { if (x.cuentaVinculadaId === c.id) x.cuentaVinculadaId = ''; }); // las tarjetas de débito conectadas quedan sin cuenta
      (D().suscripciones || []).forEach(s => { if (s.cuentaId === c.id) s.cuentaId = ''; });
      if (D().ajustes.sueldoCuentaId === c.id) D().ajustes.sueldoCuentaId = 'efectivo';
      D().cuentas = D().cuentas.filter(x => x.id !== c.id);
      return null;
    } : null
  });
}
function formSuscripcion(id) {
  const s = id ? D().suscripciones.find(x => x.id === id) : null;
  const medios = cuentasDe('personal');
  formEntidad({
    titulo: s ? 'Editar suscripción' : 'Nueva suscripción', vals: s || { cuentaId: medios.find(c => c.tipo === 'billetera')?.id },
    campos: v => fTxt('nombre', 'Nombre', v.nombre, 'Streaming, música…') + `<div class="two">${fNum('monto', 'Cuánto cuesta al mes', v.monto)}${fInt('dia', 'Día de cobro', v.dia, 1, 31)}</div>` + fSel('cuentaId', 'Se paga con', optsCuentas(medios, false), v.cuentaId),
    guardar: f => {
      if (!f.nombre?.trim()) return 'Ponle un nombre.';
      if (num(f.monto) <= 0) return 'Ingresa cuánto cuesta.';
      const d = Math.round(num(f.dia)); if (d < 1 || d > 31) return 'Ingresa el día de cobro (1 a 31).';
      const o = s || { id: Datos.id() };
      Object.assign(o, { nombre: f.nombre.trim(), monto: r2(num(f.monto)), dia: d, cuentaId: f.cuentaId });
      if (!s) D().suscripciones.push(o);
      return null;
    },
    eliminar: s ? () => { D().suscripciones = D().suscripciones.filter(x => x.id !== s.id); return null; } : null
  });
}
// ===== Actualizar deuda de una tarjeta: cuánto debes hoy y qué parte está diferida =====
// No toca movimientos: ajusta el punto de partida (saldoInicial) para que la deuda de hoy sea la del banco. Se guarda lo anterior para deshacer.
const MAX_DIFERIDOS = 12;
function guardarPrevio(c) {
  c.deudaPrev = { saldoInicial: num(c.saldoInicial), deudaBase: c.deudaBase || null, pagadoCiclo: c.pagadoCiclo || '' };
}
function calcDeuda(c, f) {
  if (String(f.total ?? '').trim() === '') return { err: 'Escribe cuánto debes hoy en total.' };
  const total = r2(num(f.total)), lista = [];
  if (total < 0) return { err: 'La deuda no puede ser negativa.' };
  for (let i = 0; i < MAX_DIFERIDOS; i++) {
    const nombre = String(f['d_n_' + i] || '').trim(), cuota = r2(num(f['d_c_' + i])), faltan = Math.round(num(f['d_f_' + i]));
    if (!nombre && !cuota && !faltan) continue;
    if (cuota <= 0 || faltan <= 0) return { err: `Completa la cuota y cuántas faltan${nombre ? ' en ' + nombre : ' del diferido ' + (i + 1)}, o deja todo vacío.` };
    lista.push({ nombre: nombre || 'Diferido', cuota, faltan });
  }
  const diferido = r2(sum(lista, d => d.cuota * d.faltan)), app = r2(sum(diferidosDe(c), x => x.i.pendiente));
  if (diferido + app > total + 1) return { err: `Los diferidos suman ${money(diferido + app)}, más que la deuda total. Revisa los valores. Si las cuotas tienen intereses, la deuda total también debe incluirlos.` };
  const tras = Math.min(comprasTrasCorte(c), Math.max(0, r2(total - diferido - app)));
  const corriente = Math.max(0, r2(total - diferido - app - tras));
  const cuotas = f.pagada ? 0 : r2(sum(lista, d => d.cuota));
  return { total, lista, diferido, app, tras, corriente, pagar: f.pagada ? 0 : r2(cuotas + corriente) };
}
function formDeudaTarjeta(id) {
  const c = cuenta(id); if (!c) return;
  if (!c.corteDia) { aviso('Primero pon el día de corte de la tarjeta'); return; }
  const corte = F.iso(F.corteHecho(c)), b = infoBase(c), pagada = c.pagadoCiclo === corte || (!!c.deudaBase && pagoDelMes(c) === 0);
  const vals = { total: deudaTarjeta(c.id).toFixed(2), pagada };
  const previos = b.lista.map(d => ({ ...d, quedan: pagada ? d.quedan - 1 : d.quedan })).filter(d => d.quedan > 0);
  previos.forEach((d, i) => Object.assign(vals, { ['d_n_' + i]: d.nombre, ['d_c_' + i]: d.cuota.toFixed(2), ['d_f_' + i]: d.quedan }));
  vals.nDif = Math.max(1, previos.length);
  formEntidad({
    titulo: 'Actualizar deuda', vals, ok: 'Deuda actualizada',
    campos: v => {
      let h = `<p class="sub" style="margin-bottom:10px">${esc(nombreCuenta(c))}. Usa los valores de hoy de tu banco. No se borra ningún movimiento.</p>` + fNum('total', '1. ¿Cuánto debes hoy en total?', v.total, '0.00') + `<p class="hint" style="margin:-4px 0 10px">Todo lo que debes, también lo diferido. Suele ser el cupo total menos el cupo disponible.</p>`;
      h += fChk('pagada', 'Ya pagué la cuenta de este mes', v.pagada);
      h += `<div class="card" style="padding:10px 12px"><div class="t" style="margin-bottom:6px">2. ¿Qué parte está diferida? (opcional)</div>`;
      for (let i = 0; i < num(v.nDif); i++) h += `<div style="display:grid;grid-template-columns:1.6fr 1.1fr 1fr;gap:6px">${fTxt('d_n_' + i, 'Compra', v['d_n_' + i], '')}${fNum('d_c_' + i, 'Cuota', v['d_c_' + i], '0.00')}${fInt('d_f_' + i, 'Faltan', v['d_f_' + i], 1, 60)}</div>`;
      h += `<p class="hint" style="margin:-2px 0 8px">En "Faltan" cuenta también la cuota de este mes, si aún no la pagas.</p>` + (num(v.nDif) < MAX_DIFERIDOS ? `<button type="button" class="btn sm" data-a="masDiferido">+ Otro diferido</button>` : '') + `</div>`;
      const ya = diferidosDe(c);
      if (ya.length) h += `<p class="hint" style="margin-bottom:10px">Estos ya los anotaste en la app, no los repitas: ${ya.map(x => `${esc(x.m.nota || x.m.categoria || 'Compra')} (${money(x.i.cuota)})`).join(', ')}.</p>`;
      h += '<div class="calc" id="calc"></div>';
      if (c.deudaPrev) h += `<button type="button" class="btn sm" style="margin-bottom:10px" data-a="deshacerDeuda" data-v="${esc(c.id)}">Deshacer el último cambio</button>`;
      return h + `<p class="hint" style="margin-bottom:10px">¿El banco te cobra otro valor este mes? <button type="button" class="btn sm" data-a="corregirMes" data-v="${esc(c.id)}">Corregir el valor del mes</button></p>`;
    },
    guardar: f => {
      const r = calcDeuda(c, f); if (r.err) return r.err;
      guardarPrevio(c);
      c.saldoInicial = r2(num(c.saldoInicial) + r.total + saldo(c.id));
      // Si este mes ya está pagado, las cuotas escritas empiezan en el próximo corte y lo corriente también.
      c.deudaBase = { corte, diferidos: r.lista.map(d => ({ ...d, faltan: d.faltan + (f.pagada ? 1 : 0) })), despues: f.pagada ? r.corriente : 0 };
      if (f.pagada) c.pagadoCiclo = corte; else if (c.pagadoCiclo === corte) delete c.pagadoCiclo;
      return null;
    }
  });
  modal.calc = f => {
    const r = calcDeuda(c, f); if (r.err) return esc(r.err);
    const fila = (l, n, fuerte) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:2px 0${fuerte ? ';font-weight:650' : ''}"><span>${l}</span><span>${money(n)}</span></div>`;
    return fila('Deuda total', r.total) + (r.diferido ? fila('Diferido', r.diferido) : '') + (r.app ? fila('Diferido anotado en la app', r.app) : '') + (r.tras ? fila('Comprado después del corte', r.tras) : '') + fila('Corriente', r.corriente) + `<div style="border-top:1px solid var(--line);margin:4px 0"></div>` + fila('A pagar este mes', r.pagar, true);
  };
  pintarModal();
}
function formCorregirMes(id) {
  const c = cuenta(id); if (!c) return;
  formEntidad({
    titulo: 'Corregir el valor del mes', vals: { valor: '' }, ok: 'Valor corregido',
    campos: v => `<p class="sub" style="margin-bottom:10px">${esc(nombreCuenta(c))}. Según la app, te falta pagar <b>${money(pagoDelMes(c))}</b> este mes.</p>` + fNum('valor', '¿Cuánto te falta pagar según el banco?', v.valor, '0.00') + `<p class="hint">La diferencia (por ejemplo intereses o seguros) se suma o se resta de tu deuda.</p>`,
    guardar: f => {
      if (String(f.valor ?? '').trim() === '' || num(f.valor) < 0) return 'Escribe el valor que te cobra el banco.';
      guardarPrevio(c);
      if (c.pagadoCiclo === F.iso(F.corteHecho(c))) delete c.pagadoCiclo;
      c.saldoInicial = r2(num(c.saldoInicial) + num(f.valor) - pagoExactoMes(c));
      return null;
    }
  });
}
function formPrestamo(id) {
  const p = id ? D().prestamos.find(x => x.id === id) : null;
  formEntidad({
    titulo: p ? 'Editar préstamo' : 'Nuevo préstamo', vals: p || {},
    campos: v => `${fTxt('nombre', 'Nombre', v.nombre, 'Préstamo')}${campoBanco(v)}${fNum('montoOriginal', 'Monto prestado', v.montoOriginal)}<div class="two">${fNum('cuota', 'Cuota mensual', v.cuota)}${fInt('diaPago', 'Día de pago', v.diaPago, 1, 31)}</div><div class="two">${fInt('totalCuotas', 'Total de cuotas', v.totalCuotas, 1)}${fInt('cuotasPagadasInicial', 'Cuotas ya pagadas', v.cuotasPagadasInicial || 0, 0)}</div><p class="hint">Las cuotas que pagues desde la app se suman solas.${p && p.tabla ? ` Este préstamo tiene su tabla de ${p.tabla.length} cuotas cargada: las fechas y montos de cada mes salen de ahí.` : ''}</p>`,
    guardar: f => {
      if (!f.nombre?.trim()) return 'Ponle un nombre.';
      if (num(f.cuota) <= 0 || num(f.totalCuotas) <= 0) return 'Ingresa la cuota y el total de cuotas.';
      const d = Math.round(num(f.diaPago)); if (d < 1 || d > 31) return 'Ingresa el día de pago (1 a 31).';
      const o = p || { id: Datos.id() };
      Object.assign(o, { nombre: f.nombre.trim(), institucion: bancoDe(f), montoOriginal: r2(num(f.montoOriginal)), cuota: r2(num(f.cuota)), diaPago: d, totalCuotas: Math.round(num(f.totalCuotas)), cuotasPagadasInicial: Math.round(num(f.cuotasPagadasInicial)) });
      if (!p) D().prestamos.push(o);
      return null;
    },
    eliminar: p ? () => { if (D().movimientos.some(m => m.prestamoId === p.id)) return 'Este préstamo tiene pagos registrados. Elimina primero esos movimientos.'; D().prestamos = D().prestamos.filter(x => x.id !== p.id); return null; } : null
  });
}
function formDeuda(id) {
  const d = id ? D().deudas.find(x => x.id === id) : null;
  formEntidad({
    titulo: d ? 'Editar deuda' : 'Nueva deuda sin fecha', vals: d || {},
    campos: v => fTxt('nombre', 'A quién le debes', v.nombre, 'Familiar, amigo…') + fNum('monto', 'Monto total que te prestaron', v.monto) + fTxt('nota', 'Nota (opcional)', v.nota, 'Para qué fue'),
    guardar: f => {
      if (!f.nombre?.trim()) return 'Escribe a quién le debes.';
      if (num(f.monto) <= 0) return 'Ingresa el monto.';
      const o = d || { id: Datos.id() };
      Object.assign(o, { nombre: f.nombre.trim(), monto: r2(num(f.monto)), nota: (f.nota || '').trim() });
      if (!d) D().deudas.push(o);
      return null;
    },
    eliminar: d ? () => { if (D().movimientos.some(m => m.deudaId === d.id)) return 'Esta deuda tiene pagos registrados. Elimina primero esos movimientos.'; D().deudas = D().deudas.filter(x => x.id !== d.id); return null; } : null
  });
}
function formProducto(id) {
  const p = id ? D().productos.find(x => x.id === id) : null;
  formEntidad({
    titulo: p ? 'Editar producto' : 'Nuevo producto', vals: p || { minimo: 2 },
    campos: v => fTxt('nombre', 'Nombre', v.nombre, 'Producto') + `<div class="two">${fNum('costo', 'Te cuesta', v.costo)}${fNum('precio', 'Lo vendes en', v.precio)}</div><div class="two">${fInt('stockInicial', p ? 'Stock inicial' : 'Cuántos tienes hoy', v.stockInicial || 0, 0)}${fInt('minimo', 'Avisar cuando queden', v.minimo, 0)}</div>${p ? `<p class="hint">Stock actual: ${stock(p)}. Las compras y ventas lo actualizan solas.</p><button type="button" class="btn sm" style="margin:8px 0 12px" data-a="ajustarStock" data-v="${esc(p.id)}">Ajustar stock (conteo, dañado, uso propio)</button>` : ''}`,
    guardar: f => {
      if (!f.nombre?.trim()) return 'Ponle un nombre.';
      if (num(f.precio) <= 0) return 'Ingresa el precio de venta.';
      const o = p || { id: Datos.id() };
      Object.assign(o, { nombre: f.nombre.trim(), costo: r2(num(f.costo)), precio: r2(num(f.precio)), stockInicial: Math.round(num(f.stockInicial)), minimo: Math.round(num(f.minimo)) });
      if (!p) D().productos.push(o);
      return null;
    },
    eliminar: p ? () => { if (D().movimientos.some(m => m.productoId === p.id)) return 'Este producto tiene ventas o compras. Elimina primero esos movimientos.'; D().productos = D().productos.filter(x => x.id !== p.id); return null; } : null
  });
}
function formAjuste(pid) {
  const p = D().productos.find(x => x.id === pid); if (!p) return;
  formEntidad({
    titulo: 'Ajustar stock', vals: { real: stock(p), motivo: 'Conteo', fecha: F.iso(F.hoy()) }, ok: 'Stock ajustado',
    campos: v => `<p class="sub" style="margin-bottom:10px">${esc(p.nombre)} · según la app tienes <b>${stock(p)}</b></p>` + fInt('real', '¿Cuántos tienes realmente?', v.real, 0)
      + fSel('motivo', 'Motivo', [['Conteo', 'Conté y no cuadraba'], ['Dañado o perdido', 'Se dañó o se perdió'], ['Uso personal', 'Lo usé para mí'], ['Uso en el trabajo', 'Lo usé en el trabajo sin cobrar'], ['Otro', 'Otro']], v.motivo)
      + fFecha('fecha', 'Fecha', v.fecha) + `<p class="hint">Solo corrige cuántos tienes; no mueve dinero de la caja.</p>`,
    guardar: f => {
      const real = Math.round(num(f.real)); if (real < 0) return 'No puede ser negativo.';
      const dif = real - stock(p); if (!dif) return 'Es la misma cantidad que ya tienes.';
      D().movimientos.push({ id: Datos.id(), creado: Date.now(), fecha: f.fecha || F.iso(F.hoy()), espacio: 'negocio', tipo: 'ajuste', productoId: p.id, cantidad: dif, costoUnit: num(p.costo), monto: 0, cuentaId: '', nota: f.motivo });
      return null;
    }
  });
}
function formInversion(id) {
  const i = id ? D().inversiones.find(x => x.id === id) : null;
  formEntidad({
    titulo: i ? 'Editar inversión' : 'Nueva inversión', vals: i || {},
    campos: v => fTxt('nombre', 'Nombre', v.nombre, 'Proyecto') + fTxt('descripcion', 'Descripción (opcional)', v.descripcion) + fNum('invertidoAntes', 'Ya invertido antes de usar la app (opcional)', v.invertidoAntes) + `<div class="two">${fFecha('fechaRetorno', 'Fecha estimada de retorno', v.fechaRetorno)}${fNum('esperado', 'Cuánto esperas recuperar', v.esperado)}</div>`,
    guardar: f => {
      if (!f.nombre?.trim()) return 'Ponle un nombre.';
      const o = i || { id: Datos.id() };
      Object.assign(o, { nombre: f.nombre.trim(), descripcion: (f.descripcion || '').trim(), invertidoAntes: r2(num(f.invertidoAntes)), fechaRetorno: f.fechaRetorno || '', esperado: r2(num(f.esperado)) });
      if (!i) D().inversiones.push(o);
      return null;
    },
    eliminar: i ? () => { if (D().movimientos.some(m => m.inversionId === i.id)) return 'Esta inversión tiene movimientos. Elimina primero esos movimientos.'; D().inversiones = D().inversiones.filter(x => x.id !== i.id); ui.invSel = null; return null; } : null
  });
}
function formMeta(id, espacio) {
  const mt = id ? D().metas.find(x => x.id === id) : null;
  formEntidad({
    titulo: mt ? 'Editar meta' : 'Nueva meta de ahorro', vals: mt || {},
    campos: v => fTxt('nombre', 'Nombre', v.nombre, 'Fondo de emergencia') + fNum('objetivo', 'Meta (monto a juntar)', v.objetivo) + fNum('inicial', 'Ya ahorrado antes de usar la app', v.inicial) + (mt ? `<p class="hint">Ahorrado hasta hoy: ${money(ahorrado(mt))}</p>` : ''),
    guardar: f => {
      if (!f.nombre?.trim()) return 'Ponle un nombre.';
      const o = mt || { id: Datos.id(), espacio: espacio || 'personal' };
      Object.assign(o, { nombre: f.nombre.trim(), objetivo: r2(num(f.objetivo)), inicial: r2(num(f.inicial)) });
      if (!mt) D().metas.push(o);
      return null;
    },
    eliminar: mt && !['fondo-emergencia', 'fondo-equipos'].includes(mt.id) ? () => { if (D().movimientos.some(m => m.metaId === mt.id)) return 'Esta meta tiene ahorros registrados. Elimina primero esos movimientos.'; D().metas = D().metas.filter(x => x.id !== mt.id); return null; } : null
  });
}
function formTelegram() {
  formEntidad({
    titulo: 'Conectar Telegram', vals: { chat: D().ajustes.telegramChatId || '' }, ok: 'Telegram guardado',
    campos: v => `<p class="sub" style="margin-bottom:10px">1. En Telegram abre <b>tu bot</b> y escríbele <b>/start</b>.<br>2. Te responderá con un número. Cópialo y pégalo aquí.</p>` + fTxt('chat', 'Número que te dio el bot', v.chat, '123456789') + `<p class="hint">Para desconectar, borra el número y guarda.</p>`,
    guardar: f => {
      const chat = String(f.chat || '').trim();
      if (chat && !/^-?\d{5,15}$/.test(chat)) return 'Ese no parece el número del bot. Copia solo los dígitos.';
      D().ajustes.telegramChatId = chat;
      return null;
    }
  });
}
function formAjustes() {
  formEntidad({
    titulo: 'Sueldo, repartos y ahorro', vals: Object.assign({ sueldo: 100, sueldoCuentaId: 'efectivo' }, D().ajustes),
    campos: v => `<div class="two">${fNum('sueldo', 'Sueldo semanal', v.sueldo)}${fSel('sueldoCuentaId', 'Llega a', optsCuentas(cuentasConSaldo('personal'), false), v.sueldoCuentaId)}</div>` + fInt('pctEquiposServicio', 'Mano de obra: % para el fondo de equipos', v.pctEquiposServicio, 0, 100) + fInt('pctCrecerProductos', 'Productos: % de la ganancia para crecer el inventario', v.pctCrecerProductos, 0, 100) + fNum('ahorroSemanal', 'Ahorro semanal sugerido', v.ahorroSemanal),
    guardar: f => {
      const p1 = num(f.pctEquiposServicio), p2 = num(f.pctCrecerProductos);
      if (p1 < 0 || p1 > 100 || p2 < 0 || p2 > 100) return 'Los porcentajes deben estar entre 0 y 100.';
      Object.assign(D().ajustes, { pctEquiposServicio: p1, pctCrecerProductos: p2, ahorroSemanal: r2(num(f.ahorroSemanal)), sueldo: r2(num(f.sueldo)), sueldoCuentaId: f.sueldoCuentaId });
      return null;
    }
  });
}
// Convierte un movimiento guardado en [espacio, tipo de formulario, valores] para poder editarlo.
function movAForm(m) {
  const b = { fecha: m.fecha, nota: m.nota || '', monto: num(m.monto) };
  const dif = { meses: m.meses || 1, conIntereses: num(m.intereses) ? 'si' : 'no', cuotaReal: num(m.meses) > 1 && num(m.intereses) ? r2((num(m.monto) + num(m.intereses)) / num(m.meses)) : '' };
  switch (m.tipo) {
    case 'gasto': return [m.espacio === 'negocio' ? 'negocio' : 'personal', 'gasto', { ...b, ...dif, categoria: m.categoria, cuentaId: m.medioId || m.cuentaId, subId: m.subId }];
    case 'ingreso': return ['personal', 'ingreso', { ...b, categoria: m.categoria, cuentaId: m.cuentaId }];
    case 'transferencia':
      if (esRetiro(m)) return ['negocio', 'retiro', { ...b, cuentaId: m.cuentaId, cuentaDestinoId: m.cuentaDestinoId }];
      if (esAporte(m)) return ['negocio', 'aporte', { ...b, cuentaId: m.cuentaId, cuentaDestinoId: m.cuentaDestinoId }];
      if (cuenta(m.cuentaDestinoId)?.tipo === 'credito') return ['personal', 'deuda', { ...b, destino: 'c:' + m.cuentaDestinoId, cuentaId: m.cuentaId }];
      return ['personal', 'mover', { ...b, cuentaId: m.cuentaId, cuentaDestinoId: m.cuentaDestinoId }];
    case 'pago_prestamo': return ['personal', 'deuda', { ...b, destino: 'p:' + m.prestamoId, cuentaId: m.cuentaId }];
    case 'pago_deuda': return ['personal', 'deuda', { ...b, destino: 'd:' + m.deudaId, cuentaId: m.cuentaId }];
    case 'ahorro': case 'retiro_ahorro': return [m.espacio, m.tipo, { ...b, metaId: m.metaId, cuentaId: m.cuentaId }];
    case 'venta': return ['negocio', 'venta', { ...b, productoId: m.productoId, cantidad: m.cantidad, precio: m.precio ?? r2(num(m.monto) / num(m.cantidad)), cuentaId: m.cuentaId }];
    case 'servicio': return ['negocio', 'servicio', { ...b, materiales: num(m.materiales) || '', cuentaId: m.cuentaId }];
    case 'compra': return ['negocio', 'compra', { ...b, productoId: m.productoId, cantidad: m.cantidad, costoUnit: m.costoUnit, cuentaId: m.cuentaId }];
    default: return ['inversiones', m.tipo, { ...b, inversionId: m.inversionId, categoria: m.categoria, cuentaId: m.cuentaId }];
  }
}
function verMov(id) {
  const m = D().movimientos.find(x => x.id === id); if (!m) return;
  const filas = [['Tipo', etiquetaMov(m)], ['Fecha', F.corta(F.parse(m.fecha))], ['Monto', money(num(m.monto))], ['Cuenta', nombreCuenta(cuenta(m.cuentaId))]];
  if (m.medioId) filas.splice(3, 0, ['Pagado con', nombreCuenta(cuenta(m.medioId))]);
  if (m.cuentaDestinoId) filas.push(['Hacia', nombreCuenta(cuenta(m.cuentaDestinoId))]);
  if (m.categoria) filas.push(['Categoría', m.categoria]);
  if (num(m.meses) > 1) filas.push(['Diferido', `${num(m.meses)} meses ${num(m.intereses) ? 'con' : 'sin'} intereses`]);
  if (num(m.intereses)) filas.push(['Intereses', money(num(m.intereses))], ['Total a pagar', money(num(m.monto) + num(m.intereses))]);
  if (m.tipo === 'venta') filas.push(['Ganancia', money(num(m.monto) - num(m.cantidad) * num(m.costoUnit))]);
  if (m.tipo === 'servicio' && num(m.materiales)) filas.push(['Materiales', money(num(m.materiales))]);
  if (m.nota) filas.push(['Nota', m.nota]);
  const md = {
    html: () => cabecera(esc(tituloMov(m))) + `<div class="card">${filas.map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0"><span class="sub">${k}</span><span style="text-align:right">${esc(v)}</span></div>`).join('')}</div><div class="err" id="err"></div><div class="btns">${m.tipo === 'ajuste' ? '' : `<button type="button" class="btn pri" data-a="editMov" data-v="${esc(m.id)}">Editar</button>`}<button type="button" class="btn danger" data-a="eliminar">Eliminar</button><button type="button" class="btn" data-a="cerrar">Cerrar</button></div>`,
    eliminar: () => {
      if (m.tipo === 'compra') { const p = D().productos.find(x => x.id === m.productoId); if (p && stock(p) - num(m.cantidad) < 0) return 'No se puede: ya vendiste parte de esta compra. Elimina primero esas ventas.'; }
      const antes = D().movimientos;
      D().movimientos = antes.filter(x => x.id !== id);
      if (D().productos.some(p => stock(p) < 0)) { D().movimientos = antes; return 'No se puede: el stock quedaría negativo.'; }
      return null;
    },
    ok: 'Movimiento eliminado'
  };
  abrir(md);
}

// ===================== Exportar y respaldo =====================
function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function cargarScript(src) { return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
async function exportarExcel() {
  const espNom = { personal: 'Personal', negocio: 'Mi negocio', inversiones: 'Inversiones' };
  const movs = ordenarMovs(D().movimientos).reverse().map(m => ({
    Fecha: m.fecha, Espacio: espNom[m.espacio] || m.espacio, Tipo: etiquetaMov(m), Detalle: tituloMov(m), Categoría: m.categoria || '',
    Monto: num(m.monto), Intereses: num(m.intereses) || '', 'Pagado con': nombreCuenta(cuenta(m.medioId || m.cuentaId)), Cuenta: nombreCuenta(cuenta(m.cuentaId)), 'Cuenta destino': m.cuentaDestinoId ? nombreCuenta(cuenta(m.cuentaDestinoId)) : '',
    Cantidad: m.cantidad || '', Ganancia: m.tipo === 'venta' ? r2(num(m.monto) - num(m.cantidad) * num(m.costoUnit)) : m.tipo === 'servicio' ? r2(num(m.monto) - num(m.materiales)) : '', Nota: m.nota || ''
  }));
  const cuentas = D().cuentas.map(c => ({ Cuenta: c.nombre, Institución: c.institucion || '', Tipo: TIPO_CUENTA[c.tipo], Espacio: espNom[c.espacio], 'Saldo o deuda': c.tipo === 'credito' ? -deudaTarjeta(c.id) : c.tipo === 'billetera' && !c.llevaSaldo ? '' : saldo(c.id), Cupo: c.cupo || '', 'Día de corte': c.corteDia || '', 'Día de pago': c.pagoDia || (c.pagoDias ? c.pagoDias + ' días después del corte' : '') }));
  const productos = D().productos.map(p => ({ Producto: p.nombre, Costo: num(p.costo), Precio: num(p.precio), Ganancia: r2(num(p.precio) - num(p.costo)), Stock: stock(p) }));
  try {
    if (!window.XLSX) await cargarScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(movs.length ? movs : [{ Fecha: '' }]), 'Movimientos');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(cuentas), 'Cuentas');
    if (productos.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(productos), 'Productos');
    XLSX.writeFile(wb, `mis-finanzas-${F.iso(F.hoy())}.xlsx`);
    aviso('Excel descargado');
  } catch (e) {
    const cols = Object.keys(movs[0] || { Fecha: '' });
    const csv = [cols.join(';'), ...movs.map(r => cols.map(c => `"${String(r[c]).replace(/"/g, '""')}"`).join(';'))].join('\r\n');
    descargar(`mis-finanzas-${F.iso(F.hoy())}.csv`, '﻿' + csv, 'text/csv;charset=utf-8');
    aviso('Sin internet: se descargó en formato CSV');
  }
}
// ===================== Acciones =====================
// Confirmación dentro de la app (algunos navegadores bloquean las ventanas de confirmación):
// el primer toque cambia el botón a "¿Seguro?…"; el segundo, dentro de 4 segundos, confirma.
function pedirSegundoToque(b, texto) {
  if (!b) return true;
  if (b.dataset.armado === '1') return true;
  b.dataset.armado = '1'; b.dataset.textoOriginal = b.textContent;
  b.textContent = texto; b.style.background = 'var(--bad)'; b.style.color = '#fff';
  setTimeout(() => { if (b.isConnected && b.dataset.armado === '1') { b.dataset.armado = ''; b.textContent = b.dataset.textoOriginal; b.style.background = ''; b.style.color = ''; } }, 4000);
  return false;
}
let pendienteRestaurar = null;
const ACC = {
  esp: v => { ui.esp = v; ui.invSel = null; if (ui.vista[v] === 'ajustes') ui.vista[v] = NAV[v][0][0]; localStorage.setItem('fin-esp', v); render(); scrollTo(0, 0); },
  vista: v => { ui.vista[ui.esp] = v; ui.invSel = null; render(); scrollTo(0, 0); },
  nuevo: v => formMov(v),
  guardarMeta: v => formMov('ahorro', { metaId: v }),
  nuevaSub: () => formSuscripcion(null), editSub: v => formSuscripcion(v),
  cobrarSub: v => { const s = D().suscripciones.find(x => x.id === v); if (!s) return; ui.esp = 'personal'; formMov('gasto', { monto: num(s.monto), categoria: 'Suscripciones', cuentaId: s.cuentaId, nota: s.nombre, subId: s.id }); },
  sacarMeta: v => formMov('retiro_ahorro', { metaId: v }),
  periodo: v => { ui.periodo = v; localStorage.setItem('fin-periodo', v); render(); },
  pagar: v => { if (ui.esp !== 'personal') { ui.esp = 'personal'; render(); } formMov('deuda', { destino: v }); },
  kind: v => { Object.assign(modal.vals, leerForm(), { kind: v, monto: '' }); pintarModal(); },
  cerrar: () => cerrar(),
  eliminar: (v, b) => {
    if (modal.pideConfirmarTodo && b && b.dataset.todo === '1') modal.confirmoTodo = true; // tercer toque: "Sí, eliminar todo"
    else if (!pedirSegundoToque(b, '¿Seguro? Toca otra vez para eliminar')) return;
    const err = modal.eliminar();
    if (err) {
      $('#err').textContent = err;
      if (modal.pideConfirmarTodo && b) { b.dataset.todo = '1'; b.dataset.armado = ''; b.textContent = 'Sí, eliminar todo'; b.style.background = 'var(--bad)'; b.style.color = '#fff'; }
      return;
    }
    const ok = modal.ok === 'Registrado' || modal.ok === 'Guardado' ? 'Eliminado' : modal.ok;
    Datos.guardar(); cerrar(); render(); aviso(ok);
  },
  verMov: v => verMov(v),
  verVenta: v => verVenta(v),
  importarPrestamo: () => $('#archivoPrestamo').click(),
  recargar: v => { if (ui.esp !== 'personal') ui.esp = 'personal'; const desde = cuentasConSaldo('personal').find(c => c.id !== v && c.tipo !== 'billetera'); formMov('mover', { cuentaId: desde?.id, cuentaDestinoId: v, nota: 'Recarga' }); },
  yaPague: (v, b) => {
    if (!pedirSegundoToque(b, 'Toca otra vez: ya está pagada')) return;
    const [id, corte] = v.split('|'), c = cuenta(id); if (!c) return;
    c.pagadoCiclo = corte; Datos.guardar(); render(); aviso('Listo, marcada como pagada');
  },
  ojo: () => { ui.ojoCerrado = !ui.ojoCerrado; localStorage.setItem('fin-ojo', ui.ojoCerrado ? '1' : ''); render(); },
  actualizarDeuda: v => formDeudaTarjeta(v), corregirMes: v => formCorregirMes(v),
  masDiferido: () => { Object.assign(modal.vals, leerForm()); modal.vals.nDif = Math.min(MAX_DIFERIDOS, num(modal.vals.nDif) + 1); pintarModal(); },
  deshacerDeuda: (v, b) => {
    const c = cuenta(v), p = c && c.deudaPrev; if (!p) return;
    if (!pedirSegundoToque(b, 'Toca otra vez para deshacer')) return;
    c.saldoInicial = p.saldoInicial;
    if (p.deudaBase) c.deudaBase = p.deudaBase; else delete c.deudaBase;
    if (p.pagadoCiclo) c.pagadoCiclo = p.pagadoCiclo; else delete c.pagadoCiclo;
    delete c.deudaPrev;
    Datos.guardar(); cerrar(); render(); aviso('Volvió a como estaba');
  },
  activarPush: () => activarPush(), probarPush: () => probarPush(), quitarPush: () => quitarPush(),
  ordenar: v => { ui.ordenar = ui.ordenar === v ? null : v; render(); },
  moverCuenta: v => {
    const [id, d] = v.split('|'), arr = D().cuentas, c = arr.find(x => x.id === id); if (!c) return;
    const g = Object.keys(GRUPOS_ORDEN).find(k => GRUPOS_ORDEN[k](c)), l = arr.filter(GRUPOS_ORDEN[g]);
    const otro = l[l.indexOf(c) + Number(d)]; if (!otro) return;
    const i = arr.indexOf(c), j = arr.indexOf(otro); arr[i] = otro; arr[j] = c;
    Datos.guardar(); render();
  },
  colPrestamo: v => {
    const [pid, col] = v.split('|'), p = D().prestamos.find(x => x.id === pid); if (!p) return;
    let cols = (Array.isArray(p.columnas) && p.columnas.length ? p.columnas : COLS_DEFECTO).slice();
    cols = cols.includes(col) ? cols.filter(x => x !== col) : Object.keys(COLS_PRESTAMO).filter(k => cols.includes(k) || k === col);
    if (!cols.length) { aviso('Deja al menos una columna'); return; }
    p.columnas = cols; ui.tablaAbierta = pid; Datos.guardar(); render();
  },
  guardarTablaPrestamo: () => {
    if (!tablaPendiente) return;
    try { const p = importarTablaPrestamo(tablaPendiente); tablaPendiente = null; cerrar(); render(); aviso(`Préstamo guardado: ${p.tabla.length} cuotas`); }
    catch (e) { $('#err') ? $('#err').textContent = 'No se pudo guardar.' : aviso('No se pudo guardar.'); }
  },
  cambiarLogin: () => { modoLogin = modoLogin === 'crear' ? 'entrar' : 'crear'; vistaLogin(); },
  subirNube: () => Nube.subirAhora(),
  cerrarSesion: async (v, b) => {
    if (!pedirSegundoToque(b, 'Toca otra vez para cerrar sesión')) return;
    await Nube.subirAhora();
    await quitarPush(true);
    await Nube.salir();
    Datos.reemplazar(Datos.base(), true); // por privacidad, se borra la copia de este dispositivo; tus datos quedan en la nube
    modoLogin = 'entrar'; vistaLogin('Sesión cerrada. Tus datos siguen guardados en la nube.', true);
  },
  limpiarFiltros: () => { ui.filtros[ui.esp] = { q: '', tipo: '', fecha: '', desde: '', hasta: '' }; render(); },
  ajustarStock: v => formAjuste(v),
  llegoSueldo: () => {
    const a = D().ajustes, monto = num(a.sueldo ?? 100);
    const destino = cuentasConSaldo('personal').find(c => c.id === a.sueldoCuentaId) || cuentasConSaldo('personal')[0];
    if (!destino || monto <= 0) { formMov('ingreso', { categoria: 'Sueldo' }); return; }
    D().movimientos.push({ id: Datos.id(), creado: Date.now(), fecha: F.iso(F.hoy()), espacio: 'personal', tipo: 'ingreso', categoria: 'Sueldo', cuentaId: destino.id, monto, nota: '' });
    Datos.guardar(); render(); aviso(`Sueldo de ${money(monto)} registrado en ${destino.nombre}`);
    if (num(a.ahorroSemanal) > 0) setTimeout(() => formMov('ahorro'), 600);
  },
  masUsado: () => { Object.assign(modal.vals, leerForm()); modal.vals.nUsados = Math.min(5, (num(modal.vals.nUsados) || 1) + 1); pintarModal(); },
  editMov: v => {
    const m = D().movimientos.find(x => x.id === v); if (!m) return;
    const [esp, kind, vals] = movAForm(m);
    cerrar();
    if (ui.esp !== esp) { ui.esp = esp; render(); }
    formMov(kind, vals, m.id);
  },
  editCuenta: v => formCuenta(v), nuevaCuenta: v => formCuenta(null, v),
  editPrestamo: v => formPrestamo(v), nuevoPrestamo: () => formPrestamo(null),
  editDeuda: v => formDeuda(v), nuevaDeuda: () => formDeuda(null),
  editProducto: v => formProducto(v), nuevoProducto: () => formProducto(null),
  editMeta: v => formMeta(v), nuevaMeta: v => formMeta(null, v),
  verInv: v => { ui.invSel = v; render(); scrollTo(0, 0); }, volverInv: () => { ui.invSel = null; render(); },
  editInv: v => formInversion(v), nuevaInv: () => formInversion(null),
  editAjustes: () => formAjustes(),
  editTelegram: () => formTelegram(),
  excel: () => exportarExcel(),
  respaldo: () => { descargar(`respaldo-finanzas-${F.iso(F.hoy())}.json`, JSON.stringify(D(), null, 1), 'application/json'); aviso('Copia descargada'); },
  restaurar: () => $('#archivo').click(),
  borrarTodo: (v, b) => {
    if (!pedirSegundoToque(b, 'Se borrará TODO, también en la nube. Toca otra vez')) return;
    Datos.reemplazar(Datos.base()); render(); aviso('Datos borrados');
  },
  confirmarRestaurar: () => { if (!pendienteRestaurar) return; Datos.reemplazar(pendienteRestaurar); pendienteRestaurar = null; cerrar(); render(); aviso('Copia restaurada'); }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) { if (e.target.id === 'modal') cerrar(); return; }
  const det = e.target.closest("details"); if (det && b !== det && b.contains(det)) return; // lista desplegable dentro de una tarjeta: solo se abre o se cierra
  const fn = ACC[b.dataset.a];
  if (fn) { e.preventDefault(); fn(b.dataset.v, b); }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'frmLogin') { e.preventDefault(); enviarLogin(e.target); return; }
  if (e.target.id !== 'frm' || !modal?.guardar) return;
  e.preventDefault();
  const err = modal.guardar(leerForm());
  if (err) { $('#err').textContent = err; return; }
  Datos.guardar(); const ok = modal.ok; cerrar(); render(); aviso(ok);
});
document.addEventListener('change', e => {
  if (e.target.id === 'archivoPrestamo') {
    const file = e.target.files[0]; if (!file) return;
    e.target.value = '';
    aviso('Leyendo el archivo…');
    const leer = /\.pdf$/i.test(file.name) || file.type === 'application/pdf' ? leerPdfPrestamo(file) : file.text().then(t => JSON.parse(t));
    leer.then(d => { if (!d || !Array.isArray(d.cuotas)) throw new Error('formato'); confirmarTablaPrestamo(d); })
      .catch(err => aviso(err && err.message && err.message.startsWith('No encontré') ? err.message : 'No pude leer ese archivo. Usa el PDF original de la tabla de amortización.'));
    return;
  }
  if (e.target.id === 'archivo') {
    const file = e.target.files[0]; if (!file) return;
    file.text().then(t => {
      const d = JSON.parse(t);
      if (!d || !Array.isArray(d.movimientos) || !Array.isArray(d.cuentas)) throw new Error('formato');
      pendienteRestaurar = d;
      abrir({ html: () => cabecera('Restaurar copia') + `<p class="sub" style="margin-bottom:14px">Esto reemplazará todos los datos actuales por los de la copia (${d.movimientos.length} movimientos). ¿Continuar?</p><div class="btns"><button type="button" class="btn danger" data-a="confirmarRestaurar">Sí, restaurar</button><button type="button" class="btn" data-a="cerrar">Cancelar</button></div>` });
    }).catch(() => aviso('Ese archivo no es una copia válida'));
    return;
  }
  const filtros = { filtroTipo: 'tipo', filtroFecha: 'fecha', filtroDesde: 'desde', filtroHasta: 'hasta' };
  if (filtros[e.target.id]) { filtroDe(ui.esp)[filtros[e.target.id]] = e.target.value; render(); return; }
  if (modal && e.target.hasAttribute('data-kind')) { if (e.target.value) ACC.kind(e.target.value); return; }
  if (modal && e.target.closest('#frm') && e.target.hasAttribute('data-r')) {
    Object.assign(modal.vals, leerForm());
    if (modal.cambio) modal.cambio(e.target.name);
    pintarModal();
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'buscar') { filtroDe(ui.esp).q = e.target.value; const l = $('#listaMovs'); if (l) l.innerHTML = listaMovsHTML(ui.esp); return; }
  if (modal?.calc && e.target.closest('#frm')) { const c = $('#calc'); if (c) c.innerHTML = modal.calc(leerForm()); }
  if (e.target.closest('#frm')) { const er = $('#err'); if (er) er.textContent = ''; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) cerrar(); });

// ===================== Inicio de sesión, sincronización y arranque =====================
let modoLogin = 'entrar';
function vistaLogin(msg = '', ok = false) {
  const crear = modoLogin === 'crear';
  $('#app').innerHTML = `<div style="max-width:380px;margin:40px auto 0">
    <div style="text-align:center;margin-bottom:18px"><img src="icono.svg" alt="" width="64" height="64" style="border-radius:16px"><h1 style="margin-top:10px">Mis finanzas</h1><p class="sub">${crear ? 'Crea tu cuenta (solo la primera vez)' : 'Inicia sesión para ver tus datos'}</p></div>
    <form id="frmLogin" class="card" novalidate>
      <label class="f">Correo<input name="email" type="email" autocomplete="username" inputmode="email"></label>
      <label class="f">Contraseña<input name="clave" type="password" autocomplete="${crear ? 'new-password' : 'current-password'}"></label>
      <div class="err" id="errLogin" style="${ok ? 'color:var(--ok)' : ''}">${esc(msg)}</div>
      <button class="btn pri" style="width:100%" type="submit">${crear ? 'Crear mi cuenta' : 'Entrar'}</button>
    </form>
    <p style="text-align:center;margin-top:12px"><button class="back" data-a="cambiarLogin">${crear ? 'Ya tengo cuenta: entrar' : '¿Primera vez? Crear mi cuenta'}</button></p>
  </div>`;
}
function traducirError(e) {
  const m = (e && e.message) || String(e || '');
  if (/invalid login/i.test(m)) return 'Correo o contraseña incorrectos.';
  if (/not confirmed/i.test(m)) return 'Primero confirma tu correo: revisa tu bandeja de entrada (y la carpeta de spam).';
  if (/already registered|already been registered/i.test(m)) return 'Ese correo ya tiene cuenta. Toca "Ya tengo cuenta: entrar".';
  if (/signups not allowed|signup.*disabled/i.test(m)) return 'Los registros nuevos están desactivados.';
  if (/password/i.test(m) && /6|characters|short/i.test(m)) return 'La contraseña debe tener al menos 6 caracteres.';
  if (/fetch|network|failed/i.test(m)) return 'No hay conexión a internet. Intenta de nuevo.';
  return 'No se pudo: ' + m;
}
async function enviarLogin(form) {
  const f = Object.fromEntries(new FormData(form)), email = (f.email || '').trim(), clave = f.clave || '';
  const err = $('#errLogin'), btn = form.querySelector('button[type=submit]');
  if (!email || !clave) { err.textContent = 'Escribe tu correo y tu contraseña.'; return; }
  if (modoLogin === 'crear' && clave.length < 8) { err.textContent = 'Usa una contraseña de al menos 8 caracteres.'; return; }
  btn.disabled = true; btn.textContent = 'Un momento…';
  try {
    if (modoLogin === 'crear') {
      const d = await Nube.crearCuenta(email, clave);
      if (!d.session) { modoLogin = 'entrar'; vistaLogin('Cuenta creada. Revisa tu correo y toca el enlace de confirmación. Luego vuelve aquí y entra.', true); return; }
    } else await Nube.entrar(email, clave);
    await arrancarConSesion();
  } catch (e) { vistaLogin(traducirError(e)); }
}
function textoEstadoNube() {
  const i = Nube.info;
  if (!Nube.disponible) return '⚠️ Sin conexión con la nube: tus cambios se guardan en este dispositivo.';
  if (!Nube.usuario) return 'Sin sesión iniciada.';
  if (i.estado === 'subiendo') return '⏳ Guardando en la nube…';
  if (i.estado === 'ok') return `✅ Guardado en la nube${i.hora ? ' a las ' + i.hora.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' }) : ''}`;
  if (i.estado === 'sin-conexion') return '📴 Sin internet: tus cambios se subirán cuando vuelva la conexión.';
  if (i.estado === 'error') return '⚠️ No se pudo guardar en la nube: ' + esc(i.error);
  return 'Conectando…';
}
async function arrancarConSesion() {
  $('#app').innerHTML = '<p class="sub" style="text-align:center;margin-top:80px">Cargando tus datos…</p>';
  await Nube.sincronizar();
  render();
  revisarPush();
}
async function arrancar() {
  Datos.cargar();
  Datos.alGuardar = () => Nube.programarSubida();
  Nube.alLlegar(() => { if (!modal) render(); });
  Nube.alCambiar(() => { const el = $('#estadoNube'); if (el) el.innerHTML = textoEstadoNube(); });
  if (!Nube.iniciar()) { render(); aviso('Sin conexión: trabajando solo en este dispositivo'); return; }
  const u = await Nube.sesionActual().catch(() => null);
  if (!u) { vistaLogin(); return; }
  await arrancarConSesion();
}
// Al volver a la app (por ejemplo, del iPhone a la computadora) trae los cambios de la nube.
document.addEventListener('visibilitychange', async () => {
  if (!Nube.usuario) return;
  if (document.visibilityState === 'hidden') { if (Nube.hayPendiente()) Nube.subirAhora(); return; } // al salir de la app, sube ya lo que falte
  if (await Nube.sincronizar() && !modal) render();
});
window.addEventListener('online', () => { if (Nube.usuario) Nube.subirAhora(); });
window.addEventListener('storage', e => { if (e.key === 'finanzas-esteban-v1' && e.newValue && Nube.usuario) { Datos.recargar(); if (!modal) render(); } });
arrancar();
