import { describe, it, expect, vi } from 'vitest';
import { calcularRecargo } from '@/lib/cuotas';

// Lo que manda /api/user/cuota-config es con lo que Pagos y el portal del
// socio calculan el recargo. Se prueba el camino completo porque el error
// histórico estaba en el medio: la fórmula andaba y la config también, pero la
// respuesta llegaba sin `activo` y el recargo daba siempre cero.

vi.mock('@/lib/auth', () => ({ requireAuth: async () => ({ user: { id: 'u' } }) }));
vi.mock('@/lib/pagos-config', () => ({ mercadopagoHabilitado: async () => false }));
vi.mock('@/lib/cuotas-db', () => ({
  leerConfigCuotasSegura: async () => ({
    montos: { cadete: 90000, activo: 90000, benefactor: 90000 },
    // Como salen de MariaDB: DECIMAL en texto y BOOLEAN como 0/1.
    vencimientos: [
      { id: 'a', dia: 10, porcentaje: '5.00', etiqueta: null, activo: 1, orden: 1 },
      { id: 'b', dia: 20, porcentaje: '10.00', etiqueta: null, activo: 1, orden: 2 },
      { id: 'c', dia: 25, porcentaje: '50.00', etiqueta: null, activo: 0, orden: 3 },
      { id: 'd', dia: 30, porcentaje: '20.00', etiqueta: null, activo: 1, orden: 4 },
    ],
  }),
}));

import { GET } from '@/app/api/user/cuota-config/route';

async function total(hoy: Date, beca = 0) {
  const { data } = await (await GET()).json();
  return calcularRecargo(90000, 3, 2026, data.vencimientos, hoy, null, beca).total;
}

describe('recargo con la configuración que recibe el navegador', () => {
  it.each([
    [10, 90000], [11, 94500], [20, 94500], [21, 99000], [22, 99000], [30, 99000], [31, 108000],
  ])('cuota de marzo pagada el día %i de abril: %i', async (dia, esperado) => {
    // El 31 de abril es el 1 de mayo.
    expect(await total(new Date(2026, 3, dia))).toBe(esperado);
  });

  it('un becado no paga recargo', async () => {
    expect(await total(new Date(2026, 3, 22), 50)).toBe(90000);
  });

  it('no manda los vencimientos desactivados', async () => {
    const { data } = await (await GET()).json();
    expect(data.vencimientos.map((v: { dia: number }) => v.dia)).toEqual([10, 20, 30]);
  });

  it('acepta el vencimiento pactado como lo serializa la API', async () => {
    const { data } = await (await GET()).json();
    const r = calcularRecargo(90000, 3, 2026, data.vencimientos, new Date(2026, 4, 16), '2026-05-15T00:00:00.000Z');
    expect(r.total).toBe(94500);
  });
});
