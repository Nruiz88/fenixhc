import { createDb } from './api';

/** Consultas de los portales: cada persona ve solo lo suyo. */
export const udb = createDb('/api/user/query');
