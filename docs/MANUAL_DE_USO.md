# Manual de uso — Registro Caseta

Guía para el uso diario del sistema de registro de la **Caseta del Laboratorio de Electrónica** del Instituto Tecnológico de Los Mochis.

Dirigida a:

- **Profesor responsable** (Prof. Sócrates Lugo Zavala) — administrador.
- **Alumnos de servicio social** asignados a la caseta.

---

## 1. Cómo abrir el sistema

1. En la computadora de la caseta, abrir un navegador (Chrome, Firefox o Edge).
2. Ir a la dirección: **`http://localhost:8765`**
   - Si el servidor no está corriendo, desde una terminal:
     ```bash
     cd ~/Escritorio/registro_caseta/frontend
     python3 -m http.server 8765
     ```
3. Aparece la pantalla de inicio con dos opciones:
   - **01 / Administrador**
   - **02 / Alumno de servicio**

> **Recomendación:** dejar el navegador abierto en pantalla completa con la pantalla del alumno cargada. Así, cada alumno solo necesita colocar su huella para marcar.

---

## 2. Manual del administrador

### 2.1 Iniciar sesión

1. En la pantalla de inicio, clic en **Administrador**.
2. Ingresar la contraseña institucional.
   - Contraseña inicial: **`socrates2024`**
3. Clic en **Entrar →**.

Al iniciar sesión aparece el **Panel del administrador** con cinco secciones en la barra lateral izquierda:

| # | Sección | Para qué sirve |
|---|---------|----------------|
| 01 | Resumen | Vista del día actual: cuántos alumnos activos, asistencias marcadas, retardos y quién hace limpieza hoy. |
| 02 | Alumnos | Padrón completo. Dar de alta, editar o dar de baja alumnos. |
| 03 | Limpieza | Asignar y consultar los turnos de limpieza. |
| 04 | Notificaciones | Avisos automáticos cuando un alumno llega con retardo. |
| 05 | Historial | Bitácora completa de todas las asistencias registradas. |

### 2.2 Dar de alta a un alumno

1. Ir a **02 / Alumnos**.
2. Clic en **+ Dar de alta** (esquina superior derecha).
3. Llenar el formulario:
   - Nombre completo
   - Número de control
   - Carrera (lista desplegable)
   - Semestre
   - Contacto (teléfono o correo)
   - **Hora de entrada** y **hora de salida** asignadas
4. Clic en **Dar de alta**.

El alumno aparecerá en la lista como **Activo** y ya podrá marcar su asistencia.

### 2.3 Editar a un alumno

1. En el padrón, ubicar al alumno.
2. Clic en **Editar** al final de su fila.
3. Modificar los campos necesarios (por ejemplo, cambiar su horario).
4. Clic en **Guardar cambios**.

### 2.4 Dar de baja a un alumno

1. En el padrón, ubicar al alumno.
2. Clic en **Dar baja** al final de su fila.

El alumno queda registrado en el sistema (sus asistencias previas se conservan) pero **ya no puede marcar nuevas entradas**.

> Para reactivar a un alumno: desmarcar **"solo activos"** en la barra de búsqueda, ubicar al alumno con estado **Baja** y clic en **Reactivar**.

### 2.5 Asignar turnos de limpieza

1. Ir a **03 / Limpieza**.
2. Clic en **+ Asignar turno**.
3. Seleccionar al **alumno** y la **fecha** del turno.
4. Clic en **Asignar**.

El turno aparecerá en la lista, ordenado por fecha. El alumno asignado lo verá automáticamente en su panel.

Acciones disponibles sobre cada turno:

- **Marcar hecho** — registra que el turno fue cumplido.
- **Quitar** — elimina el turno (por ejemplo, si fue mal asignado).

### 2.6 Notificaciones de retardo

1. Ir a **04 / Notificaciones**.
2. La bandeja muestra los avisos generados automáticamente cuando un alumno marca entrada con **más de 15 minutos de retraso** respecto a su horario asignado.
3. Cada aviso indica:
   - Nombre del alumno
   - Minutos de retraso
   - Fecha y hora exactas
4. Clic en cualquier notificación la marca como leída.
5. Botón **Marcar todas como leídas** limpia la bandeja completa.

> El número rojo junto a **Notificaciones** en la barra lateral indica cuántos avisos están sin leer.

### 2.7 Consultar el historial

1. Ir a **05 / Historial**.
2. Por defecto se ven todas las asistencias de todos los alumnos, ordenadas por fecha (las más recientes arriba).
3. Para filtrar a un alumno específico, usar el menú **Todos los alumnos** en la esquina superior derecha.

Cada renglón muestra: fecha, alumno, horario asignado, hora real de entrada y salida, minutos de retraso si aplica y el estado final (A tiempo / Tarde / Retardo).

### 2.8 Cerrar sesión

