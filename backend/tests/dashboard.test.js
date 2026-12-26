import request from 'supertest';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import { Ejemplar, Libro, Prestamo, Usuario } from '../src/models/index.js';
import { fecha } from '../src/utils/fechas.js';

const OLID = 'OL666666666W';
let biblio;
let alumno;

const entrar = async (rol, email, password) =>
  `Bearer ${(await request(app).post(`/api/auth/login/${rol}`).send({ email, password })).body.token}`;

const limpiar = async () => {
  const libro = await Libro.findOne({ where: { olid: OLID } });
  if (!libro) return;
  const ejemplares = await Ejemplar.findAll({ where: { libroId: libro.id } });
  await Prestamo.destroy({ where: { ejemplarId: ejemplares.map((e) => e.id) } });
  await Ejemplar.destroy({ where: { libroId: libro.id } });
  await libro.destroy();
};

beforeAll(async () => {
  await limpiar();
  biblio = await entrar('bibliotecario', 'laura@escuela.edu', 'Biblio123!');
  alumno = await entrar('alumno', 'ana@escuela.edu', 'Alumno123!');
});
afterAll(async () => {
  await limpiar();
  await sequelize.close();
});

const ver = (token) => request(app).get('/api/dashboard').set('Authorization', token);

test('solo el bibliotecario puede verlo', async () => {
  expect((await request(app).get('/api/dashboard')).status).toBe(401);
  expect((await ver(alumno)).status).toBe(403);
});

test('cuenta los préstamos vencidos y los del mes', async () => {
  const antes = (await ver(biblio)).body;
  expect(antes.porMes).toHaveLength(6);

  const libro = await Libro.create({ olid: OLID, titulo: 'T', autores: 'A' });
  const ejemplar = await Ejemplar.create({ libroId: libro.id, codigoInventario: OLID, estado: 'prestado' });
  const { id } = await Usuario.findOne({ where: { email: 'ana@escuela.edu' } });
  await Prestamo.create({ ejemplarId: ejemplar.id, alumnoId: id, fechaPrestamo: fecha(), fechaLimite: fecha(-1) });

  const despues = (await ver(biblio)).body;
  expect(despues.totales.libros).toBe(antes.totales.libros + 1);
  expect(despues.totales.activos).toBe(antes.totales.activos + 1);
  expect(despues.totales.vencidos).toBe(antes.totales.vencidos + 1);
  expect(despues.porMes[5].prestamos).toBe(antes.porMes[5].prestamos + 1);
});
