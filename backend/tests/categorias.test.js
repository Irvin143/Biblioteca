import request from 'supertest';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import { Categoria, Libro } from '../src/models/index.js';

const NOMBRE = 'Categoría de Prueba';
const OLID = 'OL777777777W';
let biblio;
let alumno;

const entrar = async (rol, email, password) =>
  `Bearer ${(await request(app).post(`/api/auth/login/${rol}`).send({ email, password })).body.token}`;

const limpiar = async () => {
  await Libro.destroy({ where: { olid: OLID } });
  await Categoria.destroy({ where: { nombre: [NOMBRE, 'Renombrada'] } });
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

const crear = (token, nombre = NOMBRE) =>
  request(app).post('/api/categorias').set('Authorization', token).send({ nombre });

test('el alumno puede verlas pero no modificarlas', async () => {
  expect((await request(app).get('/api/categorias').set('Authorization', alumno)).status).toBe(200);
  expect((await crear(alumno)).status).toBe(403);
});

test('crea, filtra el catálogo, edita y borra sin perder el libro', async () => {
  const { body, status } = await crear(biblio);
  expect(status).toBe(201);
  expect((await crear(biblio, NOMBRE.toUpperCase())).status).toBe(409);

  const libro = await Libro.create({ olid: OLID, titulo: 'T', autores: 'A', categoriaId: body.id });
  const filtrado = await request(app)
    .get(`/api/libros?categoriaId=${body.id}`)
    .set('Authorization', alumno);
  expect(filtrado.body.total).toBe(1);
  expect(filtrado.body.libros[0].categoria.nombre).toBe(NOMBRE);

  const ruta = `/api/categorias/${body.id}`;
  const editada = await request(app).put(ruta).set('Authorization', biblio).send({ nombre: 'Renombrada' });
  expect(editada.body.nombre).toBe('Renombrada');
  expect((await request(app).delete(ruta).set('Authorization', biblio)).status).toBe(204);
  expect((await libro.reload()).categoriaId).toBeNull();
});
