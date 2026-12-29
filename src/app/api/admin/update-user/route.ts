import { NextRequest, NextResponse } from 'next/server';
import { queryOne, transaccion, uuid } from '@/lib/db';
import { createToken, hashPassword, requireModulo, setAuthCookie } from '@/lib/auth';
import { reenviarVerificacion } from '@/lib/verification';
import { getBaseUrl } from '@/lib/url';
import { leerJson, RESP_BAD_JSON } from '@/lib/request';
import { ROL_LABEL, normalizarRoles, rolPrincipal } from '@/lib/roles';
import {
  emailSchema, passwordSchema, dniSchema, nombreSchema, apellidoSchema,
  rolesAdminSchema, firstError,
} from '@/lib/schemas';

// Edición de usuarios y cambio de rol desde el panel.
//
// Va en un endpoint propio y no en el genérico de queries por tres motivos:
//
//  1) El rol vive en DOS columnas (usuarios.rol y perfiles.rol). Si se
//     actualiza una sola, el login usa el de usuarios y el panel muestra el
//     de perfiles, y quedan mostrando cosas distintas sin que nada falle.
//
//  2) Hay reglas que no se pueden expresar como un UPDATE: no puede quedar
//     el club sin ningún admin, y nadie puede quitarse su propio admin.
//
//  3) La contraseña se hashea. El endpoint genérico escribe texto plano y su
//     whitelist ni siquiera incluye `usuarios`, pero depender de eso es
//     fragile: si alguien la agrega, hay contraseñas en claro en la base.

