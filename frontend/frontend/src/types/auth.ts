export type Rol = 'bibliotecario' | 'alumno'

export interface Usuario {
  id: number
  nombre: string
  rol: Rol
}

export interface Sesion {
  token: string
  usuario: Usuario
}

export interface Credenciales {
  email: string
  password: string
}
