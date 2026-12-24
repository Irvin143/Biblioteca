import request from 'supertest';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import Usuario from '../src/models/usuario.model.js';

const EMAIL = 'prueba@escuela.edu';
let token;

beforeAll(async () => {
  await Usuario.destroy({ where: { email: EMAIL } });
  const res = await request(app)
    .post('/api/auth/login/bibliotecario')
    .send({ email: 'laura@escuela.edu', password: 'Biblio123!' });
  token = `Bearer ${res.body.token}`;
});
afterAll(async () => {
  await Usuario.destroy({ where: { email: EMAIL } });
  await sequelize.close();
});

test('registra un alumno, rechaza el correo repetido y puede entrar', async () => {
  const datos = { nombre: 'Prueba', email: EMAIL, password: 'Secreta123' };
  const crear = () => request(app).post('/api/alumnos').set('Authorization', token).send(datos);

  const res = await crear();
  expect(res.status).toBe(201);
  expect(res.body).not.toHaveProperty('passwordHash');
  expect((await crear()).status).toBe(409);
  expect((await request(app).post('/api/auth/login/alumno').send(datos)).status).toBe(200);

  const edicion = await request(app)
    .put(`/api/alumnos/${res.body.id}`)
    .set('Authorization', token)
    .send({ nombre: 'Editado', email: EMAIL });
  expect(edicion.body.nombre).toBe('Editado');
});