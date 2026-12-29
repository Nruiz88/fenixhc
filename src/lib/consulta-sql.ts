// Armado de consultas para los tres endpoints genéricos (panel, portal y sitio
// público). Vive acá para que un arreglo valga para los tres.
//
// Los nombres de columna se interpolan en el SQL, así que solo salen de la lista
// permitida de cada tabla. Los valores van siempre como parámetros.

const IDENT_RE = /^[A-Za-z0-9_]+$/;

const COMPARADORES: Record<string, string> = {
  gt: '>', gte: '>=', lt: '<', lte: '<=', neq: '!=',
};

export function esColumna(nombre: string, permitidas: readonly string[]): boolean {
  return permitidas.includes(nombre) && IDENT_RE.test(nombre);
}

/**
 * Condiciones por separado y no el WHERE ya armado, para poder sumar otras con
 * AND (dueño de la fila, contenido publicado) sin partir el string.
 */
export function condicionesSql(
  permitidas: readonly string[],
  filtros?: Record<string, any> | null
): { conds: string[]; params: any[] } {
  const conds: string[] = [];
  const params: any[] = [];

  const enLista = (columna: string, valores: any[]) => {
    if (valores.length === 0) { conds.push('1 = 0'); return; }
    conds.push(`${columna} IN (${valores.map(() => '?').join(',')})`);
    params.push(...valores);
  };

  for (const [columna, valor] of Object.entries(filtros ?? {})) {
    if (valor === null || valor === undefined) continue;
    if (!esColumna(columna, permitidas)) continue;

    if (Array.isArray(valor)) { enLista(columna, valor); continue; }

    if (typeof valor === 'object' && 'op' in valor) {
      const { op, val } = valor;
      if (op === 'in') { enLista(columna, Array.isArray(val) ? val : []); continue; }
      if (op === 'like') { conds.push(`${columna} LIKE ?`); params.push(`%${val}%`); continue; }
      const comparador = Object.hasOwn(COMPARADORES, op) ? COMPARADORES[op] : '=';
      conds.push(`${columna} ${comparador} ?`);
      params.push(val);
      continue;
    }

    conds.push(`${columna} = ?`);
    params.push(valor);
  }

  return { conds, params };
}

export function whereSql(conds: readonly string[]): string {
  return conds.length ? ` WHERE ${conds.join(' AND ')}` : '';
}

export function ordenSql(
  permitidas: readonly string[],
  orden?: { column: string; ascending?: boolean } | null
): string {
  if (!orden || !esColumna(orden.column, permitidas)) return '';
  return ` ORDER BY ${orden.column} ${orden.ascending ? 'ASC' : 'DESC'}`;
}

/**
 * Columnas del SELECT. Sin pedido, o con '*', van las de la lista y nunca el `*`
 * de SQL: ese traía también el hash de la contraseña y los tokens de `usuarios`.
 */
export function columnasSql(permitidas: readonly string[], pedidas: unknown): string {
  const validas = String(pedidas ?? '')
    .split(',')
    .map((c) => c.trim())
    .filter((c) => esColumna(c, permitidas));
  return (validas.length ? validas : permitidas).join(', ');
}
