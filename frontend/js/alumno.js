/* Student dashboard logic — marcaje + info. */

(function () {
  // Session guard
  if (!DB.state.sesion || DB.state.sesion.rol !== 'alumno') {
    location.href = 'index.html';
    return;
  }
  const alumno = DB.getAlumno(DB.state.sesion.alumnoId);
  if (!alumno) {
    DB.cerrarSesion();
    location.href = 'index.html';
    return;
  }

  // Clocks
  UI.startClock(document.getElementById('head-time'), document.getElementById('head-date'));
  UI.startClock(document.getElementById('ribbon-clock'), null);

  // Big clock (HH:MM + seconds aparte)
  function tickBig() {
    const d = new Date();
    document.getElementById('big-hour').textContent =
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    document.getElementById('big-secs').textContent = ':' + String(d.getSeconds()).padStart(2, '0');
  }
  tickBig();
  setInterval(tickBig, 1000);

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    DB.cerrarSesion();
    location.href = 'index.html';
  });

  // Header / info
  document.getElementById('s-nombre').textContent = alumno.nombre;
  document.getElementById('s-control').textContent = alumno.numeroControl;
  document.getElementById('s-horario').textContent = `${alumno.horario.entrada} – ${alumno.horario.salida}`;
  document.getElementById('footer-meta').textContent = `Sesión: ${alumno.nombre}`;

  // ===== Estado del día y botón huella =====
  function refreshEstado() {
    const asistencia = DB.asistenciaDeHoy(alumno.id);
    const label = document.getElementById('action-label');
    const hint = document.getElementById('action-hint');
    const estado = document.getElementById('s-estado');

    if (!asistencia) {
      label.textContent = 'Coloca tu huella para marcar';
      hint.textContent = 'Entrada';
      estado.innerHTML = '<span class="badge badge--warning">Sin marcar</span>';
    } else if (asistencia.entrada && !asistencia.salida) {
      label.textContent = 'Coloca tu huella al terminar';
      hint.textContent = 'Salida';
      let badge;
      if (asistencia.retardo) badge = `<span class="badge badge--danger">Entrada con retardo · ${asistencia.minutosTarde} min</span>`;
      else if (asistencia.minutosTarde > 0) badge = `<span class="badge badge--warning">Entrada tarde · ${asistencia.minutosTarde} min</span>`;
      else badge = '<span class="badge badge--success">Entrada a tiempo</span>';
      estado.innerHTML = badge;
    } else if (asistencia.salida) {
      label.textContent = 'Asistencia completada hoy';
      hint.textContent = 'Listo';
      document.getElementById('fp-btn').disabled = true;
      document.getElementById('fp-btn').style.opacity = 0.5;
      document.getElementById('fp-btn').style.cursor = 'not-allowed';
      estado.innerHTML = '<span class="badge badge--success">Día completo</span>';
    }
  }

  // ===== Tarjetas info =====
  function refreshPaneles() {
    const proxLimpieza = DB.limpiezaProximaDe(alumno.id);
    if (proxLimpieza.length === 0) {
      document.getElementById('next-limpieza').textContent = 'Sin asignar';
      document.getElementById('next-limpieza-hint').textContent = 'No tienes turnos próximos';
    } else {
      const t = proxLimpieza[0];
      const hoy = todayStr();
      document.getElementById('next-limpieza').textContent = UI.formatFecha(t.fecha) +
        (t.fecha === hoy ? ' · HOY' : '');
      document.getElementById('next-limpieza-hint').textContent = proxLimpieza.length > 1
        ? `+${proxLimpieza.length - 1} turno${proxLimpieza.length - 1 > 1 ? 's' : ''} más programado${proxLimpieza.length - 1 > 1 ? 's' : ''}`
        : 'Único turno programado';
    }

    const historial = DB.historialAlumno(alumno.id, 100);
    document.getElementById('total-asistencias').textContent = historial.length;
    const retardos = historial.filter(h => h.retardo).length;
    document.getElementById('total-asistencias-hint').textContent =
      retardos === 0 ? 'Sin retardos registrados' : `${retardos} retardo${retardos > 1 ? 's' : ''} acumulado${retardos > 1 ? 's' : ''}`;

    const tbody = document.getElementById('historial-tbody');
    const recientes = DB.historialAlumno(alumno.id, 30);
    if (recientes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty">Aún no tienes asistencias registradas.</td></tr>';
      return;
    }
    tbody.innerHTML = recientes.map(a => {
      let estado;
      if (a.retardo) estado = '<span class="badge badge--danger">Retardo</span>';
      else if (a.minutosTarde > 0) estado = '<span class="badge badge--warning">Tarde</span>';
      else estado = '<span class="badge badge--success">A tiempo</span>';
      return `<tr>
        <td class="mono">${UI.formatFecha(a.fecha)}</td>
        <td class="mono">${UI.formatHora(a.entrada)}</td>
        <td class="mono">${a.salida ? UI.formatHora(a.salida) : '—'}</td>
        <td class="mono">${a.minutosTarde > 0 ? '+' + a.minutosTarde + ' min' : '—'}</td>
        <td>${estado}</td>
      </tr>`;
    }).join('');
  }

  // ===== Fingerprint button — entrada / salida =====
  const fp = document.getElementById('fp-btn');
  fp.addEventListener('click', () => {
    const asistencia = DB.asistenciaDeHoy(alumno.id);
    try {
      if (!asistencia || !asistencia.entrada) {
        const res = DB.marcarEntrada(alumno.id);
        if (res.yaMarcado) {
          UI.toast('Tu entrada ya estaba registrada', { kind: 'warning', label: 'Aviso' });
        } else if (res.retardo) {
          UI.toast(`Entrada con retardo (+${res.minutosTarde} min). Se notificó al profesor.`,
            { kind: 'danger', label: 'Retardo registrado' });
        } else if (res.minutosTarde > 0) {
          UI.toast(`Entrada registrada (+${res.minutosTarde} min). Dentro de la tolerancia.`,
            { kind: 'warning', label: 'Entrada registrada' });
        } else {
          UI.toast('Entrada registrada a tiempo. Bienvenido.', { kind: 'success', label: 'Entrada' });
        }
      } else if (!asistencia.salida) {
        const res = DB.marcarSalida(alumno.id);
        if (res.yaMarcado) UI.toast('Tu salida ya estaba registrada', { kind: 'warning', label: 'Aviso' });
        else UI.toast('Salida registrada. Hasta la próxima.', { kind: 'success', label: 'Salida' });
      }
    } catch (e) {
      UI.toast(e.message || 'No se pudo registrar', { kind: 'danger', label: 'Error' });
    }
    refreshEstado();
    refreshPaneles();
  });

  refreshEstado();
  refreshPaneles();
})();
