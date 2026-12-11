// Almacenamiento de datos.
// Se guarda en el navegador (para que funcione rápido y sin internet) y, con sesión iniciada,
// también en Supabase (ver nube.js), así se sincroniza entre el iPhone y la computadora.
const Datos = (() => {
  const CLAVE = 'finanzas-esteban-v1';

  const base = () => ({
    version: 1,
    ajustes: { pctEquiposServicio: 20, pctCrecerProductos: 50, ahorroSemanal: 20, sueldo: 100, sueldoCuentaId: 'efectivo' },
    cuentas: [
      { id: 'efectivo', espacio: 'personal', tipo: 'efectivo', nombre: 'Efectivo', institucion: '', saldoInicial: 0 },
      { id: 'caja-negocio', espacio: 'negocio', tipo: 'efectivo', nombre: 'Caja del negocio', institucion: '', saldoInicial: 0 }
    ],
    prestamos: [],
    deudas: [],
    metas: [
      { id: 'fondo-emergencia', espacio: 'personal', nombre: 'Fondo de emergencia', objetivo: 0, inicial: 0 },
      { id: 'fondo-equipos', espacio: 'negocio', nombre: 'Fondo de equipos y herramientas', objetivo: 0, inicial: 0 }
    ],
    productos: [],
    inversiones: [],
    movimientos: [],
    suscripciones: [],
    categorias: {
      gastoPersonal: ['Comida', 'Gasolina', 'Transporte', 'Suscripciones', 'Ocio', 'Ropa', 'Salud', 'Telefonía', 'Regalos', 'Otros'],
      ingresoPersonal: ['Sueldo', 'Otros'],
      gastoNegocio: ['Equipos y herramientas', 'Materiales', 'Software', 'Otros'],
      inversion: ['Materiales', 'Mano de obra', 'Equipos', 'Servicios', 'Otros']
    }
  });

  // ----- Unir cambios hechos en dos dispositivos sin que uno borre lo del otro -----
  const esObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const conId = a => Array.isArray(a) && a.every(x => esObj(x) && x.id !== undefined);
  const copiar = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
  // Compara sin importar el orden de las claves (la nube las devuelve en otro orden).
  function igual(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => igual(x, b[i]));
    if (esObj(a) && esObj(b)) return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => igual(a[k], b[k]));
    return false;
  }
  // antes = última versión común; mio = este dispositivo; nube = lo que hay en la nube. Si ambos cambiaron lo mismo, gana este dispositivo.
  function mezclar(antes, mio, nube) {
    if (igual(mio, nube) || igual(nube, antes)) return mio;
    if (igual(mio, antes)) return nube;
    if (esObj(mio) && esObj(nube)) {
      const out = {};
      for (const k of new Set([...Object.keys(mio), ...Object.keys(nube)])) {
        const v = mezclar(esObj(antes) ? antes[k] : undefined, mio[k], nube[k]);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }
    if (conId(mio) && conId(nube)) {
      const a = conId(antes) ? antes : [], de = (l, id) => l.find(x => x.id === id), ids = l => l.map(x => x.id);
      const orden = igual(ids(mio), ids(a)) ? [...nube, ...mio] : [...mio, ...nube];
      return [...new Set(ids(orden))].map(id => mezclar(de(a, id), de(mio, id), de(nube, id))).filter(x => x !== undefined);
    }
    return mio;
  }
  // Pasa los datos nuevos a los objetos que ya existen, así un formulario abierto no queda apuntando a datos viejos.
  function pasar(viejo, nuevo) {
    if (esObj(viejo) && esObj(nuevo)) {
      for (const k of Object.keys(viejo)) if (!(k in nuevo)) delete viejo[k];
      for (const k of Object.keys(nuevo)) viejo[k] = pasar(viejo[k], nuevo[k]);
      return viejo;
    }
    if (conId(viejo) && conId(nuevo)) {
      const l = nuevo.map(n => { const v = viejo.find(x => x.id === n.id); return v ? pasar(v, n) : n; });
      viejo.length = 0; viejo.push(...l);
      return viejo;
    }
    return nuevo;
  }

  let estado = null;
  const completar = e => { const b = base(); for (const k of Object.keys(b)) if (e[k] === undefined) e[k] = b[k]; return e; };
  const api = {
    base, igual, mezclar,
    alGuardar: null, // nube.js lo usa para subir los cambios
    get e() { return estado; },
    cargar() {
      try { estado = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { estado = null; }
      if (!estado || !estado.version) estado = base();
      return completar(estado);
    },
    // Otra pestaña de este navegador guardó algo.
    recargar() { try { const n = JSON.parse(localStorage.getItem(CLAVE)); if (n && n.version) estado = pasar(estado, completar(n)); } catch (e) { /* se queda lo que hay */ } },
    guardar() {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
      if (api.alGuardar) api.alGuardar();
    },
    // desdeNube = true: llegaron datos de Supabase; se guardan aquí sin volver a subirlos.
    reemplazar(nuevo, desdeNube = false) {
      estado = pasar(estado, completar(Object.assign(base(), copiar(nuevo))));
      localStorage.setItem(CLAVE, JSON.stringify(estado));
      if (!desdeNube && api.alGuardar) api.alGuardar();
    },
    tieneDatos() { return !!(estado && (estado.movimientos.length || estado.cuentas.length > 2 || estado.productos.length || estado.prestamos.length || estado.deudas.length)); },
    id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
  };
  return api;
})();
