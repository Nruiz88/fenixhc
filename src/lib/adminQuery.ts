import { createDb } from './api';

/** Consultas del panel. Qué puede tocar cada cargo: lib/permisos-datos.ts. */
export const db = createDb('/api/admin/query');
