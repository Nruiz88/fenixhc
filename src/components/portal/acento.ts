// Color de cada portal. Las clases van enteras: Tailwind no encuentra las que se
// arman por partes.
export const ACENTOS = {
  rojo: {
    solido: 'bg-[#DC2626]',
    activo: 'bg-[#DC2626] text-white shadow-lg shadow-[#DC2626]/20',
    anillo: 'hover:ring-[#DC2626]/50',
    icono: 'text-[#DC2626]',
    boton: 'bg-[#DC2626] hover:bg-[#B91C1C]',
    degradado: 'from-[#DC2626] to-[#7F1D1D]',
    etiqueta: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30',
  },
  azul: {
    solido: 'bg-blue-600',
    activo: 'bg-blue-600 text-white shadow-lg shadow-blue-600/20',
    anillo: 'hover:ring-blue-500/50',
    icono: 'text-blue-400',
    boton: 'bg-blue-600 hover:bg-blue-700',
    degradado: 'from-blue-500 to-indigo-600',
    etiqueta: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
} as const;

export type Acento = keyof typeof ACENTOS;
