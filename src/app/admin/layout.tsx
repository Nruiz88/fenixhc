'use client';

import { useState, useEffect } from 'react';
import { getCurrentUser, logout } from '@/lib/auth-client';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Menu, LogOut, LayoutDashboard, Users, UserCheck, FileText, Link2,
  DollarSign, PieChart, Bell, Calendar, Home, ChevronRight, Settings,
  Megaphone, Star, Clock, TrendingUp, BarChart3, Shield, ShieldCheck, Landmark,
  BookOpen, BadgePercent,
} from 'lucide-react';
import {
  tieneModulo, tieneRol, rolesDeUsuario, etiquetasDeRoles,
  type Modulo, type Rol,
} from '@/lib/roles';
import { iniciales } from '@/lib/format';

// Secciones: en vez de 16 items sueltos, agruparlos ayuda a que alguien
// nuevo sepa dónde está sin conocer el sistema.
const SECCIONES: { titulo: string; items: NavItem[] }[] = [
  {
    titulo: 'General',
    items: [
      { label: 'Inicio', href: '/admin/dashboard', icon: LayoutDashboard, modulo: 'dashboard' },
    ],
  },
  {
    titulo: 'Personas',
    items: [
      { label: 'Usuarios', href: '/admin/usuarios', icon: Users, modulo: 'usuarios' },
      { label: 'Socios Benefactores', href: '/admin/socios', icon: Users, modulo: 'socios' },
      { label: 'Becados', href: '/admin/becados', icon: BadgePercent, modulo: 'socios' },
      { label: 'Jugadores', href: '/admin/jugadores', icon: UserCheck, modulo: 'jugadores' },
      { label: 'Legajos', href: '/admin/legajos', icon: FileText, modulo: 'legajos' },
      { label: 'Vínculos familiares', href: '/admin/links-familia', icon: Link2, modulo: 'familias' },
    ],
  },
  {
    titulo: 'Dinero',
    items: [
      { label: 'Pagos de cuotas', href: '/admin/pagos', icon: DollarSign, modulo: 'pagos' },
      { label: 'Finanzas', href: '/admin/finanzas', icon: PieChart, modulo: 'finanzas' },
      { label: 'Reportes', href: '/admin/reportes', icon: TrendingUp, modulo: 'reportes' },
      { label: 'Contabilidad', href: '/admin/contabilidad', icon: BarChart3, modulo: 'contabilidad' },
    ],
  },
  {
    titulo: 'Actividades',
    items: [
      { label: 'Partidos', href: '/admin/partidos', icon: Calendar, modulo: 'partidos' },
      { label: 'Horarios', href: '/admin/horarios', icon: Clock, modulo: 'horarios' },
      { label: 'Reservas', href: '/admin/reservas', icon: Calendar, modulo: 'reservas' },
    ],
  },
  {
    titulo: 'Comunicación',
    items: [
      { label: 'Comunicados', href: '/admin/comunicados', icon: Megaphone, modulo: 'comunicados' },
      { label: 'Notificaciones', href: '/admin/notificaciones', icon: Bell, modulo: 'notificaciones' },
      { label: 'Sponsors', href: '/admin/sponsors', icon: Star, modulo: 'sponsors' },
    ],
  },
  {
    titulo: 'Club',
    items: [
      { label: 'Junta directiva', href: '/admin/junta', icon: Landmark, modulo: 'junta' },
    ],
  },
  {
    titulo: 'Sistema',
    items: [
      { label: 'Configuración', href: '/admin/configuracion', icon: Settings, modulo: 'configuracion' },
      { label: 'Datos personales', href: '/admin/privacidad', icon: ShieldCheck, modulo: 'configuracion' },
      // El manual entra solo para admin. La RUTA sigue abierta a toda la
      // directiva —ver RUTAS_SIN_MODULO en lib/roles— pero el enlace del menú
      // es solo del admin: se llega escribiendo la dirección o pasándosela.
      { label: 'Manual', href: '/admin/ayuda', icon: BookOpen, soloAdmin: true },
    ],
  },
];

