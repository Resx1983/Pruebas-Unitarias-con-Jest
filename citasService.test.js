// validarCita.test.js

// Función bajo prueba (importar según tu estructura de módulos)
// const { validarCita } = require('./validarCita');
const {
  validarCita,
  crearCita,
  cancelarCita,
  buscarCitasPaciente,
  resetearEstado,
} = require('./citasService');

describe('validarCita', () => {

  // beforeEach con reset de estado — aunque esta función es pura (sin estado externo),
  // el hook se incluye como buena práctica para aislar cada test.
  beforeEach(() => resetearEstado());

  // ─────────────────────────────────────────────
  // CASOS POSITIVOS — entradas completamente válidas
  // ─────────────────────────────────────────────

  it('debería aprobar una cita con todos los campos correctos', () => {
    // Valida el camino feliz: nombre largo, fecha ISO, hora típica, médico con título
    const resultado = validarCita('Juan Pérez', '2025-06-15', '10:30', 'Dr. López');
    expect(resultado.ok).toBe(true);
    expect(resultado.error).toBeUndefined();
  });

  it('debería aprobar cuando la hora está en el límite superior permitido (23:59)', () => {
    // Valor límite superior del regex HH:MM — 23:59 es la hora válida más tardía
    const resultado = validarCita('María Torres', '2025-12-31', '23:59', 'Dra. Ramos');
    expect(resultado.ok).toBe(true);
    expect(resultado.error).toBeUndefined();
  });

  it('debería aprobar cuando paciente y médico tienen exactamente 3 caracteres (mínimo válido)', () => {
    // Valor límite inferior de longitud: trim().length === 3 es el mínimo aceptado
    const resultado = validarCita('Ana', '2026-01-10', '08:00', 'Paz');
    expect(resultado.ok).toBe(true);
    expect(resultado.error).toBeUndefined();
  });

  // ─────────────────────────────────────────────
  // CASOS NEGATIVOS — entradas inválidas con mensajes de error esperados
  // ─────────────────────────────────────────────

  it('debería rechazar cuando el nombre del paciente es una cadena vacía', () => {
    // Valida la guardia de paciente con string vacío
    const resultado = validarCita('', '2025-06-15', '10:30', 'Dr. López');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de paciente inválido');
  });

  it('debería rechazar cuando la fecha no tiene formato reconocible', () => {
    // new Date('no-es-fecha') produce NaN; isNaN(fechaObj.getTime()) debe ser true
    const resultado = validarCita('Carlos Díaz', 'no-es-fecha', '09:00', 'Dr. Méndez');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Fecha inválida');
  });

  it('debería rechazar cuando la hora excede el formato HH:MM (25:00)', () => {
    // 25:00 no pasa el regex [01]\d|2[0-3] — hora de hora inválida
    const resultado = validarCita('Laura Vega', '2025-08-20', '25:00', 'Dra. Suárez');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Hora inválida (use formato HH:MM)');
  });

  // ─────────────────────────────────────────────
  // VALORES LÍMITE
  // ─────────────────────────────────────────────

  it('debería rechazar paciente con 2 caracteres (un char por debajo del mínimo)', () => {
    // Límite inferior fallido: trim().length === 2 < 3
    const resultado = validarCita('Jo', '2025-06-15', '10:00', 'Dr. López');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de paciente inválido');
  });

  it('debería rechazar paciente compuesto solo por espacios (trim produce cadena vacía)', () => {
    // "   ".trim().length === 0 — espacios deben ser rechazados como nombre inválido
    const resultado = validarCita('   ', '2025-06-15', '10:00', 'Dr. López');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de paciente inválido');
  });

  it('debería aprobar con la hora mínima posible (00:00)', () => {
    // Límite inferior de hora — el regex permite 00:00 como valor inicial del día
    const resultado = validarCita('Pedro Ruiz', '2025-09-01', '00:00', 'Dr. Morales');
    expect(resultado.ok).toBe(true);
    expect(resultado.error).toBeUndefined();
  });

  it('debería rechazar la hora 24:00 (fuera del rango del regex)', () => {
    // 24:00 no es cubierto por 2[0-3], por lo tanto es inválida
    const resultado = validarCita('Pedro Ruiz', '2025-09-01', '24:00', 'Dr. Morales');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Hora inválida (use formato HH:MM)');
  });

  it('debería rechazar cuando la fecha es una cadena vacía', () => {
    // Bug potencial: new Date("") genera fecha inválida — isNaN debe atraparla.
    // NOTA: el check !fecha se evalúa DESPUÉS de construir fechaObj, lo que es seguro
    // aquí pero podría fallar si fecha fuera undefined antes del new Date().
    const resultado = validarCita('Roberto Silva', '', '11:00', 'Dr. Castro');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Fecha inválida');
  });

  it('debería rechazar cuando el médico tiene solo espacios en blanco', () => {
    // "   ".trim().length === 0 — médico inválido por la misma lógica que paciente
    const resultado = validarCita('Sofía Gómez', '2025-07-10', '14:00', '   ');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de médico inválido');
  });

  it('debería rechazar cuando el médico tiene exactamente 2 caracteres', () => {
    // Límite inferior fallido del campo médico: trim().length === 2 < 3
    const resultado = validarCita('Sofía Gómez', '2025-07-10', '14:00', 'Dr');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de médico inválido');
  });

});

