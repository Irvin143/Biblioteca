import request from 'supertest';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import { Ejemplar, Libro, Prestamo } from '../src/models/index.js';
import { fecha } from '../src/utils/fechas.js';

const OLID = 'OL888888888W';
let alumno;
let biblio;
let libro;
let alumnoId;

const entrar = async (rol, email, password) => {
  const res = await request(app).post(`/api/auth/login/${rol}`).send({ email, password });
  return { token: `Bearer ${res.body.token}`, id: res.body.usuario.id };
};

const limpiar = async () => {
  const anterior = await Libro.findOne({ where: { olid: OLID }, include: 'ejemplares' });
  if (!anterior) return;
  const ids = anterior.ejemplares.map((e) => e.id);
  await Prestamo.destroy({ where: { ejemplarId: ids } });
  await Ejemplar.destroy({ where: { id: ids } });
  await anterior.destroy();
};

beforeAll(async () => {
  await limpiar();
  libro = await Libro.create({ olid: OLID, titulo: 'Libro de prueba', autores: 'A' });
  await Ejemplar.create({ libroId: libro.id, codigoInventario: `${OLID}-1` });
  ({ token: alumno, id: alumnoId } = await entrar('alumno', 'diego@escuela.edu', 'Alumno123!'));
  ({ token: biblio } = await entrar('bibliotecario', 'laura@escuela.edu', 'Biblio123!'));
});
afterAll(async () => {
  await limpiar();
  await sequelize.close();
});

const prestar = (token, fechaLimite = fecha(7)) =>
  request(app)
    .post('/api/prestamos')
    .set('Authorization', token)
    .send({ libroId: libro.id, alumnoId, fechaLimite });

describe('préstamos', () => {
  test('presta, impide prestar sin copias y devuelve una sola vez', async () => {
    const res = await prestar(biblio);
    expect(res.status).toBe(201);
    expect(res.body.estado).toBe('activo');
    expect((await prestar(biblio)).status).toBe(409);

    const devolver = () =>
      request(app).post(`/api/prestamos/${res.body.id}/devolucion`).set('Authorization', biblio);
    expect((await devolver()).body.estado).toBe('devuelto');
    expect((await devolver()).status).toBe(409);
    expect((await prestar(biblio)).status).toBe(201);
  });

  test('rechaza fechas pasadas y a los alumnos', async () => {
    expect((await prestar(biblio, fecha(-1))).status).toBe(400);
    expect((await prestar(alumno)).status).toBe(403);
    expect((await request(app).get('/api/prestamos').set('Authorization', alumno)).status).toBe(403);
  });

  test('lista los vencidos', async () => {
    const res = await request(app).get('/api/prestamos?estado=vencido').set('Authorization', biblio);
    expect(res.body.prestamos.every((p) => p.estado === 'vencido')).toBe(true);
    expect(res.body.total).toBeGreaterThan(0);
  });

  test('busca por alumno o por libro', async () => {
    const buscar = async (q) =>
      (await request(app).get('/api/prestamos').query({ q }).set('Authorization', biblio)).body;

    const porLibro = await buscar('de prueba');
    expect(porLibro.total).toBeGreaterThan(0);
    expect(porLibro.prestamos.every((p) => p.libro === 'Libro de prueba')).toBe(true);
    expect((await buscar('diego')).prestamos.every((p) => p.alumno === 'Diego Hernández')).toBe(true);
    expect((await buscar('%')).total).toBe(0);
    // Sin acentos también encuentra
    expect((await buscar('hernandez')).total).toBeGreaterThan(0);
    expect((await buscar('paramo')).total).toBeGreaterThan(0);
  });

  test('exporta a CSV solo para el bibliotecario', async () => {
    const res = await request(app).get('/api/prestamos/exportar').set('Authorization', biblio);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('"Alumno","Libro","Fecha de préstamo"');
    expect(res.text).toContain('"Libro de prueba"');
    expect((await request(app).get('/api/prestamos/exportar').set('Authorization', alumno)).status).toBe(403);
  });

  test('el alumno solo ve los suyos', async () => {
    const res = await request(app).get('/api/mis-prestamos').set('Authorization', alumno);
    expect(res.status).toBe(200);
    expect(res.body.every((p) => p.alumno === 'Diego Hernández')).toBe(true);
  });
});