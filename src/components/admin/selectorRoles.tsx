'use client';

import { GRUPOS_ROL, ROL_DESCRIPCION, ROL_LABEL, type Rol } from '@/lib/roles';
import { Check } from 'lucide-react';

/**
 * Tarjetas para marcar uno o más roles, agrupadas por tipo de cargo.
 *
 * La usan el alta y la edición de usuarios: con una copia en cada diálogo, un
 * rol nuevo podía aparecer en una pantalla y faltar en la otra.
 */
export function SelectorRoles({
  roles,
  onAlternar,
  adminBloqueado = false,
}: {
  roles: readonly Rol[];
  onAlternar: (rol: Rol) => void;
  adminBloqueado?: boolean;
}) {
  return (
    <div className="space-y-3">
      {GRUPOS_ROL.map((grupo) => (
        <div key={grupo.titulo} role="group" aria-label={grupo.titulo} className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-dim">{grupo.titulo}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {grupo.roles.map((r) => {
              const activo = roles.includes(r);
              const bloqueado = r === 'admin' && adminBloqueado;
              return (
                <button
                  key={r}
                  type="button"
                  disabled={bloqueado}
                  onClick={() => onAlternar(r)}
                  aria-pressed={activo}
                  title={
                    bloqueado
                      ? 'No se puede quitar el rol de administrador'
                      : ROL_DESCRIPCION[r]
                  }
                  className={
                    activo
                      ? 'min-w-0 rounded-lg border border-brand bg-brand/10 p-2.5 text-left transition-colors'
                      : bloqueado
                        ? 'min-w-0 cursor-not-allowed rounded-lg border border-line bg-surface-2 p-2.5 text-left opacity-40'
                        : 'min-w-0 rounded-lg border border-line bg-surface-2 p-2.5 text-left transition-colors hover:border-line-strong'
                  }
                >
                  <span className="flex items-center gap-1.5 text-sm font-semibold leading-tight text-main">
                    {activo && <Check className="h-3.5 w-3.5 shrink-0 text-brand" />}
                    {ROL_LABEL[r]}
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-tight text-dim">
                    {ROL_DESCRIPCION[r]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
