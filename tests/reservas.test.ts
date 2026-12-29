import { describe, it, expect } from 'vitest';
import { errorDeReserva, seSuperponen } from '@/lib/reservas';

const f = (hora_inicio: string, hora_fin: string) => ({ hora_inicio, hora_fin });

describe('superposición de turnos', () => {
  it.each([
    ['empieza en el medio', f('10:00', '12:00'), f('11:00', '13:00'), true],
    ['queda adentro', f('10:00', '14:00'), f('11:00', '12:00'), true],
    ['es el mismo', f('10:00', '11:00'), f('10:00:00', '11:00:00'), true],
    ['pegados', f('10:00', '11:00'), f('11:00:00', '12:00:00'), false],
    ['separados', f('08:00', '09:00'), f('11:00', '12:00'), false],
    ['hasta medianoche', f('22:00', '00:00'), f('23:00', '23:30'), true],
  ])('%s', (_n, a, b, esperado) => {
    expect(seSuperponen(a, b)).toBe(esperado);
    expect(seSuperponen(b, a)).toBe(esperado);
  });
});

describe('datos de la reserva', () => {
  const ok = { cancha_id: 'c1', fecha: '2026-05-10', hora_inicio: '10:00', hora_fin: '11:00' };

  it('acepta un turno normal y uno hasta medianoche', () => {
    expect(errorDeReserva(ok)).toBeNull();
    expect(errorDeReserva({ ...ok, hora_inicio: '22:00', hora_fin: '00:00' })).toBeNull();
  });

  it.each([
    ['sin cancha', { cancha_id: '' }],
    ['sin fecha', { fecha: '' }],
    ['hora inválida', { hora_inicio: '25:00' }],
    ['fin antes del inicio', { hora_fin: '09:00' }],
    ['fin igual al inicio', { hora_fin: '10:00' }],
  ])('rechaza %s', (_n, cambio) => {
    expect(errorDeReserva({ ...ok, ...cambio })).toBeTruthy();
  });
});
