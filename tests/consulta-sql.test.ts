import { describe, it, expect } from 'vitest';
import { columnasSql, condicionesSql, ordenSql, whereSql } from '@/lib/consulta-sql';

const COLS = ['id', 'nombre', 'monto'];

describe('armado de consultas', () => {
  it('los valores van como parámetros', () => {
    expect(condicionesSql(COLS, { nombre: "x' OR 1=1", monto: { op: 'gte', val: 5 }, id: ['a', 'b'] })).toEqual({
      conds: ['nombre = ?', 'monto >= ?', 'id IN (?,?)'],
      params: ["x' OR 1=1", 5, 'a', 'b'],
    });
  });

  it('ignora columnas que no están en la lista', () => {
    expect(condicionesSql(COLS, { password_hash: 'x', '1=1 OR id': 'x', nombre: null }).conds).toEqual([]);
    expect(ordenSql(COLS, { column: 'password_hash' })).toBe('');
    expect(ordenSql(COLS, { column: 'monto' })).toBe(' ORDER BY monto DESC');
  });

  it('una lista vacía no trae nada, en vez de traer todo', () => {
    expect(condicionesSql(COLS, { id: [] }).conds).toEqual(['1 = 0']);
    expect(condicionesSql(COLS, { id: { op: 'in', val: undefined } }).conds).toEqual(['1 = 0']);
  });

  it('un operador desconocido compara por igualdad', () => {
    for (const op of ['constructor', '; DROP', undefined]) {
      expect(condicionesSql(COLS, { id: { op, val: 1 } })).toEqual({ conds: ['id = ?'], params: [1] });
    }
  });

  it('las columnas salen siempre de la lista', () => {
    for (const pedidas of [undefined, '', '*', 'password_hash']) {
      expect(columnasSql(COLS, pedidas)).toBe('id, nombre, monto');
    }
    expect(columnasSql(COLS, 'id, password_hash,monto')).toBe('id, monto');
  });

  it('sin condiciones no hay WHERE', () => {
    expect(whereSql([])).toBe('');
    expect(whereSql(['a = ?', 'b = ?'])).toBe(' WHERE a = ? AND b = ?');
  });
});