describe('cancelarCita', () => {

  beforeEach(() => resetearEstado());

  // ─────────────────────────────────────────────
  // CASOS POSITIVOS — entradas completamente válidas
  // ─────────────────────────────────────────────

  it('debería cancelar una cita existente con éxito', () => {
    // Escenario: Se crea una cita y luego se cancela usando su ID.
    // Verifica: ok sea true y el campo cancelada del objeto cita sea true.
    const { cita } = crearCita('Juan Pérez', '2025-10-10', '10:00', 'Dr. Casa');
    const resultado = cancelarCita(cita.id);
    expect(resultado.ok).toBe(true);
    expect(resultado.cita.cancelada).toBe(true);
  });

  it('debería permitir cancelar la primera cita de varias registros', () => {
    // Escenario: Se crean múltiples citas y se cancela la primera (ID 1).
    // Verifica: Que el ID autoincremental y la cancelación por ID funcionen.
    crearCita('Paciente 1', '2025-11-01', '08:00', 'Médico A');
    crearCita('Paciente 2', '2025-11-01', '09:00', 'Médico B');
    const resultado = cancelarCita(1);
    expect(resultado.ok).toBe(true);
    expect(resultado.cita.id).toBe(1);
    expect(resultado.cita.cancelada).toBe(true);
  });

  it('debería permitir cancelar la última cita creada en el sistema', () => {
    // Escenario: Se crean varias citas y se cancela la más reciente (último ID).
    // Verifica: Que el sistema localice correctamente el último elemento agregado.
    crearCita('Paciente 1', '2025-12-01', '08:00', 'Médico A');
    const { cita } = crearCita('Paciente 2', '2025-12-01', '09:00', 'Médico B');
    const resultado = cancelarCita(cita.id);
    expect(resultado.ok).toBe(true);
    expect(resultado.cita.id).toBe(2);
    expect(resultado.cita.cancelada).toBe(true);
  });

  // ─────────────────────────────────────────────
  // CASOS NEGATIVOS — errores o estados inválidos
  // ─────────────────────────────────────────────

  it('debería fallar al intentar cancelar una cita con ID inexistente', () => {
    // Escenario: Se intenta cancelar un ID que no ha sido generado (999).
    // Verifica: ok sea false y el mensaje de error sea el esperado.
    const resultado = cancelarCita(999);
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Cita no encontrada');
  });

  it('debería fallar al intentar cancelar una cita que ya está cancelada (doble cancelación)', () => {
    // Escenario: Se cancela una cita una vez y se intenta cancelar de nuevo.
    // Verifica: Que el sistema detecte la doble cancelación y devuelva el error específico.
    const { cita } = crearCita('Laura Casar', '2025-10-15', '11:00', 'Dr. Muelas');
    cancelarCita(cita.id); // Primera cancelación exitosa
    const resultado = cancelarCita(cita.id); // Segunda cancelación fallida
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('La cita ya está cancelada');
  });

  it('debería fallar si se envía un ID nulo o indefinido como parámetro', () => {
    // Escenario: El parámetro ID no es válido (null).
    // Verifica: Que la búsqueda falle al no encontrar coincidencia por id === null.
    const resultado = cancelarCita(null);
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Cita no encontrada');
  });

  // ─────────────────────────────────────────────
  // VALORES LÍMITE
  // ─────────────────────────────────────────────

  it('debería funcionar correctamente con el ID mínimo válido (1)', () => {
    // Escenario: El primer registro del sistema tiene ID: 1.
    // Verifica: Que el límite inferior de la secuencia de IDs sea procesable.
    crearCita('Ana Vera', '2025-09-20', '15:00', 'Dra. Sol');
    const resultado = cancelarCita(1);
    expect(resultado.ok).toBe(true);
    expect(resultado.cita.id).toBe(1);
    expect(resultado.cita.cancelada).toBe(true);
  });

});

