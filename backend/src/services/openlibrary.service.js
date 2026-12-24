// Único punto del sistema que habla con Open Library
import axios from 'axios';
import { setTimeout as esperar } from 'node:timers/promises';
import { Busqueda, Portada } from '../models/cache.model.js';
import { Libro } from '../models/index.js';
import AppError from '../utils/AppError.js';

const VIGENCIA_CACHE = 24 * 60 * 60 * 1000;
const PAUSA_ENTRE_PETICIONES = 350; // máximo 3 por segundo con User-Agent

export const cliente = axios.create({
  timeout: Number(process.env.OPENLIBRARY_TIMEOUT_MS) || 5000,
  headers: { 'User-Agent': process.env.OPENLIBRARY_USER_AGENT || 'BibliotecaEscolar/1.0' },
});

const BASE = process.env.OPENLIBRARY_BASE_URL || 'https://openlibrary.org';
const PORTADAS = 'https://covers.openlibrary.org';

let siguienteTurno = 0;
async function turno() {
  const ahora = Date.now();
  const inicio = Math.max(ahora, siguienteTurno);
  siguienteTurno = inicio + PAUSA_ENTRE_PETICIONES;
  if (inicio > ahora) await esperar(inicio - ahora);
}

// Reintenta solo fallos temporales: red, tiempo agotado, 429 y 5xx
async function pedir(url, opciones, intentos = 3) {
  for (let intento = 1; ; intento += 1) {
    await turno();
    try {
      return await cliente.get(url, opciones);
    } catch (error) {
      const status = error.response?.status;
      const temporal = !status || status === 429 || status >= 500;
      if (!temporal || intento >= intentos) throw error;
      await esperar(500 * 2 ** (intento - 1));
    }
  }
}

const normalizar = (doc, isbnBuscado) => ({
  olid: doc.key.replace('/works/', ''),
  titulo: doc.title.slice(0, 300),
  autores: (doc.author_name?.join(', ') || 'Autor desconocido').slice(0, 500),
  anioPublicacion: doc.first_publish_year ?? null,
  coverId: doc.cover_i ?? null,
  isbn: isbnBuscado ?? doc.isbn?.find((i) => /^\d{13}$/.test(i)) ?? null,
});

async function consultar(q) {
    const posibleIsbn = q.replace(/[-\s]/g, '').toUpperCase();
    const isbn = /^(\d{9}[\dX]|\d{13})$/.test(posibleIsbn) ? posibleIsbn : null;
    const clave = isbn ? `isbn:${isbn}` : `q:${q.toLowerCase()}`;

    const guardada = await Busqueda.findByPk(clave);
    if (guardada && Date.now() - guardada.guardadoEn < VIGENCIA_CACHE) return guardada.resultados;

    try {
        const { data } = await pedir(`${BASE}/search.json`, {
        params: {
            ...(isbn ? { isbn } : { q }),
            fields: 'key,title,author_name,first_publish_year,cover_i,isbn',
            limit: 20,
        },
        });
        const resultados = data.docs.filter((d) => d.key && d.title).map((d) => normalizar(d, isbn));
        await Busqueda.upsert({ clave, resultados, guardadoEn: new Date() });
        return resultados;
    } catch (error) {
        console.error('Open Library:', error.message);
        if (guardada) return guardada.resultados;
        throw new AppError(503, 'Open Library no responde. Inténtalo más tarde.');
    }
}

export async function buscar(q) {
    const resultados = await consultar(q);
    const registrados = await Libro.findAll({
        where: { olid: resultados.map((r) => r.olid) },
        attributes: ['olid'],
    });
    const olids = new Set(registrados.map((l) => l.olid));
    return resultados.map((r) => ({ ...r, registrado: olids.has(r.olid) }));
}

export async function obtenerPortada(coverId) {
    const guardada = await Portada.findByPk(coverId);
    if (guardada) return guardada.imagen;

    try {
        const { data } = await pedir(`${PORTADAS}/b/id/${coverId}-M.jpg`, {
        params: { default: false }, // sin portada responde 404
        responseType: 'arraybuffer',
        maxContentLength: 2 * 1024 * 1024,
        }, 2);
        const imagen = Buffer.from(data);
        await Portada.upsert({ coverId, imagen });
        return imagen;
    } catch {
        throw new AppError(404, 'Portada no disponible');
    }
}