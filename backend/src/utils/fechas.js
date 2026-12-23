const ZONA = process.env.APP_TIMEZONE || 'America/Mazatlan';
const formato = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA });

// Fecha AAAA-MM-DD en la zona horaria de la escuela, sumando los días indicados.
// El servidor de Render usa UTC, que por la noche ya está en el día siguiente.
export const fecha = (dias = 0) => formato.format(Date.now() + dias * 24 * 60 * 60 * 1000);