const PERMITIDOS = new Set<string>([
  'nombre', 'apellido', 'dni', 'cuil', 'telefono', 'direccion',
]);

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireModulo('usuarios');
    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const leido = await leerJson<Record<string, unknown>>(request);
    if (!leido.ok) return RESP_BAD_JSON();
    const body = leido.data;

    const id = typeof body.id === 'string' ? body.id : '';
    if (!id) {
      return NextResponse.json({ error: 'Falta el usuario a editar' }, { status: 400 });
    }

    const usuario = await queryOne<{
      id: string; email: string; rol: string; roles: unknown; email_verificado: number;
    }>(
      'SELECT id, email, rol, roles, email_verificado FROM usuarios WHERE id = ?',
      [id]
    );
    if (!usuario) {
      return NextResponse.json({ error: 'El usuario no existe' }, { status: 404 });
    }

    const perfil = await queryOne<{ id: string; dni: string; nombre: string; apellido: string }>(
      'SELECT id, dni, nombre, apellido FROM perfiles WHERE usuario_id = ?',
      [id]
    );
    if (!perfil) {
      return NextResponse.json({ error: 'El usuario no tiene ficha de perfil' }, { status: 404 });
    }

    // --- Roles -----------------------------------------------------------
    // Se acepta `roles` (lista) y también `rol` (un solo valor) para no romper
    // clientes viejos. `rol` en la base queda como rol principal.
    const rolesActuales = normalizarRoles(usuario.roles, usuario.rol);
    let rolesNuevos = rolesActuales;

    if (body.roles !== undefined || body.rol !== undefined) {
      const parsed = rolesAdminSchema.safeParse(
        body.roles !== undefined ? body.roles : [body.rol]
      );
      if (!parsed.success) {
        return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
      }
      rolesNuevos = normalizarRoles(parsed.data, usuario.rol);
    }

    const mismosRoles =
      rolesNuevos.length === rolesActuales.length &&
      rolesNuevos.every((r) => rolesActuales.includes(r));
    const huboCambioRoles = !mismosRoles;
    const rolPrincipalNuevo = rolPrincipal(rolesNuevos);

    if (huboCambioRoles && rolesActuales.includes('admin') && !rolesNuevos.includes('admin')) {
      // Nadie se quita su propio admin. Sin esto, un admin abre su ficha,
      // se degrada a vocal por error y el club puede quedar sin nadie que
      // administre los usuarios. Que otro admin lo haga si hace falta.
      if (id === auth.user.id) {
        return NextResponse.json(
          { error: 'No podés quitarte tu propio rol de administrador. Pedile a otro administrador que lo haga.' },
          { status: 400 }
        );
      }

      // Tiene que quedar al menos un admin en el club. Se mira la lista
      // completa, no solo el rol principal.
      const otros = await queryOne<{ c: number }>(
        `SELECT COUNT(*) AS c FROM usuarios
          WHERE id != ?
            AND (rol = 'admin' OR JSON_CONTAINS(COALESCE(roles, JSON_ARRAY()), '"admin"'))`,
        [id]
      );
      if (Number(otros?.c ?? 0) === 0) {
        return NextResponse.json(
          { error: 'No se puede dejar el club sin administradores. Creá otro admin primero.' },
          { status: 400 }
        );
      }
    }

    // --- Email -----------------------------------------------------------
    let emailNuevo = usuario.email;

    if (body.email !== undefined && body.email !== usuario.email) {
      const parsed = emailSchema.safeParse(body.email);
      if (!parsed.success) {
        return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
      }
      emailNuevo = parsed.data;

      const ocupado = await queryOne<{ id: string }>(
        'SELECT id FROM usuarios WHERE email = ? AND id != ?',
        [emailNuevo, id]
      );
      if (ocupado) {
        return NextResponse.json({ error: 'Ese email ya está en uso por otra cuenta' }, { status: 409 });
      }

      // Hasta confirmar la dirección nueva no se puede entrar. Si fuera el único
      // administrador, un email mal escrito dejaría al club afuera del panel.
      if (rolesActuales.includes('admin')) {
        const otros = await queryOne<{ c: number }>(
          `SELECT COUNT(*) AS c FROM usuarios
            WHERE id != ? AND email_verificado = 1
              AND (rol = 'admin' OR JSON_CONTAINS(COALESCE(roles, JSON_ARRAY()), '"admin"'))`,
          [id]
        );
        if (Number(otros?.c ?? 0) === 0) {
          return NextResponse.json(
            { error: 'Es el único administrador: si cambia el email y no lo puede confirmar, nadie entra al panel. Creá otro administrador primero.' },
            { status: 400 }
          );
        }
      }
    }

    // --- Contraseña ------------------------------------------------------
    let hashNuevo: string | null = null;

    if (body.password) {
      const parsed = passwordSchema.safeParse(body.password);
      if (!parsed.success) {
        return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
      }
      hashNuevo = await hashPassword(parsed.data);
    }

    // --- Datos de perfil -------------------------------------------------
    const cambios: Record<string, unknown> = {};

    for (const campo of PERMITIDOS) {
      if (body[campo] === undefined) continue;

      if (campo === 'dni') {
        const parsed = dniSchema.safeParse(body.dni);
        if (!parsed.success) {
          return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
        }
        // El DNI es UNIQUE: puede estar tomado por otra ficha.
        const ocupado = await queryOne<{ id: string }>(
          'SELECT id FROM perfiles WHERE dni = ? AND id != ?',
          [parsed.data, perfil.id]
        );
        if (ocupado) {
          return NextResponse.json({ error: 'Ese DNI ya está registrado en otra ficha' }, { status: 409 });
        }
        cambios.dni = parsed.data;
        continue;
      }

      if (campo === 'nombre' || campo === 'apellido') {
        const parsed = campo === 'nombre' ? nombreSchema.safeParse(body.nombre) : apellidoSchema.safeParse(body.apellido);
        if (!parsed.success) {
          return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
        }
        cambios[campo] = parsed.data;
        continue;
      }

      // cuil, telefono y direccion: texto libre, null si viene vacío.
      cambios[campo] = body[campo] ? String(body[campo]).slice(0, 255) : null;
    }

    // --- Escritura -------------------------------------------------------
    // Todo junto o nada: un corte a la mitad dejaría la cuenta y la ficha
    // diciendo cosas distintas.
    const emailCambiado = emailNuevo !== usuario.email;

    await transaccion(async (conn) => {
      if (hashNuevo) {
        // El sello cierra las sesiones abiertas con la clave anterior.
        await conn.execute(
          'UPDATE usuarios SET password_hash = ?, password_changed_at = NOW() WHERE id = ?',
          [hashNuevo, id]
        );
      }

      if (emailCambiado) {
        // La dirección nueva es otra casilla y nadie confirmó que le
        // pertenezca: la cuenta vuelve a quedar sin verificar. También se anula
        // un pedido de recuperar la clave que haya ido a la casilla anterior.
        await conn.execute(
          `UPDATE usuarios
              SET email = ?, email_verificado = 0,
                  verification_token = NULL, verification_expires_at = NULL,
                  reset_token = NULL, reset_expires_at = NULL
            WHERE id = ?`,
          [emailNuevo, id]
        );
        // El correo del perfil es una copia del de usuarios. Si divergen, el
        // socio recibe los avisos a una casilla que ya no controla.
        await conn.execute('UPDATE perfiles SET correo = ? WHERE id = ?', [emailNuevo, perfil.id]);
      }

      if (huboCambioRoles) {
        // Las cuatro columnas, siempre juntas: `rol` es el principal y `roles`
        // la lista completa, tanto en la cuenta como en la ficha.
        const rolesJson = JSON.stringify(rolesNuevos);
        await conn.execute('UPDATE usuarios SET rol = ?, roles = ? WHERE id = ?', [
          rolPrincipalNuevo, rolesJson, id,
        ]);
        await conn.execute('UPDATE perfiles SET rol = ?, roles = ? WHERE id = ?', [
          rolPrincipalNuevo, rolesJson, perfil.id,
        ]);
      }

      const campos = Object.keys(cambios);
      if (campos.length) {
        await conn.execute(
          `UPDATE perfiles SET ${campos.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`,
          [...(Object.values(cambios) as (string | null)[]), perfil.id]
        );
      }

      // Un socio cadete necesita su fila en `deportistas` para que el portal y
      // las cuotas funcionen. Al pasarlo a un cargo de directiva, la fila se
      // conserva: borrarla tiraría abajo el historial del jugador.
      if (rolesNuevos.includes('socio_cadete') && !rolesActuales.includes('socio_cadete')) {
        const [fichas] = await conn.execute<any[]>(
          'SELECT id FROM deportistas WHERE perfil_id = ?',
          [perfil.id]
        );
        if (fichas.length === 0) {
          await conn.execute('INSERT INTO deportistas (id, perfil_id) VALUES (?, ?)', [uuid(), perfil.id]);
        }
      }
    });

    // El correo va después de guardar: si falla, la persona puede pedir otro
    // desde el ingreso.
    let verifEnviada = false;
    let tokenDev: string | undefined;
    if (emailCambiado) {
      const nombre = (typeof cambios.nombre === 'string' ? cambios.nombre : perfil.nombre) || 'Socio';
      const r = await reenviarVerificacion(id, emailNuevo, nombre, getBaseUrl(request));
      verifEnviada = r.ok;
      tokenDev = r.devToken;
    }

    const avisos: string[] = [];
    if (emailCambiado) {
      avisos.push(
        verifEnviada
          ? `Se cambió el email. Le llegó un correo a ${emailNuevo} para confirmar la cuenta: hasta que lo confirme no puede entrar.`
          : `Se cambió el email y no se pudo enviar el correo de verificación. Pedile que lo pida de nuevo desde la pantalla de ingreso.`
      );
    }
    if (huboCambioRoles) {
      const antes = rolesActuales.map((r) => ROL_LABEL[r] ?? r).join(', ');
      const despues = rolesNuevos.map((r) => ROL_LABEL[r] ?? r).join(', ');
      avisos.push(
        `Los roles pasaron de ${antes} a ${despues}. ` +
          'La persona tiene que cerrar sesión y volver a entrar para que el cambio le aplique en el menú.'
      );
    }

    const response = NextResponse.json({
      success: true,
      cambios: {
        email: emailNuevo,
        rol: rolPrincipalNuevo,
        roles: rolesNuevos,
        password: !!hashNuevo,
        perfil: cambios,
      },
      avisos,
      // En desarrollo, donde no hay Resend configurado, se devuelve el token
      // para poder mostrar el link. En producción `verifEnviada` es true y
      // esto va en null.
      linkVerificacion: tokenDev ? `${getBaseUrl(request)}/verificar?token=${tokenDev}` : null,
    });

    // Si cambió su propia clave se renueva SU sesión, igual que en
    // /api/auth/password. El sello se lee de la base por el mismo motivo.
    if (hashNuevo && id === auth.user.id) {
      const sello = await queryOne<{ pc: Date | string | null }>(
        'SELECT password_changed_at AS pc FROM usuarios WHERE id = ?',
        [id]
      );
      setAuthCookie(response, createToken(auth.user, sello?.pc));
    }
    return response;
  } catch (err: any) {
    console.error('Update user error:', err);
    return NextResponse.json({ error: err.message || 'Error al actualizar el usuario' }, { status: 500 });
  }
}
