// Sincronización con Supabase: inicio de sesión y guardado de los datos en internet.
// La llave "publishable" es pública por diseño; la seguridad la dan las reglas de la tabla
// (cada usuario solo ve y cambia su propia fila, ver supabase/1-crear-tabla.sql).
const Nube = (() => {
  const URL_SB = 'https://mlyzgiqqfwpajsiuaija.supabase.co';
  const LLAVE = 'sb_publishable_izcTPTS-_u90I1I2slvZOQ_VmGA1s08';
  const CLAVE_SYNC = 'fin-sync'; // { remoto: fecha de la última versión conocida en la nube, pendiente: hay cambios sin subir }

  let sb = null, usuario = null, timer = null;
  const info = { estado: 'local', hora: null, error: '' }; // local | subiendo | ok | error | sin-conexion
  let alCambiarEstado = () => {};

  const leerSync = () => { try { return JSON.parse(localStorage.getItem(CLAVE_SYNC)) || {}; } catch (e) { return {}; } };
  const escribirSync = s => localStorage.setItem(CLAVE_SYNC, JSON.stringify(s));
  const ponerEstado = (estado, error = '') => { info.estado = estado; info.error = error; if (estado === 'ok') info.hora = new Date(); alCambiarEstado(); };

  function iniciar() {
    if (!window.supabase || !window.supabase.createClient) return false;
    sb = window.supabase.createClient(URL_SB, LLAVE, { auth: { persistSession: true, autoRefreshToken: true } });
    return true;
  }
  async function sesionActual() {
    const { data } = await sb.auth.getSession();
    usuario = data.session ? data.session.user : null;
    return usuario;
  }
  async function entrar(email, clave) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password: clave });
    if (error) throw error;
    usuario = data.user;
    return usuario;
  }
  async function crearCuenta(email, clave) {
    const { data, error } = await sb.auth.signUp({ email, password: clave });
    if (error) throw error;
    if (data.session) usuario = data.user;
    return data;
  }
  async function salir() {
    clearTimeout(timer);
    await sb.auth.signOut();
    usuario = null;
    localStorage.removeItem(CLAVE_SYNC);
    localStorage.removeItem(CLAVE_BASE);
  }

  const CLAVE_BASE = 'fin-base'; // última versión que fue igual aquí y en la nube: sirve para saber qué cambió en cada lado
  let cambios = 0; // cuenta los guardados, para no marcar como subido algo que cambió mientras subía
  const mismaFecha = (a, b) => !!a && !!b && new Date(a).getTime() === new Date(b).getTime();
  const leerBase = () => { try { return JSON.parse(localStorage.getItem(CLAVE_BASE)) || Datos.base(); } catch (e) { return Datos.base(); } };
  const guardarBase = texto => { try { localStorage.setItem(CLAVE_BASE, texto); } catch (e) { localStorage.removeItem(CLAVE_BASE); } };
  const limite = q => typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? q.abortSignal(AbortSignal.timeout(20000)) : q;

  async function bajar() {
    const { data, error } = await limite(sb.from('finanzas').select('datos, actualizado').eq('user_id', usuario.id)).maybeSingle();
    if (error) throw error;
    return data; // null si todavía no hay nada guardado
  }

  // Deja igual este dispositivo y la nube: trae lo nuevo, lo une con lo que cambió aquí y sube el resultado.
  // Solo sube si nadie más guardó entre medio; si pasó, vuelve a unir. Devuelve true si llegaron datos nuevos.
  async function igualar() {
    let llego = false;
    for (let intento = 0; intento < 4; intento++) {
      const remoto = await bajar();
      if (!usuario) return llego;
      const s = leerSync(); // se lee después de esperar, por si guardaste algo mientras tanto
      if (remoto && !mismaFecha(remoto.actualizado, s.remoto)) {
        Datos.reemplazar(s.pendiente ? Datos.mezclar(leerBase(), Datos.e, remoto.datos) : remoto.datos, true);
        guardarBase(JSON.stringify(remoto.datos));
        escribirSync({ remoto: remoto.actualizado, pendiente: !!s.pendiente });
        llego = true;
      }
      if (remoto && !s.pendiente) return llego;
      const foto = JSON.stringify(Datos.e), n = cambios, fila = { datos: JSON.parse(foto), actualizado: new Date().toISOString() };
      const q = remoto
        ? sb.from('finanzas').update(fila).eq('user_id', usuario.id).eq('actualizado', remoto.actualizado)
        : sb.from('finanzas').insert({ user_id: usuario.id, ...fila });
      const { data, error } = await limite(q.select('actualizado'));
      if (error && error.code !== '23505') throw error; // 23505: otro dispositivo creó la fila primero
      if (!error && data && data.length) {
        guardarBase(foto);
        escribirSync({ remoto: data[0].actualizado, pendiente: cambios !== n });
        return llego;
      }
    }
    throw new Error('Otro dispositivo está guardando. Intenta de nuevo.');
  }
  let cola = Promise.resolve();
  const enFila = fn => (cola = cola.then(fn, fn)); // una sincronización a la vez

  // Cada vez que la app guarda algo: se marca como pendiente y se sube a los pocos segundos.
  function programarSubida() {
    cambios++;
    const s = leerSync(); s.pendiente = true; escribirSync(s); // aunque no haya internet, queda marcado para subirlo luego
    if (!usuario) return;
    clearTimeout(timer);
    timer = setTimeout(subirAhora, 1200);
  }
  let alLlegar = () => {};
  async function subirAhora() { if (await sincronizarDatos()) alLlegar(); }
  const hayPendiente = () => !!leerSync().pendiente;

  // Al abrir la app o volver a ella: trae lo último de la nube, o sube lo que quedó pendiente.
  // Devuelve true si llegaron datos nuevos de la nube.
  // Lo que le escribiste al bot de Telegram queda en una bandeja: aquí se pasa a tus datos y se vacía.
  async function recogerTelegram() {
    if (!usuario) return false;
    const { data, error } = await sb.from('telegram_pendientes').select('id, mov').eq('user_id', usuario.id).order('id');
    if (error || !data || !data.length) return false;
    for (const p of data) if (p.mov && !Datos.e.movimientos.some(m => m.id === p.mov.id)) Datos.e.movimientos.push(p.mov);
    Datos.guardar(); // se sube a la nube
    await sb.from('telegram_pendientes').delete().in('id', data.map(p => p.id));
    return true;
  }
  async function sincronizar() {
    const r = await sincronizarDatos();
    let t = false;
    try { t = await recogerTelegram(); } catch (e) { /* sin internet: se recoge la próxima vez */ }
    return r || t;
  }
  async function sincronizarDatos() {
    if (!usuario) return false;
    clearTimeout(timer);
    if (hayPendiente()) ponerEstado('subiendo');
    try {
      const r = await enFila(igualar);
      ponerEstado('ok');
      return r;
    } catch (e) {
      ponerEstado(navigator.onLine ? 'error' : 'sin-conexion', e.message || String(e));
      return false;
    }
  }

  return {
    iniciar, sesionActual, entrar, crearCuenta, salir, sincronizar, programarSubida, subirAhora, info,
    get usuario() { return usuario; },
    get disponible() { return !!sb; },
    hayPendiente,
    alLlegar(fn) { alLlegar = fn; },
    alCambiar(fn) { alCambiarEstado = fn; },
    get cliente() { return sb; }
  };
})();
