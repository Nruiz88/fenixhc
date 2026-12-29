import { transaccion, uuid } from './db';
import { errorDeReserva, seSuperponen, type Franja } from './reservas';

type Resultado =
  | { ok: true; reserva: Record<string, unknown> }
  | { ok: false; error: string; status: number };

const hora = (v: string) => v.slice(0, 5);

/**
 * Reserva una cancha si el horario está libre.
 *
 * La fila de la cancha se bloquea mientras dura la transacción: dos personas
 * que piden el mismo horario a la vez pasan de a una, y la segunda ya ve el
 * turno de la primera.
 */
export async function crearReserva(usuarioId: string, datos: Record<string, unknown>): Promise<Resultado> {
  const error = errorDeReserva(datos);
  if (error) return { ok: false, error, status: 400 };

  const pedido = datos as unknown as { cancha_id: string; fecha: string } & Franja;

  return transaccion<Resultado>(async (conn) => {
    const [canchas] = (await conn.execute(
      'SELECT id FROM canchas WHERE id = ? AND activa = TRUE FOR UPDATE',
      [pedido.cancha_id]
    )) as unknown as [{ id: string }[]];
    if (canchas.length === 0) {
      return { ok: false, error: 'Esa cancha no está disponible', status: 400 };
    }

    const [turnos] = (await conn.execute(
      `SELECT hora_inicio, hora_fin FROM reservas
        WHERE cancha_id = ? AND fecha = ? AND estado <> 'cancelada'`,
      [pedido.cancha_id, pedido.fecha]
    )) as unknown as [Franja[]];

    const ocupado = turnos.find((t) => seSuperponen(t, pedido));
    if (ocupado) {
      return {
        ok: false,
        error: `La cancha ya está reservada de ${hora(ocupado.hora_inicio)} a ${hora(ocupado.hora_fin)}. Elegí otro horario.`,
        status: 409,
      };
    }

    // La tabla tiene UNIQUE (cancha, fecha, hora_inicio) sin mirar el estado:
    // un turno cancelado dejaba ese horario bloqueado para siempre.
    await conn.execute(
      `DELETE FROM reservas
        WHERE cancha_id = ? AND fecha = ? AND hora_inicio = ? AND estado = 'cancelada'`,
      [pedido.cancha_id, pedido.fecha, pedido.hora_inicio]
    );

    const reserva = {
      id: uuid(),
      cancha_id: pedido.cancha_id,
      usuario_id: usuarioId,
      fecha: pedido.fecha,
      hora_inicio: pedido.hora_inicio,
      hora_fin: pedido.hora_fin,
      estado: 'confirmada',
      notas: typeof datos.notas === 'string' && datos.notas ? datos.notas.slice(0, 1000) : null,
    };
    await conn.execute(
      `INSERT INTO reservas (${Object.keys(reserva).join(', ')}) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      Object.values(reserva)
    );
    return { ok: true, reserva };
  });
}
