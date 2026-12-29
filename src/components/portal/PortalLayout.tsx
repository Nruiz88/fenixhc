'use client';
import { useState, useEffect } from 'react';
import { getCurrentUser, logout } from '@/lib/auth-client';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Menu, LogOut, Home, ChevronRight, type LucideIcon } from 'lucide-react';
import { ACENTOS, type Acento } from './acento';

// Marco de los portales de socios: menú, encabezado y sesión. Cada portal solo
// define su menú y sus textos.

export interface NavPortal {
  label: string;
  /** Sección dentro del portal: 'reservas' es `${base}/reservas`. */
  seccion: string;
  icon: LucideIcon;
}

export interface ConfigPortal {
  /** Ruta base, sin barra final. */
  base: string;
  /** Bajo el logo. */
  titulo: string;
  /** Rol que se muestra en el menú. */
  rol: string;
  /** Rol que se muestra arriba a la derecha. Por defecto, el mismo. */
  rolEncabezado?: string;
  acento?: Acento;
  nav: NavPortal[];
}

function Sidebar({ portal, currentPath, user, onLogout }: { portal: ConfigPortal; currentPath: string; user: any; onLogout: () => void }) {
  const acento = ACENTOS[portal.acento ?? 'rojo'];
  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="p-5 border-b border-gray-800">
        <Link href={`${portal.base}/dashboard`} className="flex items-center gap-3">
          <img src="/logo.png" alt="Fenix" className="h-9 w-9 object-contain" />
          <div>
            <p className="font-bold text-white text-lg leading-tight">FENIX</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">{portal.titulo}</p>
          </div>
        </Link>
      </div>
      {user && (
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className={`${acento.solido} text-white text-sm font-bold`}>{user.nombre?.[0]}{user.apellido?.[0]}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.nombre} {user.apellido}</p>
              <p className="text-[10px] text-gray-500">{portal.rol}</p>
            </div>
          </div>
        </div>
      )}
      <nav className="flex-1 min-h-0 p-3 space-y-1 overflow-y-auto">
        {portal.nav.map((item) => {
          const href = `${portal.base}/${item.seccion}`;
          const isActive = currentPath === href || currentPath.startsWith(href + '/');
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive ? acento.activo : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}>
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-gray-800 space-y-1">
        <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800/50 transition-all">
          <Home className="h-4 w-4" /> Ver Sitio
        </Link>
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
          <LogOut className="h-4 w-4" /> Cerrar Sesión
        </button>
      </div>
    </div>
  );
}

export function PortalLayout({ portal, children }: { portal: ConfigPortal; children: React.ReactNode }) {
  const acento = ACENTOS[portal.acento ?? 'rojo'];
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const current = await getCurrentUser();
      if (!current) { router.push('/login'); return; }
      setUser(current);
    })();
  }, []);

  const handleLogout = async () => { await logout(); router.push('/login'); };
  const breadcrumbs = pathname.split('/').filter(Boolean).map((s, i, arr) => ({
    label: s.charAt(0).toUpperCase() + s.slice(1),
    href: '/' + arr.slice(0, i + 1).join('/'),
    isLast: i === arr.length - 1,
  }));

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <aside className="hidden lg:flex w-64 bg-gray-900 border-r border-gray-800 flex-col shrink-0 min-h-0">
        <Sidebar portal={portal} currentPath={pathname} user={user} onLogout={handleLogout} />
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger>
                <Button variant="ghost" size="icon" className="lg:hidden text-gray-400 hover:text-white"><Menu className="h-5 w-5" /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 bg-gray-900 border-gray-800">
                <Sidebar portal={portal} currentPath={pathname} user={user} onLogout={handleLogout} />
              </SheetContent>
            </Sheet>
            <nav className="flex items-center gap-1 text-sm">
              {breadcrumbs.map((b, i) => (
                <span key={b.href} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3 w-3 text-gray-600" />}
                  <span className={b.isLast ? 'text-white font-medium' : 'text-gray-500'}>{b.label}</span>
                </span>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-white">{user.nombre} {user.apellido}</p>
                  <p className="text-xs text-gray-500">{portal.rolEncabezado ?? portal.rol}</p>
                </div>
                <Link href={`${portal.base}/configuracion`}>
                  <Avatar className={`h-9 w-9 cursor-pointer hover:ring-2 ${acento.anillo} transition-all`}>
                    <AvatarFallback className={`${acento.solido} text-white text-sm font-bold`}>{user.nombre?.[0]}{user.apellido?.[0]}</AvatarFallback>
                  </Avatar>
                </Link>
              </>
            )}
          </div>
        </header>
        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
