# Registro Caseta — Laboratorio de Electrónica

Sistema web para gestionar el acceso a la **caseta de electrónica** del Laboratorio de Electrónica del **Instituto Tecnológico de Los Mochis**. Controla altas y bajas de alumnos de servicio social, registra horas de entrada/salida mediante huella digital y administra el rol de limpieza.

## Contexto

La caseta es operada por alumnos de servicio social bajo la supervisión del **Prof. Sócrates Lugo Zavala**. El sistema sustituye el registro manual por uno digital con verificación biométrica y notificaciones automáticas por retardo.

## Roles

### Administrador (Prof. Sócrates Lugo Zavala)

- Dar de alta y baja a alumnos de servicio social.
- Asignar horario de entrada y salida a cada alumno.
- Asignar el rol de limpieza (turnos rotativos entre los alumnos activos).
- Consultar el historial de asistencias, retardos y faltas.
- Recibir notificaciones cuando un alumno excede los **15 minutos de tolerancia** sobre su hora asignada de entrada.

### Alumno de servicio social

- Iniciar sesión / identificarse en la caseta.
- Registrar **hora de llegada** y **hora de salida** mediante **huella digital**.
  - Mientras se integra el sensor biométrico, la huella se simula con un botón en la interfaz.
- Consultar su horario asignado, sus turnos de limpieza y su historial personal.

## Funcionalidades principales

| Módulo | Descripción |
|---|---|
| Altas/bajas | El administrador registra al alumno con sus datos (nombre, número de control, carrera, semestre, contacto). |
| Asignación de horario | Cada alumno tiene una hora fija de entrada y salida definida por el administrador. |
| Registro de asistencia | Marcado de entrada y salida por huella (o botón en modo simulación). Se almacena timestamp exacto. |
| Tolerancia de 15 min | Si el alumno marca entrada más de 15 minutos después de su hora asignada, se genera una notificación automática al administrador. |
| Rol de limpieza | Asignación de turnos de limpieza por parte del administrador, visible para cada alumno. |
| Historial | Reporte de asistencias, retardos, faltas y turnos de limpieza por alumno y por periodo. |

## Reglas de negocio

- **Tolerancia de entrada:** 15 minutos sobre la hora asignada. Pasado ese umbral, se marca como **retardo** y se notifica al administrador.
- **Falta:** ausencia total de registro de entrada en el día programado.
- **Salida temprana:** registrar salida antes de la hora asignada se marca para revisión del administrador.
- **Huella digital:** identificador único e intransferible. En modo simulación, el botón actúa como huella válida del usuario que tenga la sesión iniciada.

## Estructura del proyecto

```
registro_caseta/
├── README.md
└── frontend/
    ├── index.html          # Selección de rol (admin / alumno)
    ├── admin.html          # Panel del administrador
    ├── alumno.html         # Marcaje + panel personal del alumno
    ├── css/
    │   └── styles.css      # Sistema de diseño (paper + ink + amber)
    ├── js/
    │   ├── storage.js      # Capa de datos (localStorage)
    │   ├── ui.js           # Reloj, toasts, modal, formatters
    │   ├── admin.js        # Lógica del panel admin
    │   └── alumno.js       # Lógica del panel del alumno
    └── img/
        ├── logo-itlm.png   # Escudo Instituto Tecnológico de Los Mochis
        └── logo-tecnm.svg  # Logo Tecnológico Nacional de México
```

## Stack tecnológico (versión actual)

- **Frontend:** HTML + CSS + JavaScript vanilla. No requiere build.
- **Persistencia:** `localStorage` del navegador (suficiente para MVP / kiosko).
- **Tipografía:** Fraunces (display), IBM Plex Sans (body), IBM Plex Mono (datos), vía Google Fonts.
- **Sensor de huella:** simulado con un botón. La integración real (lector óptico USB/Serial) sustituirá el `click` por el evento del SDK del lector.

Cuando se requiera multi-dispositivo o reporting en servidor, se puede migrar `storage.js` a una API REST sin tocar el resto del código.

## Cómo ejecutarlo

Desde la raíz del proyecto:

```bash
cd frontend
python3 -m http.server 8765
```

Abrir en el navegador: <http://localhost:8765>

> Acceso administrador inicial: contraseña `socrates2024` (cambiable desde `js/storage.js`, campo `configuracion.adminPassword`).
> Se incluyen 3 alumnos de ejemplo precargados para probar el flujo.

## Documentación

- [Manual de uso](docs/MANUAL_DE_USO.md) — guía paso a paso para administrador y alumnos.

## Estado del proyecto

MVP funcional. Próximos pasos sugeridos:

1. Integrar el sensor biométrico real (sustituir el botón de huella).
2. Backend opcional (Flask/Express + SQLite) para multi-dispositivo y respaldo.
3. Envío de notificaciones por correo o WhatsApp al administrador.
4. Reportes en PDF por periodo.

## Autor

Proyecto desarrollado para el Laboratorio de Electrónica del Instituto Tecnológico de Los Mochis.

Supervisor: **Prof. Sócrates Lugo Zavala**.
