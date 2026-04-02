// ─── server.js (NO modificar) ───────────────────────────────────
const express = require('express');
const { crearCita, cancelarCita, buscarCitasPaciente } = require('./citasService');
const app = express();
app.use(express.json());
app.post('/api/citas', (req, res) => {
  const { paciente, fecha, hora, medico } = req.body;
  const r = crearCita(paciente, fecha, hora, medico);
  if (!r.ok) return res.status(400).json({ error: r.error });
  res.status(201).json(r.cita);
});
app.delete('/api/citas/:id', (req, res) => {
  const r = cancelarCita(Number(req.params.id));
  if (!r.ok) return res.status(400).json({ error: r.error });
  res.json(r.cita);
});
app.get('/api/citas', (req, res) => {
  const r = buscarCitasPaciente(req.query.paciente || '');
  if (!r.ok) return res.status(400).json({ error: r.error });
  res.json(r.citas);
});
app.listen(3000, () => console.log('Servidor en http://localhost:3000'));