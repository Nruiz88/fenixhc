// Quién ve cada notificación.
//
// Con `destinatario_rol` va a todo un rol. Con NULL es PERSONAL: la ve solo
// quien tiene su fila en `notificaciones_usuarios`. Los avisos de deuda son
// personales: mandarlos al rol socio_benefactor le mostraba a todos los socios
// quién debía.
//
// La regla la usan la campanita, el portal y "marcar como leída". Vive acá para
// que no diverjan.

/** Condición SQL. Binds: los de `paramsNotificacionVisible`, en ese orden. */
export function notificacionVisible(alias = ''): string {
  const c = alias ? `${alias}.` : '';
  return `(${c}destinatario_rol = 'todos'
    OR FIND_IN_SET(${c}destinatario_rol, ?)
    OR (${c}destinatario_rol IS NULL
        AND ${c}id IN (SELECT notificacion_id FROM notificaciones_usuarios WHERE usuario_id = ?)))`;
}

export function paramsNotificacionVisible(roles: readonly string[], usuarioId: string): string[] {
  return [roles.join(','), usuarioId];
}
