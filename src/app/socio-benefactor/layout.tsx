'use client';
import { LayoutDashboard, User, Users, DollarSign, Image, Calendar, Bell, Settings } from 'lucide-react';
import { PortalLayout, type ConfigPortal } from '@/components/portal/PortalLayout';

const PORTAL: ConfigPortal = {
  base: '/socio-benefactor',
  titulo: 'Portal Socio',
  rol: 'Socio Benefactor',
  nav: [
    { label: 'Dashboard', seccion: 'dashboard', icon: LayoutDashboard },
    { label: 'Mi Perfil', seccion: 'perfil', icon: User },
    { label: 'Mis Hijos', seccion: 'hijos', icon: Users },
    { label: 'Pagos', seccion: 'pagos', icon: DollarSign },
    { label: 'Fotos', seccion: 'fotos', icon: Image },
    { label: 'Reservas', seccion: 'reservas', icon: Calendar },
    { label: 'Notificaciones', seccion: 'notificaciones', icon: Bell },
    { label: 'Configuración', seccion: 'configuracion', icon: Settings },
  ],
};

export default function SocioBenefactorLayout({ children }: { children: React.ReactNode }) {
  return <PortalLayout portal={PORTAL}>{children}</PortalLayout>;
}
