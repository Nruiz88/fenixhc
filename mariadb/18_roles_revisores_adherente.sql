-- ============================================================
-- FENIX ROLLER HOCKEY - Migración 18
-- Roles nuevos: revisor de cuentas (titular y suplente) y socio adherente.
--
-- Solo agrega valores al final de los ENUM: no cambia ninguna fila ni obliga a
-- volver a iniciar sesión. Los permisos de cada rol viven en src/lib/roles.ts.
--
-- Es idempotente. OJO: no volver a correr la 05 después de esta, porque
-- redefine los ENUM sin estos valores.
-- ============================================================

USE club_fenix;

ALTER TABLE usuarios
  MODIFY COLUMN rol ENUM(
    'admin','presidente','secretario','tesorero','vocal_titular','vocal_suplente','socio_benefactor','socio_cadete','revisor_titular','revisor_suplente','socio_adherente'
  ) NOT NULL DEFAULT 'socio_benefactor';

ALTER TABLE perfiles
  MODIFY COLUMN rol ENUM(
    'admin','presidente','secretario','tesorero','vocal_titular','vocal_suplente','socio_benefactor','socio_cadete','revisor_titular','revisor_suplente','socio_adherente'
  ) NOT NULL;

ALTER TABLE notificaciones
  MODIFY COLUMN destinatario_rol ENUM(
    'admin','presidente','secretario','tesorero','vocal_titular','vocal_suplente','socio_benefactor','socio_cadete','revisor_titular','revisor_suplente','socio_adherente','todos'
  ) DEFAULT 'todos';

SELECT table_name, column_type
  FROM information_schema.columns
 WHERE table_schema = 'club_fenix'
   AND column_name IN ('rol', 'destinatario_rol');
