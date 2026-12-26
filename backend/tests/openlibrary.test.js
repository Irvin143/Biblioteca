import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import { Busqueda, Portada } from '../src/models/cache.model.js';
import { Ejemplar, Libro } from '../src/models/index.js';
import { cliente } from '../src/services/openlibrary.service.js';

const OLID = 'OL999999999W';
let token;

const limpiar = async () => {
  const libro = await Libro.findOne({ where: { olid: OLID } });
  if (libro) {
    await Ejemplar.destroy({ where: { libroId: libro.id } });
    await libro.destroy();
  }
  await Busqueda.destroy({ where: {} });
  await Portada.destroy({ where: {} });
};

beforeAll(async () => {
  await limpiar();
  const res = await request(app)
    .post('/api/auth/login/bibliotecario')
    .send({ email: 'carlos@escuela.edu', password: 'Biblio123!' });
  token = `Bearer ${res.body.token}`;
});
afterEach(() => jest.restoreAllMocks());
afterAll(async () => {
  await limpiar();
  await sequelize.close();
});

// Nunca se llama a la API real
const simular = () =>
  jest.spyOn(cliente, 'get').mockResolvedValue({
    data: { docs: [{ key: `/works/${OLID}`, title: 'Libro simulado', author_name: ['A'], cover_i: 5 }] },
  });
const buscar = (q) => request(app).get('/api/openlibrary/buscar').query({ q }).set('Authorization', token);

test('busca, guarda en caché y no repite la petición', async () => {
  const get = simular();
  expect((await buscar('simulado')).body[0]).toMatchObject({ olid: OLID, registrado: false });
  await buscar('simulado');
  expect(get).toHaveBeenCalledTimes(1);
});

test('reintenta y responde 503 si Open Library está caída', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const get = jest.spyOn(cliente, 'get').mockRejectedValue(new Error('timeout'));
  const res = await buscar('sin conexion');
  expect(res.status).toBe(503);
  expect(res.body.error).toMatch('Open Library no responde');
  expect(get).toHaveBeenCalledTimes(3);
  expect((await request(app).get('/api/libros').set('Authorization', token)).status).toBe(200);
});

test('registra un libro con sus copias y rechaza duplicados', async () => {
  const datos = {
    olid: OLID, titulo: 'Libro simulado', autores: 'A',
    anioPublicacion: null, isbn: null, coverId: 5, copias: 2,
  };
  const registrar = () => request(app).post('/api/libros').set('Authorization', token).send(datos);
  const res = await registrar();
  expect(res.status).toBe(201);
  expect(res.body).toMatchObject({ total: 2, portadaUrl: '/api/portadas/5' });
  expect((await registrar()).status).toBe(409);
});

test('sirve la portada y la conserva en la base', async () => {
  const get = jest.spyOn(cliente, 'get').mockResolvedValue({ data: Buffer.from('imagen') });
  expect((await request(app).get('/api/portadas/5')).status).toBe(200);
  expect((await request(app).get('/api/portadas/5')).status).toBe(200);
  expect(get).toHaveBeenCalledTimes(1);
});