import dotenv from 'dotenv';

dotenv.config({ quiet: true });
const url = process.env.DATABASE_URL_TEST;
if (!url) throw new Error('Define DATABASE_URL_TEST (una base exclusiva para pruebas)');
process.env.DATABASE_URL = url;
process.env.DATABASE_URL_UNPOOLED = url;
process.env.DATABASE_SSL = 'false';
process.env.JWT_SECRET = 'secreto-solo-para-pruebas-de-32-caracteres';
