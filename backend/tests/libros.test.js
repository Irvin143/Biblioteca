import request from 'supertest';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';

let alumno;
let biblio;

const entrar = async (rol, email, password) => {
  const res = await request(app).post(`/api/auth/login/${rol}`).send({ email, password });
  return `Bearer ${res.body.token}`;
};

beforeAll(async () => {
  alumno = await entrar('alumno', 'luis@escuela.edu', 'Alumno123!');
  biblio = await entrar('bibliotecario', 'carlos@escuela.edu', 'Biblio123!');
});
afterAll(() => sequelize.close());

const get = (url, token = alumno) => request(app).get(url).set('Authorization', token);

describe('catálogo', () => {
  test('lista con disponibilidad y busca por autor', async () => {
    const res = await get('/api/libros?q=rulfo');
    expect(res.status).toBe(200);
    expect(res.body.libros[0]).toMatchObject({ titulo: 'Pedro Páramo', total: expect.any(Number) });
  });

  test('exige sesión y valida la página', async () => {
    expect((await request(app).get('/api/libros')).status).toBe(401);
    expect((await get('/api/libros?pagina=0')).status).toBe(400);
    expect((await get('/api/libros/abc')).status).toBe(404);
  });

  test('el alumno no puede modificar nada', async () => {
    const intentos = [
      request(app).put('/api/libros/1'),
      request(app).post('/api/libros/1/ejemplares'),
      request(app).patch('/api/ejemplares/1'),
    ];
    for (const intento of intentos) {
      expect((await intento.set('Authorization', alumno)).status).toBe(403);
    }
  });

  test('el bibliotecario agrega un ejemplar y lo da de baja', async () => {
    const libro = (await get('/api/libros?q=odisea')).body.libros[0];
    const nuevo = await request(app)
      .post(`/api/libros/${libro.id}/ejemplares`)
      .set('Authorization', biblio);
    expect(nuevo.status).toBe(201);

    const baja = await request(app)
      .patch(`/api/ejemplares/${nuevo.body.id}`)
      .set('Authorization', biblio)
      .send({ estado: 'baja' });
    expect(baja.body.estado).toBe('baja');
  });

  test('no permite marcar "prestado" a mano', async () => {
    const res = await request(app)
      .patch('/api/ejemplares/1')
      .set('Authorization', biblio)
      .send({ estado: 'prestado' });
    expect(res.status).toBe(400);
  });
});
test('busca sin importar acentos ni mayúsculas', async () => {
  const res = await get('/api/libros?q=PARAMO');
  expect(res.body.libros.map((l) => l.titulo)).toContain('Pedro Páramo');
});
