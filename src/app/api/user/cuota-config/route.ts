import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { leerConfigCuotasSegura } from '@/lib/cuotas-db';
import { mercadopagoHabilitado } from '@/lib/pagos-config';
import type { Vencimiento } from '@/lib/cuotas';

// Configuración de cuotas para el portal de socios.
//
// El socio tiene que poder ver el recargo que se le aplica: es su dinero y
// la ley de defensa del consumidor exige que se информа antes de cobrarlo,
// no después. Por eso la tasa de recargo es pública para los socios
// autenticados. Lo que NO se les expone es el margen ni ningún otro dato
// financiero del club.

export async function GET() {
  try {
    const auth = await requireAuth();
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const [config, pagoOnlineHabilitado] = await Promise.all([
      leerConfigCuotasSegura(),
      mercadopagoHabilitado(),
    ]);

    // Va el vencimiento completo, incluido `activo`: la pantalla calcula con
    // `calcularRecargo`, que descarta los que no lo traen. Mandarlos recortados
    // dejaba el recargo en cero en Pagos y en el portal del socio.
    const vencimientos: Vencimiento[] = config.vencimientos
      .filter((v) => v.activo)
      .map((v) => ({ ...v, porcentaje: Number(v.porcentaje), activo: true }));

    return NextResponse.json({
      data: {
        montos: config.montos,
        // El portal esconde el botón de pago online si no hay credenciales
        // cargadas: es mejor no ofrecer algo que va a fallar al hacer clic.
        pagoOnlineHabilitado,
        vencimientos,
      },
    });
  } catch (err: any) {
    console.error('Cuota config (usuario):', err);
    return NextResponse.json({ error: err.message || 'Error interno' }, { status: 500 });
  }
}