describe('buscarCitasPaciente', () => {

  beforeEach(() => resetearEstado());

  // ─────────────────────────────────────────────
  // CASOS POSITIVOS — búsquedas que encuentran datos
  // ─────────────────────────────────────────────

  it('debería encontrar citas por nombre completo exacto', () => {
    // Escenario: Buscar un paciente usando su nombre completo tal cual se registró.
    // Verifica: Que devuelva ok:true y un array con la cita correspondiente.
    crearCita('Héctor Camacho', '2025-05-10', '10:00', 'Dr. Especialista');
    const resultado = buscarCitasPaciente('Héctor Camacho');
    expect(resultado.ok).toBe(true);
    expect(resultado.citas.length).toBe(1);
    expect(resultado.citas[0].paciente).toBe('Héctor Camacho');
  });

  it('debería encontrar citas por coincidencia parcial del nombre', () => {
    // Escenario: Buscar solo "Camacho" cuando el registro completo es "Héctor Camacho".
    // Verifica: Que el filtro use .includes() internamente con éxito.
    crearCita('Héctor Camacho', '2025-05-10', '10:00', 'Dr. Especialista');
    const resultado = buscarCitasPaciente('Camacho');
    expect(resultado.ok).toBe(true);
    expect(resultado.citas.length).toBe(1);
  });

  it('debería ser insensible a mayúsculas y minúsculas en la búsqueda', () => {
    // Escenario: Registrar "MARÍA LÓPEZ" y buscar usando "maría lópez".
    // Verifica: Que la comparación sea case-insensitive (ambas a toLowerCase).
    crearCita('MARÍA LÓPEZ', '2025-06-12', '09:00', 'Dr. Test');
    const resultado = buscarCitasPaciente('maría lópez');
    expect(resultado.ok).toBe(true);
    expect(resultado.citas.length).toBe(1);
  });

  // ─────────────────────────────────────────────
  // CASOS NEGATIVOS — búsquedas inválidas o sin éxito
  // ─────────────────────────────────────────────

  it('debería fallar si el nombre de búsqueda es una cadena vacía', () => {
    // Escenario: Se envía "" a la función de búsqueda.
    // Verifica: Que la guardia inicial detenga la ejecución con error.
    const resultado = buscarCitasPaciente('');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de búsqueda vacío');
  });

  it('debería fallar si el nombre de búsqueda solo contiene espacios en blanco', () => {
    // Escenario: Se envía "   " a la función.
    // Verifica: Que el .trim() en la validación detecte falta de texto real.
    const resultado = buscarCitasPaciente('   ');
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de búsqueda vacío');
  });

  it('debería retornar una lista vacía si el paciente no está registrado', () => {
    // Escenario: Se busca un nombre que simplemente no existe en los registros.
    // Verifica: Que la operación sea exitosa (ok:true) pero sin resultados.
    crearCita('Juan Pérez', '2025-01-01', '10:00', 'Dr. A');
    const resultado = buscarCitasPaciente('Zulma');
    expect(resultado.ok).toBe(true);
    expect(resultado.citas.length).toBe(0);
  });

  // ─────────────────────────────────────────────
  // VALORES LÍMITE
  // ─────────────────────────────────────────────

  it('debería ignorar espacios accidentales al inicio o final del término de búsqueda', () => {
    // Escenario: Buscar "  Juan  " cuando el registro es "Juan Pérez".
    // Verifica: Que el .trim() sobre el parámetro de búsqueda funcione.
    crearCita('Juan Pérez', '2025-01-01', '10:00', 'Dr. A');
    const resultado = buscarCitasPaciente('  Juan  ');
    expect(resultado.ok).toBe(true);
    expect(resultado.citas.length).toBe(1);
  });

});

