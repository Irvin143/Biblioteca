import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import { permitir } from '../src/middlewares/auth.js';

const ALUMNO = { email: 'ana@escuela.edu', password: 'Alumno123!' };
const login = (rol, datos) => request(app).post(`/api/auth/login/${rol}`).send(datos);
const perfil = (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

afterAll(() => sequelize.close());

describe('autenticación', () => {
  test('entrega token y datos sin el hash', async () => {
    const res = await login('alumno', ALUMNO);
    expect(res.status).toBe(200);
    expect(res.body.usuario).toEqual({ id: expect.any(Number), nombre: 'Ana Torres', rol: 'alumno' });
    expect((await perfil(res.body.token)).status).toBe(200);
  });

  test('el bibliotecario entra por su propio acceso', async () => {
    const res = await login('bibliotecario', { email: 'laura@escuela.edu', password: 'Biblio123!' });
    expect(res.status).toBe(200);
  });

  test.each([
    ['contraseña incorrecta', 'alumno', { ...ALUMNO, password: 'mala' }],
    ['rol equivocado', 'bibliotecario', ALUMNO],
    ['correo inexistente', 'alumno', { ...ALUMNO, email: 'no@escuela.edu' }],
  ])('rechaza %s con 401', async (_, rol, datos) => {
    expect((await login(rol, datos)).status).toBe(401);
  });

  test('valida los datos y el rol de la URL', async () => {
    expect((await login('alumno', { email: 'x', password: 'y' })).status).toBe(400);
    expect((await login('director', ALUMNO)).status).toBe(404);
  });

  test('rechaza peticiones sin token o con token falso', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await perfil('falso')).status).toBe(401);
  });

  test('el logout invalida el token', async () => {
    const { token } = (await login('alumno', ALUMNO)).body;
    const salida = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${token}`);
    expect(salida.status).toBe(204);
    expect((await perfil(token)).status).toBe(401);
  });

  test('permitir bloquea un rol no autorizado', () => {
    const next = jest.fn();
    expect(() => permitir('bibliotecario')({ usuario: { rol: 'alumno' } }, {}, next)).toThrow(
      'No tienes permiso',
    );
    expect(next).not.toHaveBeenCalled();
  });
});
