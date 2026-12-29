import { describe, it, expect } from 'vitest';
import {
  GRUPOS_ROL, ROLES_DIRECTIVA, ROL_LABEL, ROLES, type Rol, esDirectiva, portalDeRoles,
  puedeEscribir, soloLectura, tieneModulo,
} from '@/lib/roles';
import { tablasDe } from '@/lib/constants';
import { TABLAS_PANEL, puedeLeerTabla } from '@/lib/permisos-datos';
import { capacidadesDe } from '@/lib/capacidades';

// Estas reglas son las que impiden que un cambio de rol deje al club sin
// administrare. Son reglas de negocio, no de framework, y por eso se fijan
// con tests en vez de quedar sólo en el endpoint: el endpoint valida en
// runtime, pero estas funciones son la referencia compartida y un cambio acá
// rompe el comportamiento aunque el endpoint siga igual.

describe('roles y permisos', () => {
  it('los ocho cargos de directiva acceden al panel', () => {
    expect(ROLES_DIRECTIVA).toEqual([
      'admin', 'presidente', 'secretario', 'tesorero', 'vocal_titular', 'vocal_suplente',
      'revisor_titular', 'revisor_suplente',
    ]);
    for (const r of ROLES_DIRECTIVA) {
      expect(esDirectiva(r)).toBe(true);
    }
  });

  it('los socios no son directiva', () => {
    expect(esDirectiva('socio_benefactor')).toBe(false);
    expect(esDirectiva('socio_cadete')).toBe(false);
    expect(esDirectiva('socio_adherente')).toBe(false);
  });

  it('ningún socio entra a ningún módulo del panel', () => {
    // Ni siquiera al dashboard: antes les daba un panel vacío y confundía.
    for (const m of ['dashboard', 'usuarios', 'finanzas', 'contabilidad'] as const) {
      expect(tieneModulo('socio_benefactor', m)).toBe(false);
      expect(tieneModulo('socio_cadete', m)).toBe(false);
    }
  });

  it('admin y presidente ven todo', () => {
    for (const m of ['usuarios', 'contabilidad', 'configuracion', 'pagos', 'finanzas'] as const) {
      expect(tieneModulo('admin', m)).toBe(true);
      expect(tieneModulo('presidente', m)).toBe(true);
    }
  });

  it('el tesorero entra a contabilidad pero no a usuarios', () => {
    expect(tieneModulo('tesorero', 'contabilidad')).toBe(true);
    expect(tieneModulo('tesorero', 'pagos')).toBe(true);
    expect(tieneModulo('tesorero', 'usuarios')).toBe(false);
  });

  it('el secretario no toca el dinero', () => {
    expect(tieneModulo('secretario', 'socios')).toBe(true);
    expect(tieneModulo('secretario', 'finanzas')).toBe(false);
    expect(tieneModulo('secretario', 'contabilidad')).toBe(false);
  });

  it('los vocales solo consultan', () => {
    expect(tieneModulo('vocal_titular', 'socios')).toBe(true);
    expect(tieneModulo('vocal_titular', 'pagos')).toBe(false);
    expect(tieneModulo('vocal_titular', 'finanzas')).toBe(false);
  });

  it('los revisores de cuentas ven los números y no pueden escribir', () => {
    for (const r of ['revisor_titular', 'revisor_suplente'] as const) {
      for (const m of ['pagos', 'finanzas', 'reportes', 'contabilidad'] as const) {
        expect(tieneModulo(r, m), `${r} ve ${m}`).toBe(true);
        expect(puedeEscribir([r], m), `${r} no escribe ${m}`).toBe(false);
      }
      for (const m of ['usuarios', 'configuracion', 'socios', 'legajos'] as const) {
        expect(tieneModulo(r, m), `${r} no entra a ${m}`).toBe(false);
      }
      expect(soloLectura([r])).toBe(true);
      expect(Object.keys(TABLAS_PANEL).filter((t) => puedeLeerTabla([r], t))).toEqual(['cuotas', 'finanzas']);
      expect(capacidadesDe(r)).toEqual(['ver_comunicacion_interna', 'ver_parte_financiero']);
    }
  });

  it('un segundo cargo no le presta escritura al revisor en un módulo que no tiene', () => {
    // El vocal no tiene Pagos: sumarle la revisión lo deja ver, no aprobar.
    expect(puedeEscribir(['vocal_titular', 'revisor_titular'], 'pagos')).toBe(false);
    expect(puedeEscribir(['tesorero', 'revisor_titular'], 'pagos')).toBe(true);
    expect(soloLectura(['tesorero', 'revisor_titular'])).toBe(false);
  });

  it('en el portal ningún cargo llega a los datos del club', () => {
    for (const r of ROLES_DIRECTIVA) {
      for (const t of ['usuarios', 'finanzas']) {
        expect(tablasDe([r]), `${r} no llega a ${t}`).not.toContain(t);
      }
    }
  });

  it('el socio adherente entra a su portal y no lee cuotas ni fichas', () => {
    expect(portalDeRoles(['socio_adherente'])).toBe('/socio-adherente/dashboard');
    expect(soloLectura(['socio_adherente'])).toBe(false);
    for (const t of ['cuotas', 'familias', 'deportistas', 'finanzas']) {
      expect(tablasDe(['socio_adherente'])).not.toContain(t);
    }
  });

  it('el selector de Usuarios ofrece todos los roles, una sola vez', () => {
    expect(GRUPOS_ROL.flatMap((g) => g.roles).sort()).toEqual([...ROLES].sort());
  });

  it('todo rol tiene etiqueta en español', () => {
    // Si se agrega un rol al enum y se olvida la etiqueta, la interfaz muestra
    // el valor crudo (vocal_titular) al usuario final.
    for (const r of ROLES) {
      expect(ROL_LABEL[r as Rol]).toBeTruthy();
      expect(ROL_LABEL[r as Rol]).not.toBe(r);
    }
  });
});
