/* Admin dashboard logic. */

(function () {
  // Session guard
  if (!DB.state.sesion || DB.state.sesion.rol !== 'admin') {
    location.href = 'index.html';
    return;
  }

  // Clock
  UI.startClock(document.getElementById('head-time'), document.getElementById('head-date'));
  UI.startClock(document.getElementById('ribbon-clock'), null);
  document.getElementById('overview-date').textContent = UI.formatFechaLarga(new Date()).toUpperCase();

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    DB.cerrarSesion();
    location.href = 'index.html';
  });

  // Navigation
  const navItems = document.querySelectorAll('.nav__item');
  const sections = document.querySelectorAll('.section');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const target = item.dataset.section;
      navItems.forEach(i => i.classList.toggle('is-active', i === item));
      sections.forEach(s => s.classList.toggle('is-active', s.dataset.section === target));
      if (target === 'alumnos') renderAlumnos();
      if (target === 'limpieza') renderLimpieza();
      if (target === 'notificaciones') renderNotificaciones();
      if (target === 'historial') renderHistorial();
      if (target === 'overview') renderOverview();
    });
  });

  // ============================================================
  // OVERVIEW
  // ============================================================
  function renderOverview() {
    const activos = DB.listAlumnos({ soloActivos: true });
    const asistHoy = DB.asistenciasDeHoy();
    const retardos = asistHoy.filter(a => a.retardo).length;
    document.getElementById('stat-activos').textContent = activos.length;
    document.getElementById('stat-asistencias').textContent = asistHoy.length;
    document.getElementById('stat-asistencias-hint').textContent = `${activos.length - asistHoy.length} sin marcar todavía`;
    document.getElementById('stat-retardos').textContent = retardos;

    // Limpieza de hoy
    const hoy = todayStr();
    const limpiezaHoy = DB.limpiezaDe(hoy);
    if (limpiezaHoy.length === 0) {
      document.getElementById('stat-limpieza').textContent = 'Sin asignar';
      document.getElementById('stat-limpieza-hint').textContent = 'Asigna en el módulo 03';
    } else {
      const nombres = limpiezaHoy.map(l => DB.getAlumno(l.alumnoId)?.nombre.split(' ')[0]).filter(Boolean).join(', ');
      document.getElementById('stat-limpieza').textContent = nombres;
      document.getElementById('stat-limpieza-hint').textContent = `${limpiezaHoy.length} turno${limpiezaHoy.length > 1 ? 's' : ''} programado${limpiezaHoy.length > 1 ? 's' : ''}`;
    }

    // Recent table
    const tbody = document.getElementById('recent-tbody');
    if (asistHoy.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty">Sin marcajes registrados hoy.</td></tr>';
    } else {
      tbody.innerHTML = asistHoy
        .sort((a, b) => (b.entrada || '').localeCompare(a.entrada || ''))
        .map(a => {
          const al = DB.getAlumno(a.alumnoId);
          if (!al) return '';
          let estadoHTML;
          if (a.retardo) estadoHTML = `<span class="badge badge--danger">Retardo · ${a.minutosTarde} min</span>`;
          else if (a.minutosTarde > 0) estadoHTML = `<span class="badge badge--warning">Tarde · ${a.minutosTarde} min</span>`;
          else estadoHTML = `<span class="badge badge--success">A tiempo</span>`;
          return `<tr>
            <td><strong>${al.nombre}</strong><div class="mono muted" style="font-size:11px; margin-top:2px;">${al.numeroControl}</div></td>
            <td class="mono">${al.horario.entrada} – ${al.horario.salida}</td>
            <td class="mono">${UI.formatHora(a.entrada)}</td>
            <td class="mono">${a.salida ? UI.formatHora(a.salida) : '—'}</td>
            <td>${estadoHTML}</td>
          </tr>`;
        }).join('');
    }

    updateNotifBadge();
  }

  // ============================================================
  // ALUMNOS
  // ============================================================
  function renderAlumnos() {
    const q = document.getElementById('alumno-search').value;
    const soloActivos = document.getElementById('solo-activos').checked;
    const list = DB.listAlumnos({ soloActivos, query: q });
    const tbody = document.getElementById('alumnos-tbody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="empty">Sin coincidencias.</td></tr>';
      return;
    }
    tbody.innerHTML = list.map((a, i) => `
      <tr>
        <td class="mono muted">${String(i + 1).padStart(2, '0')}</td>
        <td><strong>${a.nombre}</strong></td>
        <td class="mono">${a.numeroControl}</td>
        <td>${a.carrera}</td>
        <td class="mono">${a.semestre}°</td>
        <td class="mono">${a.horario.entrada} – ${a.horario.salida}</td>
        <td>${a.activo
          ? '<span class="badge badge--success">Activo</span>'
          : '<span class="badge badge--mute">Baja</span>'}</td>
        <td class="actions">
          <button class="btn btn--small btn--ghost" data-act="edit" data-id="${a.id}">Editar</button>
          <button class="btn btn--small ${a.activo ? 'btn--danger' : ''}" data-act="toggle" data-id="${a.id}">
            ${a.activo ? 'Dar baja' : 'Reactivar'}
          </button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('button[data-act="edit"]').forEach(b => {
      b.addEventListener('click', () => openAlumnoForm(b.dataset.id));
    });
    tbody.querySelectorAll('button[data-act="toggle"]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.dataset.id;
        const updated = DB.toggleBaja(id);
        UI.toast(`${updated.nombre} ${updated.activo ? 'reactivado' : 'dado de baja'}.`, { kind: 'success', label: 'Padrón actualizado' });
        renderAlumnos();
      });
    });
  }

  document.getElementById('alumno-search').addEventListener('input', renderAlumnos);
  document.getElementById('solo-activos').addEventListener('change', renderAlumnos);
  document.getElementById('add-alumno-btn').addEventListener('click', () => openAlumnoForm());

  function openAlumnoForm(editId = null) {
    const editing = editId ? DB.getAlumno(editId) : null;
    const titulo = editing ? 'Editar alumno' : 'Dar de alta alumno';
    const { close, body } = UI.openModal(`
      <div class="modal__label">02 / Padrón</div>
      <div class="modal__title">${titulo}</div>
      <div class="form" style="border:none; padding:0; background:transparent;">
        <div class="field"><label>Nombre completo</label><input id="f-nombre" value="${editing?.nombre || ''}" required /></div>
        <div class="field"><label>Número de control</label><input id="f-control" value="${editing?.numeroControl || ''}" required /></div>
        <div class="field"><label>Carrera</label>
          <select id="f-carrera">
            <option ${editing?.carrera === 'Ingeniería Electrónica' ? 'selected' : ''}>Ingeniería Electrónica</option>
            <option ${editing?.carrera === 'Ingeniería Mecatrónica' ? 'selected' : ''}>Ingeniería Mecatrónica</option>
            <option ${editing?.carrera === 'Ingeniería Eléctrica' ? 'selected' : ''}>Ingeniería Eléctrica</option>
            <option ${editing?.carrera === 'Ingeniería en Sistemas' ? 'selected' : ''}>Ingeniería en Sistemas</option>
            <option ${editing?.carrera === 'Ingeniería Industrial' ? 'selected' : ''}>Ingeniería Industrial</option>
          </select>
        </div>
        <div class="form--inline" style="display:grid; grid-template-columns: 1fr 1fr; gap:18px;">
          <div class="field"><label>Semestre</label><input id="f-semestre" type="number" min="1" max="13" value="${editing?.semestre || 7}" /></div>
          <div class="field"><label>Contacto</label><input id="f-contacto" value="${editing?.contacto || ''}" placeholder="Teléfono o correo" /></div>
        </div>
        <div class="form--inline" style="display:grid; grid-template-columns: 1fr 1fr; gap:18px;">
          <div class="field"><label>Hora de entrada</label><input id="f-entrada" type="time" value="${editing?.horario.entrada || '08:00'}" /></div>
          <div class="field"><label>Hora de salida</label><input id="f-salida" type="time" value="${editing?.horario.salida || '12:00'}" /></div>
        </div>
        <div class="row-actions" style="margin-top: 10px; justify-content: flex-end;">
          <button class="btn btn--ghost" id="cancel-btn">Cancelar</button>
          <button class="btn" id="save-btn">${editing ? 'Guardar cambios' : 'Dar de alta'}</button>
        </div>
      </div>
    `);
    body.querySelector('#cancel-btn').addEventListener('click', close);
    body.querySelector('#save-btn').addEventListener('click', () => {
      const data = {
        nombre: body.querySelector('#f-nombre').value.trim(),
        numeroControl: body.querySelector('#f-control').value.trim(),
        carrera: body.querySelector('#f-carrera').value,
        semestre: body.querySelector('#f-semestre').value,
        contacto: body.querySelector('#f-contacto').value.trim(),
        entrada: body.querySelector('#f-entrada').value,
        salida: body.querySelector('#f-salida').value,
      };
      if (!data.nombre || !data.numeroControl) {
        UI.toast('Nombre y número de control son obligatorios', { kind: 'warning', label: 'Campos incompletos' });
        return;
      }
      if (editing) {
        DB.updateAlumno(editId, {
          nombre: data.nombre, numeroControl: data.numeroControl,
          carrera: data.carrera, semestre: Number(data.semestre), contacto: data.contacto,
          horario: { entrada: data.entrada, salida: data.salida },
        });
        UI.toast('Alumno actualizado', { kind: 'success', label: 'Padrón' });
      } else {
        DB.addAlumno(data);
        UI.toast('Alumno dado de alta', { kind: 'success', label: 'Padrón' });
      }
      close();
      renderAlumnos();
      renderOverview();
      fillHistorialAlumnos();
    });
  }

  // ============================================================
  // LIMPIEZA
  // ============================================================
  function renderLimpieza() {
    const list = document.getElementById('limpieza-list');
    const turnos = DB.state.limpieza
      .slice()
      .sort((a, b) => a.fecha.localeCompare(b.fecha));
    if (turnos.length === 0) {
      list.innerHTML = '<div class="empty" style="background:var(--surface); border:1px solid var(--line);">No hay turnos de limpieza asignados.</div>';
      return;
    }
    list.innerHTML = turnos.map((t, i) => {
      const al = DB.getAlumno(t.alumnoId);
      if (!al) return '';
      const hoy = todayStr();
      const pasado = t.fecha < hoy;
      const esHoy = t.fecha === hoy;
      return `<div class="list__item${esHoy ? ' list__item--unread' : ''}">
        <div class="list__item-num">${String(i + 1).padStart(2, '0')}</div>
        <div>
          <div class="list__item-title">${al.nombre}</div>
          <div class="list__item-meta">${UI.formatFecha(t.fecha)} · ${esHoy ? 'HOY' : pasado ? 'pasado' : 'próximo'}</div>
        </div>
        <div class="row-actions">
          ${t.completado ? '<span class="badge badge--success">Completado</span>' : ''}
          <button class="btn btn--small btn--ghost" data-act="check" data-id="${t.id}">${t.completado ? 'Deshacer' : 'Marcar hecho'}</button>
          <button class="btn btn--small btn--danger" data-act="del" data-id="${t.id}">Quitar</button>
        </div>
      </div>`;
    }).join('');

    list.querySelectorAll('button[data-act="del"]').forEach(b => {
      b.addEventListener('click', () => { DB.quitarLimpieza(b.dataset.id); renderLimpieza(); renderOverview(); UI.toast('Turno eliminado', { kind: 'success', label: 'Limpieza' }); });
    });
    list.querySelectorAll('button[data-act="check"]').forEach(b => {
      b.addEventListener('click', () => { DB.toggleLimpiezaCompletada(b.dataset.id); renderLimpieza(); });
    });
  }

  document.getElementById('asignar-limpieza-btn').addEventListener('click', () => {
    const alumnos = DB.listAlumnos({ soloActivos: true });
    if (!alumnos.length) {
      UI.toast('No hay alumnos activos para asignar', { kind: 'warning', label: 'Limpieza' });
      return;
    }
    const opts = alumnos.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('');
    const { close, body } = UI.openModal(`
      <div class="modal__label">03 / Limpieza</div>
      <div class="modal__title">Asignar turno</div>
      <div class="form" style="border:none; padding:0; background:transparent;">
        <div class="field"><label>Alumno</label><select id="f-al">${opts}</select></div>
        <div class="field"><label>Fecha</label><input id="f-fecha" type="date" value="${todayStr()}" /></div>
        <div class="row-actions" style="margin-top: 8px; justify-content: flex-end;">
          <button class="btn btn--ghost" id="cancel-btn">Cancelar</button>
          <button class="btn" id="save-btn">Asignar</button>
        </div>
      </div>
    `);
    body.querySelector('#cancel-btn').addEventListener('click', close);
    body.querySelector('#save-btn').addEventListener('click', () => {
      DB.asignarLimpieza(body.querySelector('#f-al').value, body.querySelector('#f-fecha').value);
      UI.toast('Turno asignado', { kind: 'success', label: 'Limpieza' });
      close();
      renderLimpieza();
      renderOverview();
    });
  });

  // ============================================================
  // NOTIFICACIONES
  // ============================================================
  function renderNotificaciones() {
    const list = document.getElementById('notif-list');
    const items = DB.listNotificaciones();
    if (items.length === 0) {
      list.innerHTML = '<div class="empty" style="background:var(--surface); border:1px solid var(--line);">Bandeja vacía. Todo en orden.</div>';
      updateNotifBadge();
      return;
    }
    list.innerHTML = items.map((n, i) => {
      const al = DB.getAlumno(n.alumnoId);
      return `<div class="list__item ${n.leida ? '' : 'list__item--danger'}" data-id="${n.id}">
        <div class="list__item-num">${String(i + 1).padStart(2, '0')}</div>
        <div>
          <div class="list__item-title">Retardo de ${al?.nombre || '—'}</div>
          <div class="list__item-meta">${n.mensaje}</div>
        </div>
        <div class="list__item-when">
          ${UI.formatFecha(n.fecha.slice(0,10))}<br>
          ${UI.formatHoraCorta(n.fecha)}
          ${n.leida ? '' : '<br><span class="badge badge--warning" style="margin-top:6px;">Nueva</span>'}
        </div>
      </div>`;
    }).join('');

    // mark as read on click
    list.querySelectorAll('.list__item').forEach(el => {
      el.addEventListener('click', () => {
        DB.marcarNotifLeida(el.dataset.id);
        renderNotificaciones();
      });
    });
    updateNotifBadge();
  }

  document.getElementById('leer-todas-btn').addEventListener('click', () => {
    DB.marcarTodasLeidas();
    renderNotificaciones();
    UI.toast('Bandeja al día', { kind: 'success', label: 'Notificaciones' });
  });

  function updateNotifBadge() {
    const count = DB.contadorNoLeidas();
    const badge = document.getElementById('notif-badge');
    if (count === 0) { badge.hidden = true; return; }
    badge.hidden = false;
    badge.textContent = count;
  }

  // ============================================================
  // HISTORIAL
  // ============================================================
  function fillHistorialAlumnos() {
    const sel = document.getElementById('historial-filtro-alumno');
    const current = sel.value;
    sel.innerHTML = '<option value="">Todos los alumnos</option>' + DB.listAlumnos().map(a =>
      `<option value="${a.id}">${a.nombre}</option>`).join('');
    sel.value = current;
  }

  function renderHistorial() {
    fillHistorialAlumnos();
    const filtroId = document.getElementById('historial-filtro-alumno').value;
    let asistencias = DB.state.asistencias.slice();
    if (filtroId) asistencias = asistencias.filter(a => a.alumnoId === filtroId);
    asistencias.sort((a, b) => b.fecha.localeCompare(a.fecha) || (b.entrada || '').localeCompare(a.entrada || ''));

    const tbody = document.getElementById('historial-tbody');
    if (asistencias.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty">Sin registros.</td></tr>';
      return;
    }
    tbody.innerHTML = asistencias.map(a => {
      const al = DB.getAlumno(a.alumnoId);
      let estado;
      if (a.retardo) estado = '<span class="badge badge--danger">Retardo</span>';
      else if (a.minutosTarde > 0) estado = '<span class="badge badge--warning">Tarde</span>';
      else estado = '<span class="badge badge--success">A tiempo</span>';
      return `<tr>
        <td class="mono">${UI.formatFecha(a.fecha)}</td>
        <td><strong>${al?.nombre || '—'}</strong></td>
        <td class="mono">${al?.horario.entrada || '—'} – ${al?.horario.salida || '—'}</td>
        <td class="mono">${UI.formatHora(a.entrada)}</td>
        <td class="mono">${a.salida ? UI.formatHora(a.salida) : '—'}</td>
        <td class="mono">${a.minutosTarde > 0 ? '+' + a.minutosTarde + ' min' : '—'}</td>
        <td>${estado}</td>
      </tr>`;
    }).join('');
  }

  document.getElementById('historial-filtro-alumno').addEventListener('change', renderHistorial);

  // Init
  renderOverview();
  updateNotifBadge();
})();
