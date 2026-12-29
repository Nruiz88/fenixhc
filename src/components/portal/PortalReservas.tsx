'use client';
import { useState, useEffect } from 'react';
import { udb } from '@/lib/userQuery';
import { fecha } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Calendar, Clock, Plus } from 'lucide-react';
import { ACENTOS, type Acento } from './acento';

export function PortalReservas({ titulo, descripcion, acento: color = 'rojo' }: {
  titulo: string;
  descripcion: string;
  acento?: Acento;
}) {
  const acento = ACENTOS[color];
  const [reservas, setReservas] = useState<any[]>([]);
  const [canchas, setCanchas] = useState<any[]>([]);
  const [form, setForm] = useState({ cancha_id: '', fecha: '', hora_inicio: '', hora_fin: '' });
  useEffect(() => { load(); }, []);
  async function load() {
    const { data: c } = await udb.select('canchas', '*'); setCanchas((c || []).filter((ca: any) => ca.activa));
    const { data: r } = await udb.view('usuario_reservas'); setReservas(r || []);
  }
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await udb.insert('reservas', { cancha_id: form.cancha_id, fecha: form.fecha, hora_inicio: form.hora_inicio, hora_fin: form.hora_fin });
    if (error) toast.error(error); else { toast.success('Reserva creada'); setForm({ cancha_id: '', fecha: '', hora_inicio: '', hora_fin: '' }); load(); }
  };
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">{titulo}</h1><p className="text-gray-400 text-sm mt-1">{descripcion}</p></div>
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="border-b border-gray-800 pb-3"><CardTitle className="text-white text-base flex items-center gap-2"><Plus className={`h-4 w-4 ${acento.icono}`} /> Nueva Reserva</CardTitle></CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2"><Label className="text-gray-400 text-sm">Cancha</Label><Select value={form.cancha_id} onValueChange={(v) => v && setForm({ ...form, cancha_id: v })} items={canchas.map((c: any) => ({ value: c.id, label: c.nombre }))}><SelectTrigger className="bg-gray-800 border-gray-700 text-white"><SelectValue placeholder="Seleccionar" /></SelectTrigger><SelectContent>{canchas.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label className="text-gray-400 text-sm">Fecha</Label><Input type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} className="bg-gray-800 border-gray-700 text-white" required /></div>
            <div className="space-y-2"><Label className="text-gray-400 text-sm">Inicio</Label><Input type="time" value={form.hora_inicio} onChange={e => setForm({ ...form, hora_inicio: e.target.value })} className="bg-gray-800 border-gray-700 text-white" required /></div>
            <div className="space-y-2"><Label className="text-gray-400 text-sm">Fin</Label><Input type="time" value={form.hora_fin} onChange={e => setForm({ ...form, hora_fin: e.target.value })} className="bg-gray-800 border-gray-700 text-white" required /></div>
            <Button type="submit" className={`self-end ${acento.boton}`}>Reservar</Button>
          </form>
        </CardContent>
      </Card>
      {reservas.length > 0 && (
        <div className="space-y-3">
          {reservas.map((r) => (
            <Card key={r.id} className="bg-gray-900 border-gray-800">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${acento.degradado} flex items-center justify-center text-white shrink-0`}><Calendar className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm font-medium text-white">{r.canchas?.nombre || 'Cancha'}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{fecha(r.fecha)}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{r.hora_inicio.slice(0, 5)} - {r.hora_fin.slice(0, 5)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-14 sm:ml-0">
                  <Badge variant={r.estado === 'confirmada' ? 'default' : 'secondary'} className={r.estado === 'confirmada' ? acento.etiqueta : 'bg-gray-500/10 text-gray-400 border-gray-500/30'}>{r.estado}</Badge>
                  {r.estado === 'confirmada' && <Button variant="ghost" size="sm" onClick={async () => { await udb.update('reservas', { estado: 'cancelada' }, { id: r.id }); load(); }} className="text-gray-500 hover:text-red-400">Cancelar</Button>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
