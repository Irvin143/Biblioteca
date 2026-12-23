import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Usuario from '../models/usuario.model.js';
import AppError from '../utils/AppError.js';

// Si el correo no existe se compara contra este hash, para que la respuesta
// tarde lo mismo y no revele qué cuentas existen.
const HASH_FALSO = bcrypt.hashSync('sin-usuario', 10);

const datosPublicos = ({ id, nombre, rol }) => ({ id, nombre, rol });

async function login(rol, { email, password }) {
    const usuario = await Usuario.findOne({ where: { email } });
    const coincide = await bcrypt.compare(password, usuario?.passwordHash ?? HASH_FALSO);

    if (!usuario || !coincide || usuario.rol !== rol) {
        throw new AppError(401, 'Correo o contraseña incorrectos');
    }

    const token = jwt.sign(
        { sub: String(usuario.id), rol: usuario.rol, ver: usuario.tokenVersion },
        env.jwtSecret,
        { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' },
    );

    return { token, usuario: datosPublicos(usuario) };
}

const logout = (usuario) => usuario.increment('tokenVersion');

export { login, logout, datosPublicos };
