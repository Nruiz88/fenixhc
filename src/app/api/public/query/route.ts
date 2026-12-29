import { NextRequest, NextResponse } from 'next/server';
import { leerJson, RESP_BAD_JSON } from '@/lib/request';
import { query, insert, uuid } from '@/lib/db';
import { columnasSql, condicionesSql, ordenSql, whereSql } from '@/lib/consulta-sql';
import { aplicarFiltrosPublicos, PUBLIC_SELECT_TABLES } from '@/lib/publico';

// Endpoint publico (sin autenticacion) para paginas: home, galeria,
// comunicados, entrenamientos y formulario de contacto.
// Las tablas y el filtro de publicación están en lib/publico.ts.

const PUBLIC_INSERT_TABLES = ['contacto_publico'];

const MAX_LIMIT = 100;

const PUBLIC_COLUMNS: Record<string, string[]> = {
  comunicados: ['id', 'titulo', 'resumen', 'contenido', 'tipo', 'estado', 'imagen_url', 'destacado', 'fecha_publicacion', 'created_at', 'updated_at'],
  // Sin `subido_por`: es el identificador de una persona, a veces un menor.
  fotos_galeria: ['id', 'url', 'descripcion', 'es_video', 'created_at'],
  sponsors: ['id', 'nombre', 'logo_url', 'sitio_web', 'tier', 'descripcion', 'activo', 'orden', 'created_at'],
  horarios_entrenamiento: ['id', 'dia', 'hora_inicio', 'hora_fin', 'tipo', 'descripcion', 'nivel', 'activo', 'orden', 'created_at'],
  partidos: ['id', 'fecha', 'hora', 'rival', 'escudo_url', 'cancha', 'es_local', 'competencia', 'jornada', 'estado', 'goles_nuestros', 'goles_rival', 'resultado', 'notas', 'created_at'],
  canchas: ['id', 'nombre', 'descripcion', 'capacidad', 'activa'],
};



export async function POST(request: NextRequest) {
  try {
    const leido = await leerJson(request);
    if (!leido.ok) return RESP_BAD_JSON();
    const body = leido.data as any;
    const { table, operation = 'select', filters, data, columns, limit, order, single } = body;

    if (!table) {
      return NextResponse.json({ error: 'Tabla requerida' }, { status: 400 });
    }

    if (operation === 'insert') {
      if (!PUBLIC_INSERT_TABLES.includes(table)) {
        return NextResponse.json({ error: 'Tabla no válida' }, { status: 403 });
      }
      if (!data || typeof data !== 'object') {
        return NextResponse.json({ error: 'Datos requeridos' }, { status: 400 });
      }

      const allowed: Record<string, string[]> = {
        contacto_publico: ['nombre', 'correo', 'telefono', 'mensaje'],
      };
      const filtered: Record<string, any> = {};
      for (const k of allowed[table]) {
        if (data[k]) filtered[k] = String(data[k]).slice(0, 1000);
      }
      if (!filtered.nombre || !filtered.correo || !filtered.mensaje) {
        return NextResponse.json({ error: 'Nombre, correo y mensaje son obligatorios' }, { status: 400 });
      }

      const keys = Object.keys(filtered);
      const id = uuid();
      await insert(
        `INSERT INTO ${table} (id, ${keys.join(',')}) VALUES (?, ${keys.map(() => '?').join(',')})`,
        [id, ...keys.map((k) => filtered[k])]
      );
      return NextResponse.json({ data: { id } });
    }

    if (operation !== 'select') {
      return NextResponse.json({ error: 'Operación no válida' }, { status: 400 });
    }

    if (!PUBLIC_SELECT_TABLES.includes(table)) {
      return NextResponse.json({ error: 'Tabla no válida' }, { status: 403 });
    }

    const allowedCols = PUBLIC_COLUMNS[table] || [];
    const selectCols = columnasSql(allowedCols, columns);
    const { conds, params } = condicionesSql(allowedCols, filters);
    const orderBy = ordenSql(allowedCols, order);
    const limitClause = ` LIMIT ${Math.min(Number(limit) || MAX_LIMIT, MAX_LIMIT)}`;

    // El filtro de publicación lo impone el servidor, con AND sobre lo que
    // haya pedido el cliente. Ver lib/publico.ts para el porqué.
    aplicarFiltrosPublicos(table, conds, params);

    const rows = await query(`SELECT ${selectCols} FROM ${table}${whereSql(conds)}${orderBy}${limitClause}`, params);
    if (single) return NextResponse.json({ data: rows.length > 0 ? rows[0] : null });
    return NextResponse.json({ data: rows });
  } catch (err: any) {
    console.error('Public query error:', err);
    return NextResponse.json({ error: err.message || 'Error interno' }, { status: 500 });
  }
}
