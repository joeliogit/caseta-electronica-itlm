/* Data layer — localStorage backed.
   Single namespaced key to keep migrations trivial. */

const STORE_KEY = 'registro_caseta_v1';

const DEFAULT_STATE = {
  alumnos: [],
  asistencias: [],
  limpieza: [],
  notificaciones: [],
  configuracion: {
    toleranciaMinutos: 15,
    adminPassword: 'socrates2024',
    adminNombre: 'Sócrates Lugo Zavala',
    adminTitulo: 'Profesor responsable'
  },
  sesion: null,
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return seedAndSave();
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed, configuracion: { ...DEFAULT_STATE.configuracion, ...(parsed.configuracion || {}) } };
  } catch (e) {
    console.warn('storage corrupt, reseeding', e);
    return seedAndSave();
  }
}

function saveState(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

function seedAndSave() {
  const now = new Date().toISOString();
  const seed = JSON.parse(JSON.stringify(DEFAULT_STATE));
  seed.alumnos = [
    {
      id: 'A001',
      numeroControl: '21440100',
      nombre: 'Diego Ramírez Castro',
      carrera: 'Ingeniería Electrónica',
      semestre: 7,
      contacto: '668-100-1010',
      horario: { entrada: '08:00', salida: '12:00' },
      activo: true,
      fechaAlta: now,
      fechaBaja: null,
    },
    {
      id: 'A002',
      numeroControl: '21440205',
      nombre: 'Valeria Ochoa Beltrán',
      carrera: 'Ingeniería Electrónica',
      semestre: 6,
      contacto: '668-100-2020',
      horario: { entrada: '10:00', salida: '14:00' },
      activo: true,
      fechaAlta: now,
      fechaBaja: null,
    },
    {
      id: 'A003',
      numeroControl: '21440307',
      nombre: 'Iván Pérez Quintero',
      carrera: 'Ingeniería Mecatrónica',
      semestre: 8,
      contacto: '668-100-3030',
      horario: { entrada: '14:00', salida: '18:00' },
      activo: true,
      fechaAlta: now,
      fechaBaja: null,
    },
  ];
  saveState(seed);
  return seed;
}

const DB = {
  state: loadState(),

  save() { saveState(this.state); },
  reset() { localStorage.removeItem(STORE_KEY); this.state = loadState(); },

  // ============ ALUMNOS
  listAlumnos({ soloActivos = false, query = '' } = {}) {
    let list = this.state.alumnos.slice();
    if (soloActivos) list = list.filter(a => a.activo);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(a =>
        a.nombre.toLowerCase().includes(q) ||
        a.numeroControl.includes(q) ||
        a.carrera.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => a.nombre.localeCompare(b.nombre));
  },

  getAlumno(id) { return this.state.alumnos.find(a => a.id === id); },

  addAlumno({ numeroControl, nombre, carrera, semestre, contacto, entrada, salida }) {
    const id = 'A' + String(this.state.alumnos.length + 1).padStart(3, '0');
    const alumno = {
      id, numeroControl, nombre, carrera,
      semestre: Number(semestre) || 1,
      contacto,
      horario: { entrada, salida },
      activo: true,
      fechaAlta: new Date().toISOString(),
      fechaBaja: null,
    };
    this.state.alumnos.push(alumno);
    this.save();
    return alumno;
  },

  updateAlumno(id, patch) {
    const i = this.state.alumnos.findIndex(a => a.id === id);
    if (i === -1) return null;
    this.state.alumnos[i] = { ...this.state.alumnos[i], ...patch };
    if (patch.horario) this.state.alumnos[i].horario = { ...this.state.alumnos[i].horario, ...patch.horario };
    this.save();
    return this.state.alumnos[i];
  },

  toggleBaja(id) {
    const al = this.getAlumno(id);
    if (!al) return null;
    const newActivo = !al.activo;
    return this.updateAlumno(id, { activo: newActivo, fechaBaja: newActivo ? null : new Date().toISOString() });
  },

  // ============ ASISTENCIAS
  asistenciaDeHoy(alumnoId) {
    const hoy = todayStr();
    return this.state.asistencias.find(a => a.alumnoId === alumnoId && a.fecha === hoy) || null;
  },

  marcarEntrada(alumnoId) {
    const al = this.getAlumno(alumnoId);
    if (!al) throw new Error('Alumno no existe');
    if (!al.activo) throw new Error('Alumno dado de baja');
    const existente = this.asistenciaDeHoy(alumnoId);
    if (existente && existente.entrada) return { yaMarcado: true, asistencia: existente };

    const now = new Date();
    const minutosTarde = minutosDesdeHorario(now, al.horario.entrada);
    const tolerancia = this.state.configuracion.toleranciaMinutos;
    const retardo = minutosTarde > tolerancia;

    const asistencia = {
      id: 'AS' + Date.now(),
      alumnoId,
      fecha: todayStr(),
      entrada: now.toISOString(),
      salida: null,
      minutosTarde,
      retardo,
    };
    this.state.asistencias.push(asistencia);

    if (retardo) {
      this.state.notificaciones.unshift({
        id: 'N' + Date.now(),
        tipo: 'retardo',
        alumnoId,
        mensaje: `${al.nombre} llegó con ${minutosTarde} min de retraso (horario ${al.horario.entrada}).`,
        fecha: now.toISOString(),
        leida: false,
      });
    }
    this.save();
    return { asistencia, retardo, minutosTarde };
  },

  marcarSalida(alumnoId) {
    const al = this.getAlumno(alumnoId);
    if (!al) throw new Error('Alumno no existe');
    const existente = this.asistenciaDeHoy(alumnoId);
    if (!existente || !existente.entrada) throw new Error('Marca primero tu entrada');
    if (existente.salida) return { yaMarcado: true, asistencia: existente };

    existente.salida = new Date().toISOString();
    this.save();
    return { asistencia: existente, retardo: existente.retardo };
  },

  historialAlumno(alumnoId, limit = 30) {
    return this.state.asistencias
      .filter(a => a.alumnoId === alumnoId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, limit);
  },

  asistenciasDeHoy() {
    const hoy = todayStr();
    return this.state.asistencias.filter(a => a.fecha === hoy);
  },

  // ============ LIMPIEZA
  limpiezaDe(fecha) {
    return this.state.limpieza.filter(l => l.fecha === fecha);
  },

  asignarLimpieza(alumnoId, fecha) {
    const ya = this.state.limpieza.find(l => l.alumnoId === alumnoId && l.fecha === fecha);
    if (ya) return ya;
    const entry = { id: 'L' + Date.now() + Math.floor(Math.random() * 1000), alumnoId, fecha, completado: false };
    this.state.limpieza.push(entry);
    this.save();
    return entry;
  },

  quitarLimpieza(id) {
    this.state.limpieza = this.state.limpieza.filter(l => l.id !== id);
    this.save();
  },

  toggleLimpiezaCompletada(id) {
    const e = this.state.limpieza.find(l => l.id === id);
    if (e) { e.completado = !e.completado; this.save(); }
    return e;
  },

  limpiezaProximaDe(alumnoId) {
    const hoy = todayStr();
    return this.state.limpieza
      .filter(l => l.alumnoId === alumnoId && l.fecha >= hoy)
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
  },

  // ============ NOTIFICACIONES
  listNotificaciones({ soloNoLeidas = false } = {}) {
    let n = this.state.notificaciones.slice();
    if (soloNoLeidas) n = n.filter(x => !x.leida);
    return n.sort((a, b) => b.fecha.localeCompare(a.fecha));
  },

  marcarNotifLeida(id) {
    const n = this.state.notificaciones.find(x => x.id === id);
    if (n) { n.leida = true; this.save(); }
  },

  marcarTodasLeidas() {
    this.state.notificaciones.forEach(n => n.leida = true);
    this.save();
  },

  contadorNoLeidas() {
    return this.state.notificaciones.filter(n => !n.leida).length;
  },

  // ============ SESION
  iniciarSesion(rol, alumnoId = null) {
    this.state.sesion = { rol, alumnoId, desde: new Date().toISOString() };
    this.save();
  },

  cerrarSesion() {
    this.state.sesion = null;
    this.save();
  },
};

// ============ Helpers de tiempo
function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
function pad2(n) { return String(n).padStart(2, '0'); }

function minutosDesdeHorario(now, horarioHHMM) {
  const [h, m] = horarioHHMM.split(':').map(Number);
  const ref = new Date(now);
  ref.setHours(h, m, 0, 0);
  return Math.round((now - ref) / 60000);
}

window.DB = DB;
window.todayStr = todayStr;
window.minutosDesdeHorario = minutosDesdeHorario;
