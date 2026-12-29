// Reglas de horario de las reservas. Sin base de datos, para poder testearlas.

export interface Franja {
  hora_inicio: string;
  hora_fin: string;
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

/** 'HH:MM[:SS]' a minutos. Un turno que termina 00:00 termina a las 24. */
function minutos(hora: string, esFin = false): number {
  const [h, m] = hora.split(':').map(Number);
  const total = h * 60 + m;
  return esFin && total === 0 ? 24 * 60 : total;
}

/** Los turnos pegados (10 a 11 y 11 a 12) no se superponen. */
export function seSuperponen(a: Franja, b: Franja): boolean {
  return (
    minutos(a.hora_inicio) < minutos(b.hora_fin, true) &&
    minutos(b.hora_inicio) < minutos(a.hora_fin, true)
  );
}

/** Mensaje de error para la persona, o null si el pedido es válido. */
export function errorDeReserva(r: Partial<Record<'cancha_id' | 'fecha' | 'hora_inicio' | 'hora_fin', unknown>>): string | null {
  if (typeof r.cancha_id !== 'string' || !r.cancha_id) return 'Elegí una cancha';
  if (typeof r.fecha !== 'string' || !FECHA.test(r.fecha)) return 'Elegí una fecha';
  if (typeof r.hora_inicio !== 'string' || !HORA.test(r.hora_inicio)) return 'Revisá la hora de inicio';
  if (typeof r.hora_fin !== 'string' || !HORA.test(r.hora_fin)) return 'Revisá la hora de fin';
  if (minutos(r.hora_fin, true) <= minutos(r.hora_inicio)) {
    return 'La hora de fin tiene que ser posterior a la de inicio';
  }
  return null;
}
