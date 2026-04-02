// ─── citasService.js (NO modificar) ─────────────────────────────
const citas = [];
let nextId = 1;
function validarCita(paciente, fecha, hora, medico) {
  if (!paciente || paciente.trim().length < 3)
    return { ok: false, error: 'Nombre de paciente inválido' };
  const fechaObj = new Date(fecha);
  if (!fecha || isNaN(fechaObj.getTime()))
    return { ok: false, error: 'Fecha inválida' };
  if (!hora || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora))
    return { ok: false, error: 'Hora inválida (use formato HH:MM)' };
  if (!medico || medico.trim().length < 3)
    return { ok: false, error: 'Nombre de médico inválido' };
  return { ok: true };
}

function crearCita(paciente, fecha, hora, medico) {
  const val = validarCita(paciente, fecha, hora, medico);
  if (!val.ok) return val;
  const cita = {
    id: nextId++, paciente: paciente.trim(),
    fecha, hora, medico: medico.trim(), cancelada: false
  };
  citas.push(cita);
  return { ok: true, cita };
}

function cancelarCita(id) {
  const cita = citas.find(c => c.id === id);
  if (!cita) return { ok: false, error: 'Cita no encontrada' };
  if (cita.cancelada) return { ok: false, error: 'La cita ya está cancelada' };
  cita.cancelada = true;
  return { ok: true, cita };
}

function buscarCitasPaciente(nombre) {
  if (!nombre || nombre.trim() === '')
    return { ok: false, error: 'Nombre de búsqueda vacío' };
  const resultado = citas.filter(
    c => c.paciente.toLowerCase().includes(nombre.toLowerCase().trim())
  );
  return { ok: true, citas: resultado };
}

function resetearEstado() { citas.length = 0; nextId = 1; }
module.exports = {
  validarCita, crearCita, cancelarCita,
  buscarCitasPaciente, resetearEstado
};