interface NavItem {
  label: string;
  href: string;
  icon: any;
  /** Opcional a propósito: los ítems sin módulo son visibles para todos. */
  modulo?: Modulo;
  /**
   * El enlace se muestra solo al admin, aunque la ruta esté abierta.
   *
   * Es distinto de `modulo`: acá no se esconde la pantalla, se esconde el
   * acceso desde el menú. El manual es el caso: toda la directiva puede
   * leerlo, pero el club lo da por publicado y el que lo muestra es el admin.
   */
  soloAdmin?: boolean;
}

function Sidebar({
  currentPath,
  onLogout,
  roles,
  onNavigate,
}: {
  currentPath: string;
  onLogout: () => void;
  roles?: Rol[];
  onNavigate?: () => void;
}) {
  const visibles = SECCIONES
    .map((s) => ({
      ...s,
      // Un ítem sin módulo es visible para todos; uno con `soloAdmin` espera a
      // saber quién es, porque el menú se dibuja recién con los roles cargados.
      // Los permisos se suman entre todos los roles.
      items: s.items.filter(
        (i) =>
          (!i.modulo || (roles && tieneModulo(roles, i.modulo))) &&
          (!i.soloAdmin || tieneRol(roles ?? [], 'admin'))
      ),
    }))
    .filter((s) => s.items.length > 0);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-line px-4 py-4">
        <Link href="/admin/dashboard" className="flex items-center gap-3" onClick={onNavigate}>
          <img src="/logo.png" alt="Fenix" className="h-9 w-9 shrink-0 object-contain" />
          <div className="min-w-0">
            <p className="text-base font-bold leading-tight tracking-tight text-main">FENIX</p>
            <p className="truncate text-[10px] uppercase tracking-wider text-dim">
              Panel de la Directiva
            </p>
          </div>
        </Link>
      </div>

      {/* min-h-0: sin esto el nav crece mas alla del viewport en vez de scrollear. */}
      <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {visibles.map((seccion) => (
          <div key={seccion.titulo}>
            <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-dim">
              {seccion.titulo}
            </p>
            <ul className="space-y-0.5">
              {seccion.items.map((item) => {
                const activo = currentPath === item.href || currentPath.startsWith(item.href + '/');
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={activo ? 'page' : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        activo
                          ? 'bg-brand/10 text-brand'
                          : 'text-muted hover:bg-surface-2 hover:text-main'
                      }`}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-1 border-t border-line p-3">
        {/* Una persona puede ser de la directiva y además socio. En ese caso
            entra al panel por su cargo, pero tiene que poder llegar a su
            propio portal para ver/pagar las cuotas de sus hijos. */}
        {tieneRol(roles ?? [], 'socio_benefactor') && (
          <Link
            href="/socio-benefactor/pagos"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-main"
          >
            <DollarSign className="h-4 w-4" /> Mis cuotas
          </Link>
        )}
        {tieneRol(roles ?? [], 'socio_cadete') && (
          <Link
            href="/socio-cadete/dashboard"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-main"
          >
            <UserCheck className="h-4 w-4" /> Mi ficha
          </Link>
        )}
        {tieneRol(roles ?? [], 'socio_adherente') && (
          <Link
            href="/socio-adherente/dashboard"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-main"
          >
            <UserCheck className="h-4 w-4" /> Mi portal
          </Link>
        )}
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-surface-2 hover:text-main"
        >
          <Home className="h-4 w-4" /> Ver el sitio público
        </Link>
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted transition-colors hover:bg-danger/10 hover:text-danger"
        >
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </button>
      </div>
    </div>
  );
}

/**
 * Mené vacío mientras se resuelve el rol.
 *
 * No es adorno. El menú lateral depende de qué módulos tenga la persona, y eso
 * no se sabe hasta que el navegador pregunta quién es: en el servidor no hay
 * cookie a mano. Dibujar el menú sin el rol y filtrarlo después pintaba todos
 * los ítems un instante y después sacaba los que no tocaban.
 */
function EsqueletoSidebar() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-line px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-surface-2" />
          <div className="space-y-1.5">
            <div className="h-3 w-16 animate-pulse rounded bg-surface-2" />
            <div className="h-2 w-24 animate-pulse rounded bg-surface-2" />
          </div>
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-5 overflow-hidden px-3 py-4">
        {Array.from({ length: 4 }).map((_, s) => (
          <div key={s} className="space-y-1.5">
            <div className="h-2.5 w-16 animate-pulse rounded bg-surface-2" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-8 animate-pulse rounded-lg bg-surface-2/60" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Convierte /admin/links-familia -> "Links Familia" */
function tituloRuta(seg: string): string {
  const REGLAS: Record<string, string> = {
    'links-familia': 'Vínculos familiares',
    dashboard: 'Inicio',
    usuarios: 'Usuarios',
  };
  if (REGLAS[seg]) return REGLAS[seg];
  return seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' ');
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    (async () => {
      const current = await getCurrentUser();
      if (!current) { router.push('/login'); return; }
      setUser(current);
    })();
  }, []);

  useEffect(() => { setAbierto(false); }, [pathname]);

  const handleLogout = async () => { await logout(); router.push('/login'); };

  const migas = pathname.split('/').filter(Boolean).slice(1); // sin 'admin'
  const crumbs = [
    { label: 'Inicio', href: '/admin/dashboard' },
    ...migas.map((s, i) => ({
      label: tituloRuta(s),
      href: '/admin/' + migas.slice(0, i + 1).join('/'),
    })),
  ];

  return (
    <div className="flex min-h-screen bg-base">
      <aside className="hidden min-h-0 w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        {/* El sidebar espera a saber el rol. Antes se renderizaba con el rol
            todavía desconocido, y el filtro de `tieneModulo` dejaba pasar todo:
            el servidor mandaba los 20 ítems del menú y el cliente sacaba los que
            no correspondían. Eso rompía la hidratación en todas las pantallas
            del panel —error de React 418— y, peor, le mostraba a un tesorero
            durante un instante «Configuración» y «Datos personales», que no
            puede tocar. No es una brecha: el proxy los corta igual. Pero que el
            panel insinúe lo que no está permitido es exactamente el tipo de cosa
            que hace que alguien intente y se frustre. */}
        {user ? (
          <Sidebar currentPath={pathname} onLogout={handleLogout} roles={rolesDeUsuario(user)} />
        ) : (
          <EsqueletoSidebar />
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={abierto} onOpenChange={setAbierto}>
              <SheetTrigger>
                <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Abrir menú">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 border-line bg-surface p-0">
                {/* Misma razón que arriba: sin rol conocido, el menú no se
                    dibuja. En móvil el mismo filtro dejaba pasar todo. */}
                {user ? (
                  <Sidebar
                    currentPath={pathname}
                    onLogout={handleLogout}
                    roles={rolesDeUsuario(user)}
                    onNavigate={() => setAbierto(false)}
                  />
                ) : (
                  <EsqueletoSidebar />
                )}
              </SheetContent>
            </Sheet>

            <nav aria-label="Ruta" className="hidden min-w-0 items-center gap-1 text-sm sm:flex">
              {crumbs.map((c, i) => (
                <span key={c.href} className="flex min-w-0 items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-dim" />}
                  {i === crumbs.length - 1 ? (
                    <span className="truncate font-medium text-main">{c.label}</span>
                  ) : (
                    <Link href={c.href} className="truncate text-dim hover:text-muted">{c.label}</Link>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {user && (
              <>
                <div className="hidden text-right sm:block">
                  <p className="text-[13px] font-medium leading-tight text-main">
                    {user.nombre} {user.apellido}
                  </p>
                  <p className="inline-flex items-center gap-1 text-[11px] text-dim">
                    <Shield className="h-3 w-3" />
                    {etiquetasDeRoles(rolesDeUsuario(user))}
                  </p>
                </div>
                <Link href="/admin/configuracion" aria-label="Mi configuración">
                  <Avatar className="h-8 w-8 cursor-pointer transition-all hover:ring-2 hover:ring-brand/50">
                    <AvatarFallback className="bg-brand/15 text-[11px] font-bold text-brand">
                      {iniciales(user.nombre, user.apellido)}
                    </AvatarFallback>
                  </Avatar>
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
