'use client';
import { useState, useEffect } from 'react';
import { udb } from '@/lib/userQuery';
import { Card, CardContent } from '@/components/ui/card';
import { User, AlertCircle, Calendar, Image } from 'lucide-react';
import Link from 'next/link';

export default function SocioAdherenteDashboard() {
  const [perfil, setPerfil] = useState<any>(null);
  const [notifs, setNotifs] = useState<any[]>([]);

  useEffect(() => {
    udb.select('perfiles', '*', undefined, { single: true }).then(({ data }) => setPerfil(data));
    // El endpoint ya filtra por rol en servidor.
    udb.view('usuario_notificaciones', { limit: 3 }).then(({ data }) => setNotifs(data || []));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Hola, {perfil?.nombre || '...'}</h1>
        <p className="text-gray-400 mt-1">Resumen de tu cuenta</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          { label: 'Mi Perfil', href: '/socio-adherente/perfil', icon: User, color: 'bg-blue-500/10 text-blue-400' },
          { label: 'Fotos', href: '/socio-adherente/fotos', icon: Image, color: 'bg-violet-500/10 text-violet-400' },
          { label: 'Reservas', href: '/socio-adherente/reservas', icon: Calendar, color: 'bg-amber-500/10 text-amber-400' },
        ].map((a) => (
          <Link key={a.href} href={a.href}>
            <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-all cursor-pointer group">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${a.color} group-hover:scale-110 transition-transform`}>
                  <a.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-white">{a.label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Notifications */}
      <Card className="bg-gray-900 border-gray-800">
        <div className="px-6 py-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2"><AlertCircle className="h-4 w-4 text-amber-400" /> Notificaciones</h2>
        </div>
        <CardContent className="p-0">
          {notifs.length > 0 ? (
            <div className="divide-y divide-gray-800">
              {notifs.map((n: any) => (
                <div key={n.id} className="px-6 py-4 hover:bg-gray-800/50 transition-colors">
                  <p className="text-sm font-medium text-white">{n.titulo}</p>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{n.mensaje}</p>
                </div>
              ))}
            </div>
          ) : <div className="px-6 py-8 text-center text-gray-500 text-sm">Sin notificaciones</div>}
        </CardContent>
      </Card>
    </div>
  );
}
