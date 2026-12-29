'use client';
import { LayoutDashboard, User, Image, Calendar, Bell, Settings } from 'lucide-react';
import { PortalLayout, type ConfigPortal } from '@/components/portal/PortalLayout';

const PORTAL: ConfigPortal = {
  base: '/socio-cadete',
  titulo: 'Portal Socio Cadete',
  rol: 'Socio Cadete',
  rolEncabezado: 'Jugador',
  acento: 'azul',
  nav: [
    { label: 'Dashboard', seccion: 'dashboard', icon: LayoutDashboard },
    { label: 'Mi Perfil', seccion: 'perfil', icon: User },
    { label: 'Galería', seccion: 'galeria', icon: Image },
    { label: 'Reservas', seccion: 'reservas', icon: Calendar },
    { label: 'Notificaciones', seccion: 'notificaciones', icon: Bell },
    { label: 'Configuración', seccion: 'configuracion', icon: Settings },
  ],
};

export default function SocioCadeteLayout({ children }: { children: React.ReactNode }) {
  return <PortalLayout portal={PORTAL}>{children}</PortalLayout>;
}
