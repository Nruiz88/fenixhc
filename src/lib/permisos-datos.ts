import { puedeEscribir, tieneModulo, type Modulo, type Rol } from './roles';

// Qué datos toca cada cargo desde el panel (/api/admin/query).
//
// El menú y el proxy esconden pantallas, pero el endpoint de consultas es uno
// solo para todas: sin esta tabla, cualquier cargo podía leer y escribir a mano
// lo que su menú no le muestra. Cada tabla se abre por el MÓDULO de las
// pantallas que la usan, así que cambiar los permisos de un cargo en roles.ts
// alcanza.
//
// Lo que no figura acá no se puede tocar por el endpoint genérico. `usuarios`
// y `perfiles` no se escriben nunca por ahí: tienen endpoints propios que
// validan, porque cambiar el email de una cuenta permite recuperar su clave.

interface AccesoTabla {
  leer: readonly Modulo[];
  escribir: readonly Modulo[];
}

/** Tabla que administra una sola pantalla. */
const propia = (modulo: Modulo): AccesoTabla => ({ leer: [modulo], escribir: [modulo] });

export const TABLAS_PANEL: Record<string, AccesoTabla> = {
  usuarios: { leer: ['usuarios'], escribir: [] },
  perfiles: { leer: ['usuarios', 'socios', 'familias'], escribir: [] },
  familias: propia('familias'),
  cuotas: { leer: ['pagos', 'finanzas', 'legajos', 'reportes'], escribir: ['pagos'] },
  finanzas: { leer: ['finanzas', 'reportes'], escribir: ['finanzas'] },
  notificaciones: propia('notificaciones'),
  reservas: propia('reservas'),
  partidos: propia('partidos'),
  comunicados: propia('comunicados'),
  horarios_entrenamiento: propia('horarios'),
  sponsors: propia('sponsors'),
};

const VISTAS_PANEL: Record<string, readonly Modulo[]> = {
  admin_deportistas: ['socios', 'jugadores', 'legajos'],
  admin_deportistas_ligeros: ['familias'],
  admin_familias: ['familias', 'socios', 'legajos', 'pagos'],
  admin_cuotas: ['pagos'],
  admin_reservas: ['reservas'],
};

/** Lectura con hasOwn: `tabla` viene del cliente y podría ser 'constructor'. */
function buscar<T>(mapa: Record<string, T>, clave: unknown): T | null {
  return typeof clave === 'string' && Object.hasOwn(mapa, clave) ? mapa[clave] : null;
}

export function puedeLeerTabla(roles: readonly Rol[], tabla: unknown): boolean {
  return buscar(TABLAS_PANEL, tabla)?.leer.some((m) => tieneModulo(roles, m)) ?? false;
}

export function puedeEscribirTabla(roles: readonly Rol[], tabla: unknown): boolean {
  return buscar(TABLAS_PANEL, tabla)?.escribir.some((m) => puedeEscribir(roles, m)) ?? false;
}

export function puedeLeerVista(roles: readonly Rol[], vista: string): boolean {
  return buscar(VISTAS_PANEL, vista)?.some((m) => tieneModulo(roles, m)) ?? false;
}