En la parte inferior de la barra lateral, clic en **Cerrar sesión**.

---

## 3. Manual del alumno

### 3.1 Marcar tu entrada

1. En la pantalla de inicio, clic en **Alumno de servicio**.
2. En la lista, **selecciona tu nombre**.
3. Clic en **Continuar →**.
4. En la pantalla aparecerá:
   - La **hora actual** en grande.
   - Tu **horario asignado**.
   - Un **círculo con el ícono de huella** (lado derecho).
5. **Coloca tu huella** (clic en el círculo en la versión simulada).
6. El sistema confirma con un mensaje en la esquina superior derecha:
   - Verde — Entrada a tiempo.
   - Amarillo — Tarde, pero dentro de la tolerancia (≤ 15 min).
   - Rojo — Retardo (más de 15 min). El profesor recibe la notificación.

### 3.2 Marcar tu salida

1. Una vez marcada la entrada, el botón de huella cambia a **Salida**.
2. Cuando termines tu turno, vuelve a la pantalla del alumno y **coloca tu huella** otra vez.
3. Aparece el mensaje **Salida registrada. Hasta la próxima.**

A partir de ese momento ya no podrás marcar de nuevo en el día.

### 3.3 Consultar tu turno de limpieza

Justo debajo de la sección de marcaje aparece tu **próximo turno de limpieza** con:

- Fecha del turno (o **HOY** si es hoy).
- Cuántos turnos futuros tienes programados.

### 3.4 Consultar tu historial

En la parte inferior de tu panel se muestran tus últimas **30 asistencias** con:

- Fecha
- Hora exacta de entrada y de salida
- Minutos de retraso (si los hubo)
- Estado final del día

Sirve para verificar que tus marcajes quedaron correctamente registrados.

### 3.5 Cerrar sesión

Botón **Salir** arriba de la tabla de historial.

---

## 4. Reglas importantes

| Regla | Detalle |
|-------|---------|
| **Tolerancia** | 15 minutos sobre la hora de entrada asignada. |
| **Retardo** | Marcar después de los 15 minutos de tolerancia. Genera notificación automática al profesor. |
| **Marcaje doble** | No se permite. Una entrada y una salida por día. Intentar marcar dos veces muestra un aviso. |
| **Falta** | No marcar entrada en el día programado. Aparece en el historial como un día sin registro. |
| **Salida antes del horario** | Se registra con la hora real. El historial lo deja visible para el profesor. |
| **Huella intransferible** | Cada alumno usa su propia huella. En el modo simulación, no marcar por otro compañero. |

---

## 5. Preguntas frecuentes

**¿Qué pasa si me equivoco al marcar?**
Avísale al profesor. Desde el panel administrador se puede revisar y, si es necesario, corregir el registro.

**¿Y si el sistema se cierra accidentalmente?**
Los datos quedan guardados en la computadora de la caseta. Solo hay que volver a abrir el navegador en la dirección habitual.

**¿Puedo entrar al sistema desde mi celular?**
Sí, si tu celular está conectado a la misma red Wi-Fi que la computadora de la caseta. Sustituye `localhost` por la IP local de la computadora (por ejemplo: `http://192.168.1.50:8765`).

**¿Qué pasa si llego tarde por motivos justificados?**
El sistema registrará el retardo automáticamente. Habla directamente con el profesor para que lo registre en sus observaciones.

**¿Puedo cambiar mi horario?**
No directamente. Tienes que pedirle al profesor que lo actualice desde el padrón.

**¿Cómo se cambia la contraseña del administrador?**
Editar el archivo `frontend/js/storage.js`, campo `configuracion.adminPassword`, y guardar. La nueva contraseña aplica al recargar.

---

## 6. Soporte y reseteo

**Para reiniciar todos los datos** (en caso de hacer pruebas o necesitar un borrón y cuenta nueva):

1. Abrir la consola del navegador (`F12` → pestaña **Console**).
2. Escribir:
   ```js
   DB.reset();
   ```
3. Presionar Enter.

Esto borra todos los alumnos, asistencias, turnos y notificaciones y vuelve a sembrar los 3 alumnos de ejemplo.

**Para respaldar los datos** (antes de un cambio importante):

1. Abrir la consola (`F12` → **Console**).
2. Escribir:
   ```js
   copy(localStorage.getItem('registro_caseta_v1'));
   ```
3. Pegar el contenido en un archivo `.txt` y guardarlo.

**Para restaurar un respaldo:**

1. Abrir la consola.
2. Pegar:
   ```js
   localStorage.setItem('registro_caseta_v1', '<contenido del respaldo>');
   location.reload();
   ```

---

## 7. Contacto

**Profesor responsable:** Sócrates Lugo Zavala
**Lugar:** Laboratorio de Electrónica · Instituto Tecnológico de Los Mochis · TecNM