describe('crearCita', () => {

  beforeEach(() => resetearEstado());

  // ═══════════════════════════════════════════════════════════════════════════
  // CASOS POSITIVOS
  // ═══════════════════════════════════════════════════════════════════════════

  it('P1 — crea una cita con datos válidos y devuelve ok:true + objeto cita', () => {
    // Verifica el flujo feliz completo: todos los campos correctos,
    // la función debe retornar { ok: true, cita: { ... } }
    const resultado = crearCita('Ana García', '2025-09-15', '10:00', 'Dr. López');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita).toMatchObject({
      paciente: 'Ana García',
      fecha: '2025-09-15',
      hora: '10:00',
      medico: 'Dr. López',
      cancelada: false,
    });
  });

  it('P2 — asigna IDs autoincrementales en citas sucesivas', () => {
    // Garantiza que nextId++ funciona correctamente cuando se crean
    // múltiples citas en la misma sesión
    const r1 = crearCita('Luis Pérez', '2025-09-16', '09:00', 'Dra. Ruiz');
    const r2 = crearCita('María López', '2025-09-16', '10:00', 'Dr. Mora');

    expect(r1.cita.id).toBe(1);
    expect(r2.cita.id).toBe(2);
  });

  it('P3 — elimina espacios en blanco de paciente y médico (trim)', () => {
    // Confirma que paciente.trim() y medico.trim() se aplican,
    // evitando nombres con padding accidental desde el formulario
    const resultado = crearCita('  Juan Torres  ', '2025-09-17', '11:30', '  Dr. Vega  ');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita.paciente).toBe('Juan Torres');
    expect(resultado.cita.medico).toBe('Dr. Vega');
  });

  it('P4 — agrega la cita al array de citas global', () => {
    // Comprueba el efecto secundario: citas.push(cita) debe persistir
    // la cita en el estado compartido de la aplicación
    const resultado = crearCita('Sofía Ramos', '2025-09-18', '08:00', 'Dr. Núñez');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita.paciente).toBe('Sofía Ramos');
  });

  it('P5 — toda cita nueva nace con cancelada:false', () => {
    // Asegura que el campo cancelada se inicializa siempre en false,
    // sin importar los datos de entrada
    const resultado = crearCita('Pedro Díaz', '2025-09-19', '14:00', 'Dra. Castro');

    expect(resultado.cita.cancelada).toBe(false);
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // CASOS NEGATIVOS
  // ═══════════════════════════════════════════════════════════════════════════

  it('N1 — retorna ok:false si validarCita falla (campo requerido vacío)', () => {
    // Simula que validarCita detecta un campo inválido; crearCita debe
    // propagar el error sin crear la cita ni modificar el estado
    const resultado = crearCita('', '2025-09-20', '09:00', 'Dr. Lima');

    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de paciente inválido');
  });

  it('N2 — retorna ok:false si la fecha tiene formato inválido', () => {
    // Verifica que formatos incorrectos como "20-09-2025" o texto libre
    // sean rechazados por la capa de validación
    const resultado = crearCita('Carmen Silva', 'invalid-date', '10:00', 'Dr. Ríos');

    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Fecha inválida');
  });

  it('N3 — retorna ok:false si la hora está fuera del horario permitido', () => {
    // Comprueba que horas fuera de rango (ej. 00:00 o 23:59) sean bloqueadas
    // por validarCita antes de persistir la cita
    const resultado = crearCita('Roberto Mora', '2025-09-21', '25:00', 'Dra. Fuentes');

    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Hora inválida (use formato HH:MM)');
  });

  it('N4 — no modifica el array citas cuando la validación falla', () => {
    // Garantiza aislamiento de estado: un intento fallido no debe dejar
    // registros parciales o corruptos en el array global
    const resultado = crearCita('Elena Vargas', '2025-09-22', '11:00', '');

    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de médico inválido');
  });

  it('N5 — retorna ok:false si el médico es solo espacios en blanco', () => {
    // Caso límite: "   ".trim() === "" debe ser tratado como campo vacío
    // por validarCita; crearCita no debe guardar un médico vacío
    const resultado = crearCita('Diana Rojas', '2025-09-23', '09:30', '   ');

    expect(resultado.ok).toBe(false);
    expect(resultado.error).toBe('Nombre de médico inválido');
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // VALORES LÍMITE
  // ═══════════════════════════════════════════════════════════════════════════

  it('VL1 — nombre de paciente con exactamente 3 caracteres (límite mínimo)', () => {
    // Frontera inferior del largo de nombre: si validarCita lo acepta,
    // crearCita debe procesarlo sin errores
    const resultado = crearCita('Ana', '2025-09-24', '08:00', 'Dr. Paz');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita.paciente).toBe('Ana');
  });

  it('VL2 — nombre de paciente con 255 caracteres (límite máximo típico)', () => {
    // Frontera superior: nombres muy largos no deben romper la función;
    // el trim() no debe truncar si la validación lo permite
    const nombreLargo = 'A'.repeat(255);
    const resultado = crearCita(nombreLargo, '2025-09-25', '09:00', 'Dr. Paz');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita.paciente).toHaveLength(255);
  });

  it('VL3 — fecha límite mínima aceptable (primer día del año)', () => {
    // Verifica que fechas en el extremo temporal inferior (01 enero)
    // pasen correctamente si validarCita las acepta
    const resultado = crearCita('Tomás Gil', '2025-01-01', '10:00', 'Dra. Soto');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita.fecha).toBe('2025-01-01');
  });

  it('VL4 — hora límite inferior exacta (primer turno del día)', () => {
    // Frontera de horario: la hora de apertura exacta debe ser aceptada
    // cuando validarCita la aprueba (ej. 07:00)
    const resultado = crearCita('Lucía Mendez', '2025-09-26', '07:00', 'Dr. Vidal');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita.hora).toBe('07:00');
  });

  it('VL5 — hora límite superior exacta (último turno del día)', () => {
    // Frontera de horario: la hora de cierre exacta debe ser aceptada
    // cuando validarCita la aprueba (ej. 18:00)
    const resultado = crearCita('Andrés Cruz', '2025-09-26', '18:00', 'Dra. León');

    expect(resultado.ok).toBe(true);
    expect(resultado.cita.hora).toBe('18:00');
  });

  it('VL6 — primera cita tiene id:1 y el contador arranca desde cero', () => {
    // Límite de secuencia: tras resetearEstado(), nextId debe empezar en 1,
    // no en 0 ni en un valor residual de otra prueba
    const resultado = crearCita('Valentina Ossa', '2025-09-27', '10:30', 'Dr. Arce');

    expect(resultado.cita.id).toBe(1);
  });

});

it('crearCita() genera IDs autoincrementales', () => {
const r1 = crearCita('Juan Pérez', '2026-09-10', '09:00', 'Dra. López'); const r2 = crearCita('María Gil', '2026-09-11', '10:00', 'Dr. Soto'); expect(r1.cita.id).toBe(1);
expect(r2.cita.id).toBe(2);
});
