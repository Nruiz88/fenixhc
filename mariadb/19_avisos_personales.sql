-- ============================================================
-- FENIX ROLLER HOCKEY - Migración 19
-- Los avisos de deuda ya enviados pasan a ser personales.
--
-- Se guardaban con destinatario_rol = 'socio_benefactor', así que los veían
-- todos los socios. Desde esta versión un aviso va con destinatario_rol NULL y
-- lo ve solo quien tiene su fila en notificaciones_usuarios.
--
-- La segunda sentencia saca la marca de lectura de los socios que lo vieron sin
-- ser el destinatario: con el rol en NULL, esa fila se lo seguiría mostrando.
--
-- No borra ningún aviso ni toca el historial (avisos_familias). Es idempotente.
-- ============================================================

USE club_fenix;

UPDATE notificaciones n
   SET n.destinatario_rol = NULL
 WHERE n.destinatario_rol = 'socio_benefactor'
   AND n.tipo = 'pago'
   AND n.titulo LIKE 'Pendiente: %'
   AND EXISTS (SELECT 1 FROM avisos_familias a WHERE a.detalle = n.mensaje);

DELETE nu
  FROM notificaciones_usuarios nu
  JOIN notificaciones n ON n.id = nu.notificacion_id
 WHERE n.destinatario_rol IS NULL
   AND EXISTS (SELECT 1 FROM avisos_familias a WHERE a.detalle = n.mensaje)
   AND NOT EXISTS (
     SELECT 1 FROM avisos_familias a
      WHERE a.detalle = n.mensaje AND a.usuario_id = nu.usuario_id
   );

SELECT COUNT(*) AS avisos_visibles_para_todos
  FROM notificaciones
 WHERE destinatario_rol = 'socio_benefactor' AND tipo = 'pago' AND titulo LIKE 'Pendiente: %';
