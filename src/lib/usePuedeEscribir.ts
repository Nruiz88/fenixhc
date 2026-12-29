'use client';

import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/lib/auth-client';
import { puedeEscribir, rolesDeUsuario, type Modulo } from '@/lib/roles';

/**
 * ¿La persona puede modificar este módulo, o solo verlo?
 *
 * Es `null` hasta que se sabe quién es. Los botones de carga se muestran recién
 * con `true`, para no insinuarle a un revisor algo que la API le va a negar.
 */
export function usePuedeEscribir(modulo: Modulo): boolean | null {
  const [puede, setPuede] = useState<boolean | null>(null);

  useEffect(() => {
    let vigente = true;
    getCurrentUser().then((u) => {
      if (vigente) setPuede(!!u && puedeEscribir(rolesDeUsuario(u), modulo));
    });
    return () => { vigente = false; };
  }, [modulo]);

  return puede;
}
