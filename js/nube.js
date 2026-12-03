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
  }

  async function bajar() {
    const { data, error } = await sb.from('finanzas').select('datos, actualizado').eq('user_id', usuario.id).maybeSingle();
    if (error) throw error;
    return data; // null si todavía no hay nada guardado
  }
  async function subir() {
    const actualizado = new Date().toISOString();
    const { error } = await sb.from('finanzas').upsert({ user_id: usuario.id, datos: Datos.e, actualizado });
    if (error) throw error;
    escribirSync({ remoto: actualizado, pendiente: false });
  }

  // Cada vez que la app guarda algo: se marca como pendiente y se sube a los pocos segundos.
  function programarSubida() {
    const s = leerSync(); s.pendiente = true; escribirSync(s); // aunque no haya internet, queda marcado para subirlo luego
    if (!usuario) return;
    clearTimeout(timer);
    timer = setTimeout(subirAhora, 1200);
  }
  async function subirAhora() {
    if (!usuario) return;
    ponerEstado('subiendo');
    try { await subir(); ponerEstado('ok'); }
    catch (e) { ponerEstado(navigator.onLine ? 'error' : 'sin-conexion', e.message || String(e)); }
  }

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
    try {
      const s = leerSync(), remoto = await bajar();
      if (!remoto) { // primera vez: lo que ya tenías en este navegador pasa a la nube
        await subir(); ponerEstado('ok'); return false;
      }
      if (s.pendiente) { // hiciste cambios sin internet: se suben
        await subir(); ponerEstado('ok'); return false;
      }
      if (remoto.actualizado !== s.remoto) {
        Datos.reemplazar(remoto.datos, true);
        escribirSync({ remoto: remoto.actualizado, pendiente: false });
        ponerEstado('ok');
        return true;
      }
      ponerEstado('ok');
      return false;
    } catch (e) {
      ponerEstado(navigator.onLine ? 'error' : 'sin-conexion', e.message || String(e));
      return false;
    }
  }

  return {
    iniciar, sesionActual, entrar, crearCuenta, salir, sincronizar, programarSubida, subirAhora, info,
    get usuario() { return usuario; },
    get disponible() { return !!sb; },
    alCambiar(fn) { alCambiarEstado = fn; },
    get cliente() { return sb; }
  };
})();
