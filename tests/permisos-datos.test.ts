import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TABLAS_PANEL, puedeEscribirTabla, puedeLeerTabla, puedeLeerVista } from '@/lib/permisos-datos';
import { notificacionVisible, paramsNotificacionVisible } from '@/lib/notificaciones';
import { ROLES, ROLES_DIRECTIVA, type Rol } from '@/lib/roles';

const fuente = (ruta: string) => readFileSync(resolve(__dirname, '../src', ruta), 'utf8');

describe('qué datos toca cada cargo desde el panel', () => {
  const escribe = (r: Rol) => Object.keys(TABLAS_PANEL).filter((t) => puedeEscribirTabla([r], t));

  it('cada cargo escribe solo lo de sus pantallas', () => {
    expect(escribe('vocal_titular')).toEqual(['partidos']);
    expect(escribe('vocal_suplente')).toEqual(['partidos']);
    expect(escribe('tesorero')).toEqual(['cuotas', 'finanzas']);
    expect(escribe('secretario')).toEqual([
      'familias', 'notificaciones', 'reservas', 'partidos', 'comunicados', 'horarios_entrenamiento',
    ]);
    expect(escribe('revisor_titular')).toEqual([]);
    expect(escribe('revisor_suplente')).toEqual([]);
  });

  it('nadie escribe cuentas ni perfiles por el endpoint genérico', () => {
    for (const r of ROLES) {
      expect(puedeEscribirTabla([r], 'usuarios')).toBe(false);
      expect(puedeEscribirTabla([r], 'perfiles')).toBe(false);
    }
  });

  it('las cuentas las lee solo quien administra usuarios', () => {
    expect(ROLES.filter((r) => puedeLeerTabla([r], 'usuarios'))).toEqual(['admin', 'presidente']);
  });

  it('un socio no lee nada del panel', () => {
    for (const r of ROLES.filter((x) => !ROLES_DIRECTIVA.includes(x))) {
      expect(Object.keys(TABLAS_PANEL).filter((t) => puedeLeerTabla([r], t))).toEqual([]);
      expect(puedeLeerVista([r], 'admin_familias')).toBe(false);
    }
  });

  it('un nombre heredado de Object no es una tabla', () => {
    for (const t of ['constructor', '__proto__', 'toString', '', undefined, ['cuotas']]) {
      expect(puedeLeerTabla(['admin'], t)).toBe(false);
      expect(puedeEscribirTabla(['admin'], t)).toBe(false);
    }
  });
});

describe('las consultas nunca usan el * de SQL', () => {
  it.each(['admin', 'user', 'public'])('api/%s/query', (cual) => {
    expect(fuente(`app/api/${cual}/query/route.ts`)).not.toMatch(/['"]\*['"]\s*[;:)]/);
  });

  it('la galería pública no dice quién subió la foto', () => {
    const linea = fuente('app/api/public/query/route.ts').match(/^\s*fotos_galeria: \[.*$/m)?.[0] ?? '';
    expect(linea).toContain("'url'");
    expect(linea).not.toContain('subido_por');
  });
});

describe('desde el portal', () => {
  const portal = fuente('app/api/user/query/route.ts');

  it('nadie se vincula solo a un jugador ni borra el vínculo', () => {
    expect(portal).toMatch(/familias: \['insert', 'update', 'delete'\]/);
  });

  it('nadie se habilita un aviso personal ajeno', () => {
    expect(portal).toMatch(/notificaciones_usuarios: \['insert'\]/);
  });
});

describe('avisos personales', () => {
  it('sin rol, la notificación la ve solo el destinatario', () => {
    expect(notificacionVisible('n')).toMatch(/n\.destinatario_rol IS NULL\s+AND n\.id IN \(.*usuario_id = \?\)/);
    expect(paramsNotificacionVisible(['tesorero', 'socio_benefactor'], 'u1')).toEqual(['tesorero,socio_benefactor', 'u1']);
  });

  it('el aviso de deuda se guarda sin rol', () => {
    expect(fuente('lib/avisos-db.ts')).toMatch(/VALUES \(\?, \?, \?, 'pago', NULL, \?, \?\)/);
  });
});
