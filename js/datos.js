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
    inversiones: [{ id: 'siembra', nombre: 'Siembra', descripcion: 'Emprendimiento agrícola' }],
    movimientos: [],
    suscripciones: [],
    categorias: {
      gastoPersonal: ['Comida', 'Gasolina', 'Transporte', 'Suscripciones', 'Ocio', 'Ropa', 'Salud', 'Telefonía', 'Regalos', 'Otros'],
      ingresoPersonal: ['Sueldo', 'Otros'],
      gastoNegocio: ['Equipos y herramientas', 'Materiales', 'Software', 'Otros'],
      inversion: ['Abono', 'Fertilizante', 'Semillas', 'Mano de obra', 'Riego', 'Otros']
    }
  });

  let estado = null;
  const completar = e => { const b = base(); for (const k of Object.keys(b)) if (e[k] === undefined) e[k] = b[k]; return e; };
  const api = {
    base,
    alGuardar: null, // nube.js lo usa para subir los cambios
    get e() { return estado; },
    cargar() {
      try { estado = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { estado = null; }
      if (!estado || !estado.version) estado = base();
      return completar(estado);
    },
    guardar() {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
      if (api.alGuardar) api.alGuardar();
    },
    // desdeNube = true: llegaron datos de Supabase; se guardan aquí sin volver a subirlos.
    reemplazar(nuevo, desdeNube = false) {
      estado = completar(Object.assign(base(), nuevo));
      localStorage.setItem(CLAVE, JSON.stringify(estado));
      if (!desdeNube && api.alGuardar) api.alGuardar();
    },
    tieneDatos() { return !!(estado && (estado.movimientos.length || estado.cuentas.length > 2 || estado.productos.length || estado.prestamos.length || estado.deudas.length)); },
    id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
  };
  return api;
})();
