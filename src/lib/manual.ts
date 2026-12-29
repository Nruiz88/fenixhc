import type { Modulo } from './roles';
import type { Capacidad } from './capacidades';

// Manual de uso del panel, para quien entra sin conocer el sistema.
//
// POR QUÉ ESTO ES UN ARCHIVO DE DATOS Y NO PÁGINAS SUELTAS
//
// Dos razones, y las dos son para que no se rompa.
//
// La primera es que el manual se filtra con la misma matriz de permisos que el
// resto del panel (`tieneModulo` y `puede`). Si el manual dijera "cargá un
// comunicado" a alguien que no puede, el manual estaría mintiendo y la persona
// se frustraría en el momento exacto en que necesita ayuda. Cada tarea declara
// para quién es y la pantalla la esconde si ese rol no puede.
//
// La segunda es que cada tarea enlaza a la pantalla de la que habla. Si una
// pantalla se renombra o se mueve, el enlace avisa en vez de mandar a alguien
// a un 404.
//
// POR QUÉ ESTÁ DIVIDIDO EN TEMAS Y NO EN PANTALLAS
//
// El menú del panel está ordenado por dónde vive cada cosa, que es lo que
// importa cuando ya sabés qué pantalla estás buscando. Este manual está
// ordenado por qué querés hacer algo. Son dos caminos distintos y el segundo es
// el que sirve el primer día.
//
// "Quiero cobrar la cuota de marzo" y "quiero saber cuánto entró en el mes" son
// dos intenciones, aunque las dos terminen en el mismo lugar. Acá están
// separadas; en el menú del panel, juntas.
//
// CÓMO MANTENERLO
//
// Cuando agregues una pantalla nueva al panel, agregala acá. Si no está, quien
// la use no encuentra nada en la ayuda y vuelve a preguntar. El test
// `tests/manual.test.ts` verifica que toda pantalla del panel tenga su tarea.

export interface PasoManual {
  /** Qué hacer. En una línea, en imperativo. */
  texto: string;
  /** Detalle opcional: por qué, o qué pasa si se hace mal. */
  nota?: string;
}

export interface TareaManual {
  /** Identificador único, para el ancla en la URL. */
  id: string;
  titulo: string;
  /** Qué resuelve, en una línea. Es lo que la persona lee en el índice. */
  resumen: string;
  /** A qué pantalla lleva. */
  ruta: string;
  /** Módulo del panel. Si está, solo quien tenga ese módulo ve la tarea. */
  modulo?: Modulo;
  /**
   * La tarea es solo para el rol `admin`.
   *
   * El módulo `configuracion` lo comparten admin y presidente, pero hay
   * pantallas dentro de ese módulo que solo el admin puede abrir (por ejemplo,
   * las credenciales de MercadoPago). Sin este filtro, el manual le mostraría
   * al presidente una tarea que la API le va a rechazar.
   */
  soloAdmin?: boolean;
  /** Capacidad de junta. Si está, se filtra además por la matriz de capacidades. */
  capacidad?: Capacidad;
  pasos: PasoManual[];
  /**
   * Un caso concreto con números reales del club.
   *
   * Existe por una razón: un ejemplo enseña la forma del resultado más rápido
   * que una instrucción. "Aprobá el comprobante" no dice cuánto tiene que dar;
   * "Ana subió el de marzo por $78.750, que es la cuota con el recargo del día
   * 10" sí. Y cuando la persona ve un número que no coincide, sabe que algo no
   * anda antes de aprobar algo que no era.
   */
  ejemplo?: string;
  /** Lo que sale mal si no se sabe. Se muestran destacados. */
  avisos?: string[];
}

export interface SeccionManual {
  titulo: string;
  /** Una frase de qué agrupa esta sección. */
  intro: string;
  /** Nombre del ícono de lucide. El índice lo usa de guía. */
  icono: string;
  tareas: TareaManual[];
}

export const MANUAL: SeccionManual[] = [
  {
    titulo: 'Primeros pasos',
    intro: 'Lo primero que hacés al entrar. Son tres cosas y conviene hacerlas en este orden.',
    icono: 'Sparkles',
    tareas: [
      {
        id: 'tu-cuenta',
        titulo: 'Cambiar tu contraseña y completar tus datos',
        resumen: 'Lo primero que tenés que hacer al entrar por primera vez.',
        ruta: '/admin/configuracion',
        pasos: [
          { texto: 'Entrá a «Configuración» y elegí la pestaña «Mi cuenta».' },
          { texto: 'Escribí la contraseña nueva y repetila en el segundo campo.' },
          { texto: 'Presioná «Guardar cambios».' },
          {
            texto: 'Completá tu teléfono y tu correo de contacto si faltan.',
            nota: 'El club avisa por correo. Si el tuyo está mal, no te llega nada.',
          },
        ],
        avisos: [
          'La contraseña no te la muestra nadie. Si la perdés, usá «Olvidaste tu clave?» en la pantalla de ingreso. El club no puede dártela.',
        ],
      },
      {
        id: 'que-veo',
        titulo: 'Entender qué podés ver y qué no',
        resumen: 'Cada cargo ve una parte distinta del panel. No es un error si falta algo.',
        ruta: '/admin/dashboard',
        pasos: [
          {
            texto: 'Mirá el menú de la izquierda: solo te aparecen las secciones que te tocan.',
            nota:
              'El tesorero no ve «Comunicados» y el secretario no ve «Contabilidad». No es que esté roto.',
          },
          {
            texto: 'Este manual también se acomoda: solo te muestra las tareas que podés hacer.',
            nota: 'Lo que no está acá es porque no lo vas a poder hacer.',
          },
        ],
      },
      {
        id: 'buscar',
        titulo: 'Encontrar algo rápido',
        resumen: 'Todas las pantallas tienen buscador arriba, y este manual también.',
        ruta: '/admin/dashboard',
        pasos: [
          { texto: 'Escribí en el campo de búsqueda de la pantalla.' },
          {
            texto: 'Para limpiar el filtro, presioná «Limpiar».',
            nota: 'Ese botón solo aparece cuando hay algo escrito.',
          },
        ],
      },
    ],
  },

  {
    titulo: 'Socios y jugadores',
    intro: 'Quiénes son las personas del club. Toda alta se hace desde acá.',
    icono: 'Users',
    tareas: [
      {
        id: 'crear-usuario',
        titulo: 'Crear la cuenta de un socio o de un directiva',
        resumen: 'Es el único lugar donde se dan de alta las personas.',
        ruta: '/admin/usuarios',
        modulo: 'usuarios',
        pasos: [
          { texto: 'Entrá a «Usuarios».' },
          { texto: 'Presioná «Crear usuario».' },
          { texto: 'Completá nombre, apellido, correo y DNI.' },
          {
            texto: 'Elegí el rol.',
            nota:
              'El rol decide qué ve esa persona. No es un detalle: define si puede ver los DNI de los socios o los números de la caja.',
          },
          {
            texto: 'Dejá la contraseña que aparece y presioná «Listo».',
            nota:
              'Copiá esa contraseña y pasásela a la persona por un canal seguro. Si la perdés, no la vas a poder recuperar: hay que crear otra cuenta.',
          },
        ],
        ejemplo:
          'Para cargar a la mamá de un pibe de 11 años: rol «Socio benefactor». La cuenta del pibe se crea aparte, y la cuenta de la mamá es la que sostiene los pagos.',
        avisos: [
          'La cuenta queda sin email verificado, así que la persona no puede entrar hasta que confirme el correo que le mandamos.',
          'El correo tiene que ser real y de la persona. El club se comunica con los socios ahí.',
          'Los menores de edad no pueden abrir su propia cuenta. La crea la madre, el padre o el tutor.',
        ],
      },
      {
        id: 'editar-rol',
        titulo: 'Cambiar el rol de una persona',
        resumen: 'Cuando alguien de la directiva cambia de cargo.',
        ruta: '/admin/usuarios',
        modulo: 'usuarios',
        pasos: [
          { texto: 'En «Usuarios», presioná «Editar usuario» en la fila de esa persona.' },
          {
            texto: 'En la solapa «Rol y permisos», marcá o desmarcá los roles.',
            nota: 'Están agrupados en comisión directiva, revisión de cuentas y socios. Los datos y la contraseña están en la otra solapa.',
          },
          { texto: 'Presioná «Guardar cambios».' },
        ],
        avisos: [
          'Los revisores de cuentas ven pagos, finanzas, reportes y contabilidad, pero no pueden cargar, aprobar ni borrar nada.',
          'El socio adherente entra a su portal con perfil, reservas, fotos y avisos. No tiene jugadores ni cuotas a cargo.',
          'El cambio de rol no reinicia la sesión abierta. Si querés que deje de ver lo que ya no le toca, que vuelva a entrar.',
        ],
      },
      {
        id: 'eliminar-usuario',
        titulo: 'Eliminar una cuenta',
        resumen: 'Para altas equivocadas o cuentas que nunca se usaron.',
        ruta: '/admin/usuarios',
        modulo: 'usuarios',
        pasos: [
          { texto: 'En «Usuarios», presioná el tacho de basura en la fila de esa persona.' },
          { texto: 'Revisá el nombre y el correo antes de confirmar.' },
          { texto: 'Presioná «Eliminar cuenta».' },
        ],
        avisos: [
          'Esto borra la cuenta y la ficha. No se puede deshacer.',
          'Si la persona tiene cuotas, recibos o avisos enviados, el sistema no la deja eliminar: usá «Dar de baja» en Datos personales. La baja conserva la contabilidad.',
          'No podés eliminar tu propia cuenta ni dejar al club sin administradores.',
        ],
      },
      {
        id: 'vincular-familia',
        titulo: 'Vincular un socio con su jugador',
        resumen: 'Sin este vínculo, las cuotas no se le pueden imputar a nadie.',
        ruta: '/admin/links-familia',
        modulo: 'familias',
        pasos: [
          { texto: 'Entrá a «Vínculos familiares».' },
          { texto: 'Presioná «Vincular» en la fila del jugador.' },
          { texto: 'Elegí el socio benefactor y qué vínculo es: padre, madre o tutor.' },
          { texto: 'Confirmá.' },
          {
            texto: 'Repetí por cada jugador que tenga.',
            nota: 'Un socio puede tener varios jugadores vinculados.',
          },
        ],
        ejemplo:
          'Martín juega en los CADETES y su mamá es socia benefactora. El vínculo hace que la cuota de marzo se le muestre a ella en su portal y no al pibe.',
        avisos: [
          'Desvincular no borra las cuotas ya emitidas: solo deja de imputarlas a ese vínculo.',
        ],
      },
      {
        id: 'jugador-falta',
        titulo: 'Cuando no aparece un jugador',
        resumen: 'Los jugadores nacen de una cuenta, no se crean sueltos.',
        ruta: '/admin/links-familia',
        modulo: 'familias',
        pasos: [
          {
            texto: 'El jugador tiene que tener una cuenta propia en «Usuarios».',
            nota: 'Se crea primero la cuenta y después el jugador aparece solo en «Jugadores».',
          },
          { texto: 'Después vas a «Vínculos familiares» para asociarlo a quien responde por las cuotas.' },
        ],
      },
      {
        id: 'ver-socios',
        titulo: 'Buscar el contacto de un socio',
        resumen: 'Teléfono y correo de quien responde por las cuotas.',
        ruta: '/admin/socios',
        modulo: 'socios',
        pasos: [
          { texto: 'Entrá a «Socios Benefactores».' },
          { texto: 'Buscá por nombre o DNI.' },
          {
            texto: 'Usá el teléfono o el correo de la fila para avisarle.',
            nota: 'Estos son los datos por los que el club se comunica con las familias.',
          },
        ],
        avisos: [
          'El alta de un socio no se hace acá: se crea la cuenta en «Usuarios». Esta pantalla es solo para consultar.',
        ],
      },
      {
        id: 'asignar-beca',
        titulo: 'Asignar una beca a un jugador',
        resumen: 'Descuenta la cuota del jugador y quita el recargo por pago tardío.',
        ruta: '/admin/becados',
        modulo: 'socios',
        pasos: [
          { texto: 'Entrá a «Becados».' },
          { texto: 'Buscá al jugador por nombre, DNI o socio.' },
          { texto: 'Elegí el porcentaje en la fila del jugador: 25%, 50% o 100%.' },
          {
            texto: 'El cambio se guarda al instante.',
            nota: 'Las cuotas pendientes de ese jugador se recalculan con el nuevo importe.',
          },
        ],
        ejemplo:
          'Un jugador con beca del 50% y una cuota de $75.000 paga $37.500, y si se atrasa no se le suma recargo.',
        avisos: [
          'Las cuotas ya pagadas no se modifican: la beca rige para las pendientes y las que se emitan después.',
          'Con una beca del 100% la cuota del mes queda en $0 y se marca como pagada, para que no aparezca como deuda.',
        ],
      },
      {
        id: 'ver-jugadores',
        titulo: 'Ver el estado de inscripción de los jugadores',
        resumen: 'Quién está activo y a quién le falta documentación.',
        ruta: '/admin/jugadores',
        modulo: 'jugadores',
        pasos: [
          { texto: 'Entrá a «Jugadores».' },
          {
            texto: 'Usá «Solo activos» para dejar de ver los que ya no están.',
          },
          {
            texto: 'Desde el botón «Legajos» de arriba pasás al historial de cualquiera de ellos.',
          },
        ],
        avisos: [
          'Esta pantalla no da de alta jugadores: cada uno nace de una cuenta creada en «Usuarios».',
        ],
      },
      {
        id: 'ver-legajo',
        titulo: 'Ver todo el historial de un jugador',
        resumen: 'Datos, familia y cuotas, de un jugador, en una pantalla.',
        ruta: '/admin/legajos',
        modulo: 'legajos',
        pasos: [
          { texto: 'Entrá a «Legajos».' },
          { texto: 'Buscá por nombre o DNI y presioná el jugador en la lista.' },
        ],
        ejemplo:
          'Arriba te muestra cuántas cuotas se emitieron, cuánto se cobró y cuánto falta. Abajo, el historial mes por mes con la fecha en que se pagó cada una.',
      },
    ],
  },

  {
    titulo: 'Cuotas y cobros',
    intro: 'El recorrido del pago: lo que sube el socio, lo que aprobás y cuánto recargo lleva.',
    icono: 'DollarSign',
    tareas: [
      {
        id: 'aprobar-pago',
        titulo: 'Aprobar un comprobante que subió un socio',
        resumen: 'Lo más frecuente del mes. El socio sube el comprobante y vos lo aprobás.',
        ruta: '/admin/pagos',
        modulo: 'pagos',
        pasos: [
          { texto: 'Entrá a «Pagos de cuotas».' },
          {
            texto: 'Presioná «Verlas» en el aviso de comprobantes pendientes.',
            nota: 'El aviso aparece arriba del todo cuando hay alguno sin resolver.',
          },
          {
            texto: 'Revisá el comprobante con «Ver comprobante de …».',
            nota: 'Fijate que el monto coincida con lo que dice el sistema y que la imagen se lea.',
          },
          {
            texto: 'Si está bien, presioná «Aprobar».',
            nota: 'Se descuenta de lo pendiente y queda registrado quién aprobó y cuándo.',
          },
          { texto: 'Si no sirve, presioná «Rechazar».' },
        ],
        ejemplo:
          'Ana subió el comprobante de marzo por $78.750. La cuota base es $75.000 y pasó del día 10, así que el sistema pide $78.750. Si la imagen dice $78.750, aprobá.',
        avisos: [
          'Aprobar sin mirar el comprobante es la forma más fácil de que un pago mal cargado pase inadvertido.',
          'Si el monto del comprobante no coincide con el calculado, el sistema usa el del comprobante. Revisalo antes de aprobar.',
        ],
      },
      {
        id: 'pago-otro-canal',
        titulo: 'Registrar un pago que no vino por el sistema',
        resumen: 'Transferencia, efectivo en secretaría, pago en persona.',
        ruta: '/admin/pagos',
        modulo: 'pagos',
        pasos: [
          { texto: 'En «Pagos de cuotas», presioná «Registrar pago».' },
          { texto: 'Elegí la familia y el tipo de socio.' },
          { texto: 'Elegí el mes y el año.' },
          {
            texto: 'Revisá el monto: viene precargado con el valor de la cuota de ese tipo de socio.',
            nota: 'Se puede cambiar si hace falta, por ejemplo si negociaron un mes.',
          },
          { texto: 'Presioná «Aprobar pago».' },
        ],
        ejemplo:
          'La cuota de febrero era $70.000 ese mes. La transfirió el día 3, así que no pasó ningún hito de recargo: queda pagada por $70.000 exactos.',
        avisos: [
          'El recargo por atraso se calcula solo según los tramos vigentes y se suma al monto.',
        ],
      },
      {
        id: 'recargo-atraso',
        titulo: 'Entender y cambiar el recargo por atraso',
        resumen: 'Por qué un socio debe más de lo que dice la cuota.',
        ruta: '/admin/configuracion/cuotas',
        modulo: 'configuracion',
        pasos: [
          { texto: 'Entrá a «Configuración» y elegí la pestaña «Cuotas y vencimientos».' },
          {
            texto: 'En «Monto de la cuota» editás el precio de cada tipo de socio (cadete, activo y benefactor) y presionás «Guardar cambios».',
            nota: 'Ese valor es el que se precarga al emitir cuotas y al registrar un pago, según el tipo que elijas.',
          },
          {
            texto: 'En «Recargo por atraso» vas a ver los tramos: día del mes y porcentaje.',
            nota: 'Para cambiar un porcentaje, editá el campo y presioná «Guardar cambios».',
          },
          {
            texto: 'Si necesitás un tramo nuevo, presioná «Agregar tramo».',
            nota: 'Cada fila muestra abajo cuánto quedaría la cuota con ese recargo, antes de guardar nada.',
          },
        ],
        ejemplo:
          'Los tramos cargados hoy son el día 10 con +5%, el día 20 con +10% y el día 30 con +20%. Una cuota de $75.000 vencida después del día 10 se cobra $78.750; después del 20, $82.500.',
        avisos: [
          'El día se cuenta sobre el mes SIGUIENTE al de la cuota. La cuota de marzo se vence el 10 de abril. Es lo que más confunde cuando uno empieza.',
          'Cambiar el recargo NO cambia lo ya cobrado: solo afecta a las cuotas pendientes.',
          'Cambiar el monto de un tipo de socio tampoco modifica las cuotas ya emitidas. Solo cambia el valor que se precarga la próxima vez.',
          'Solo el presidente y el administrador pueden cambiar estos números.',
        ],
      },
      {
        id: 'cobros-mercadopago',
        titulo: 'Configurar los cobros online con MercadoPago',
        resumen: 'Para que el socio pague la cuota desde el portal y quede acreditada sola.',
        ruta: '/admin/configuracion/mercadopago',
        modulo: 'configuracion',
        soloAdmin: true,
        pasos: [
          { texto: 'Entrá a «Configuración» y elegí la pestaña «Cobros online».' },
          {
            texto: 'Pegá el Access Token de tu aplicación de MercadoPago.',
            nota: 'Está en MercadoPago Developers → tu aplicación → Credenciales.',
          },
          {
            texto: 'Copiá la «URL de notificaciones» que muestra la pantalla y pegala en MercadoPago Developers → tu aplicación → Webhooks, evento «Pagos».',
          },
          {
            texto: 'Copiá también el secreto de firma que muestra MercadoPago y pegalo en «Secreto del webhook».',
            nota: 'Es recomendable: sin secreto el webhook igual se valida consultando el pago, pero con secreto se descarta antes cualquier aviso falso.',
          },
          {
            texto: 'Activá «Cobros online habilitados» y presioná «Guardar cambios».',
            nota: 'El botón de pago aparece en «Mis cuotas» del portal del socio.',
          },
          {
            texto: 'Revisá «Últimos cobros online». Lo aprobado marca la cuota como pagada; lo que quedó «en revisión» necesita que lo mires.',
          },
        ],
        avisos: [
          'Esta pestaña solo la ve el administrador. El presidente no puede entrar aunque tenga el módulo Configuración.',
          'El Access Token y el secreto se guardan cifrados. El token completo no se vuelve a mostrar: si se pierde, se genera uno nuevo en MercadoPago.',
          'Con credenciales de una cuenta de prueba los pagos no mueven dinero real. Ojo: las credenciales de prueba pueden empezar con APP_USR- o TEST-; lo que importa es la cuenta, no el prefijo.',
          'El webhook necesita que APP_URL sea la dirección pública https: MercadoPago no puede llamar a localhost.',
          'Una cuota con comprobante de transferencia en revisión no se puede pagar online, para que la familia no pague dos veces.',
        ],
      },
    ],
  },

  {
    titulo: 'Caja y números',
    intro: 'Lo que no viene de socios, y los números que necesita la contadora.',
    icono: 'PieChart',
    tareas: [
      {
        id: 'registrar-gasto',
        titulo: 'Cargar un gasto o un ingreso que no es una cuota',
        resumen: 'Alquiler, luz, insumos, platillos de la barra.',
        ruta: '/admin/finanzas',
        modulo: 'finanzas',
        pasos: [
          { texto: 'Entrá a «Finanzas».' },
          {
            texto: 'Presioná «Registrar gasto» o «Registrar ingreso», según corresponda.',
          },
          { texto: 'Completá la fecha, el concepto y el monto.' },
          { texto: 'Guardá.' },
          {
            texto: 'Para deshacer, usá «Eliminar {concepto}» en la fila.',
            nota: 'Pide confirmación.',
          },
        ],
        ejemplo:
          'La cuota deetskán del club no va acá: va en «Pagos de cuotas». Acá entra todo lo demás, como los $180.000 de luz de marzo.',
        avisos: [
          'Los movimientos de acá son la fuente de los números de «Contabilidad». Lo que no se carga acá, no aparece en los reportes.',
        ],
      },
      {
        id: 'ver-contabilidad',
        titulo: 'Ver cómo viene el mes',
        resumen: 'Cuánto entró, cuánto salió, cuánto falta y a quién.',
        ruta: '/admin/contabilidad',
        modulo: 'contabilidad',
        pasos: [
          { texto: 'Entrá a «Contabilidad».' },
          { texto: 'Elegí el período si no es el que necesitás.' },
          { texto: 'Presioná «Aplicar».' },
          { texto: '«Ver movimientos» abre el detalle de cada movimiento.' },
          { texto: '«Exportar» baja el período completo.' },
        ],
        ejemplo:
          'Si el informe dice "cobrado $2.850.000" y en la pantalla de pagos hay $450.000 pendientes, la diferencia son cuotas que se emitieron y todavía no entraron.',
      },
      {
        id: 'reportes-csv',
        titulo: 'Bajar los datos en planilla',
        resumen: 'Para revisar con calma o pasarlos a la contadora.',
        ruta: '/admin/reportes',
        modulo: 'reportes',
        pasos: [
          { texto: 'Entrá a «Reportes».' },
          { texto: 'Elegí el tipo: cuotas, movimientos de caja, socios o jugadores.' },
          { texto: 'Presioná «CSV».' },
        ],
      },
    ],
  },

  {
    titulo: 'Partidos y horarios',
    intro: 'Lo que pasa en la cancha: calendario, entrenamientos y reservas.',
    icono: 'CalendarDays',
    tareas: [
      {
        id: 'cargar-partido',
        titulo: 'Cargar un partido',
        resumen: 'Sumarlo al calendario y después cargar el marcador.',
        ruta: '/admin/partidos',
        modulo: 'partidos',
        pasos: [
          { texto: 'Entrá a «Partidos».' },
          { texto: 'Presioná «Nuevo partido».' },
          { texto: 'Completá la fecha, el rival, la cancha y la hora.' },
          { texto: 'Guardá.' },
          {
            texto: 'Terminado el partido, editá la fila y cargá el marcador.',
            nota: 'El marcador es lo que muestra el resultado en la web.',
          },
        ],
        ejemplo:
          'Un partido contra Los Andes que fue de visitante: si lo cargás como local, el resultado sale al revés en el calendario de la web.',
      },
      {
        id: 'horarios',
        titulo: 'Definir los horarios de entrenamiento',
        resumen: 'Los bloques semanales que se publican en la web.',
        ruta: '/admin/horarios',
        modulo: 'horarios',
        pasos: [
          { texto: 'Entrá a «Horarios».' },
          { texto: 'Presioná «Agregar horario».' },
          { texto: 'Completá día, hora de inicio y hora de fin.' },
          {
            texto: 'El bloque queda activo apenas lo guardás.',
            nota: 'Un horario apagado desaparece de la web sin borrar nada.',
          },
        ],
        avisos: [
          'Dos bloques no pueden ocupar el mismo horario: el club se superpone y los socios no saben a cuál ir.',
        ],
      },
      {
        id: 'cancelar-reserva',
        titulo: 'Cancelar una reserva de cancha',
        resumen: 'Cancelar libera el horario para que otro lo pueda usar.',
        ruta: '/admin/reservas',
        modulo: 'reservas',
        pasos: [
          { texto: 'Entrá a «Reservas».' },
          { texto: 'Buscá la reserva con «Solo próximas» si es de este mes.' },
          { texto: 'Presioná el ícono de cancelar en la fila.' },
          { texto: 'Confirmá con «Cancelar reserva».' },
        ],
      },
    ],
  },

  {
    titulo: 'Avisos y comunicación',
    intro:
      'Tres pantallas parecidas que van a audiences distintas. Confundirlas es el error más caro acá.',
    icono: 'Megaphone',
    tareas: [
      {
        id: 'diferencia-comunicacion',
        titulo: 'Comunicado, notificación y junta: las tres no son lo mismo',
        resumen: 'Elegí bien a quién le estás escribiendo.',
        ruta: '/admin/comunicados',
        pasos: [
          {
            texto: '«Comunicados» va a la web pública.',
            nota: 'Lo ve cualquiera que entre a la página del club, sin iniciar sesión.',
          },
          {
            texto: '«Notificaciones» va al portal de los socios.',
            nota:
              'Solo la ven las personas de la categoría que elijas al publicar, y no sale del portal.',
          },
          {
            texto: '«Junta directiva» se queda adentro.',
            nota: 'Es la sección interna. Lo que se escribe ahí no sale nunca.',
          },
        ],
        ejemplo:
          'Un simulacro de incendio le interesa a todos los socios. El horario de una charla para padres, solo a los benefactores. Lo que publicás en «Comunicados» lo ve gente que ni tiene cuenta.',
      },
      {
        id: 'nuevo-comunicado',
        titulo: 'Escribir y publicar un comunicado',
        resumen: 'Un aviso para la web del club.',
        ruta: '/admin/comunicados',
        modulo: 'comunicados',
        pasos: [
          { texto: 'Entrá a «Comunicados».' },
          { texto: 'Presioná «Nuevo comunicado».' },
          { texto: 'Escribí el título y el cuerpo.' },
          {
            texto: '«Guardar borrador» guarda pero no lo ve nadie.',
            nota: 'Un comunicado sin publicar es invisible para el público.',
          },
          { texto: 'Cuando esté listo, presioná «Publicar».' },
        ],
        ejemplo:
          'El horario de la reunión de-parents. Lo escribís, lo guardás como borrador mientras lo revisa la directiva, y recién ahí lo publicás.',
        avisos: [
          'Fijate en el botón: «Guardar borrador» deja de lado, «Publicar» lo saca a la web.',
        ],
      },
      {
        id: 'nueva-notificacion',
        titulo: 'Publicar una notificación en el portal',
        resumen: 'Un aviso interno para un grupo de socios.',
        ruta: '/admin/notificaciones',
        modulo: 'notificaciones',
        pasos: [
          { texto: 'Entrá a «Notificaciones».' },
          { texto: 'Presioná «Publicar notificación».' },
          { texto: 'Elegí si es informativa o urgente.' },
          { texto: 'Elegí a quién le llega: todos, benefactores o cadetes.' },
          { texto: 'Publicá.' },
        ],
        ejemplo:
          'Un simulacro de incendio le interesa a todos los socios. El horario de una charla para padres, solo a los benefactores. Lo que publicás en «Comunicados» lo ve gente que ni tiene cuenta.',
      },
      {
        id: 'sponsors',
        titulo: 'Cargar un sponsor',
        resumen: 'Empresas que apoyan al club. Aparecen en la web.',
        ruta: '/admin/sponsors',
        modulo: 'sponsors',
        pasos: [
          { texto: 'Entrá a «Sponsors».' },
          { texto: 'Presioná «Agregar sponsor».' },
          { texto: 'Completá nombre, categoría y datos de contacto.' },
          { texto: 'Guardá.' },
          {
            texto: 'Un sponsor que ya no aporta se puede «Ocultar de la web» en vez de borrarlo.',
            nota: 'Queda el historial de lo que el club ya publicó como patrocinador.',
          },
        ],
      },
    ],
  },

  {
    titulo: 'Junta directiva',
    intro:
      'Lo del club por dentro. Los seis cargos entran, pero cada uno ve y escribe una parte distinta.',
    icono: 'Landmark',
    tareas: [
      {
        id: 'junta-comunicaciones',
        titulo: 'Escribir una comunicación interna',
        resumen: 'Un aviso para la directiva. No sale del panel.',
        ruta: '/admin/junta',
        modulo: 'junta',
        capacidad: 'publicar_comunicacion_interna',
        pasos: [
          { texto: 'Entrá a «Junta directiva».' },
          { texto: 'Elegí la pestaña «Comunicaciones internas».' },
          { texto: 'Escribí y guardá.' },
        ],
        avisos: ['El presidente y el secretario pueden escribir. Los vocales solo leen.'],
      },
      {
        id: 'junta-partes',
        titulo: 'Cargar un parte',
        resumen: 'El registro de lo que se decidió o de cómo viene la caja.',
        ruta: '/admin/junta',
        modulo: 'junta',
        capacidad: 'publicar_parte',
        pasos: [
          { texto: 'Entrá a «Junta directiva» y elegí «Partes».' },
          {
            texto: 'Elegí si es administrativo o financiero.',
            nota:
              'El tesorero solo puede cargar el financiero; el administrativo le corresponde al presidente y a la secretaría.',
          },
          { texto: 'Completá los datos y guardá.' },
        ],
        avisos: [
          'Cargar el parte financiero lo puede hacer el tesorero, aunque no pueda cargar el administrativo. Tiene `publicar_parte` igual: lo que la API revisa es el tipo del parte, no el cargo entero.',
        ],
      },
      {
        id: 'junta-seguros',
        titulo: 'Ver quién tiene el seguro al día',
        resumen: 'Adherentes, pagos y vencimientos de la cobertura médica.',
        ruta: '/admin/junta',
        modulo: 'junta',
        capacidad: 'ver_vencimientos',
        pasos: [
          { texto: 'Entrá a «Junta directiva» y elegí «Seguro».' },
          { texto: 'La lista muestra quién está al día y quién vencen.' },
          {
            texto: 'Para avisarle a una familia, buscá su teléfono en «Socios Benefactores».',
            nota:
              'El mismo teléfono está en la segunda columna del legajo, así que llegás al dato sin salir del club.',
          },
          {
            texto: 'Dejá asentada la gestión en «Partes», tipo administrativo.',
            nota: 'Así el próximo que tome el asunto sabe qué se avisó y a quién.',
          },
        ],
        avisos: [
          'El presidente, la secretaría y la tesorería ven esta pantalla. Los vocales no.',
          'El seguro se controla por mes, no por fecha de vencimiento exacta. Fijate en el período del socio antes de marcarlo al día.',
        ],
      },
      {
        id: 'junta-recibos',
        titulo: 'Emitir un recibo',
        resumen: 'Un comprobante numerado para lo que se cobró.',
        ruta: '/admin/junta',
        modulo: 'junta',
        capacidad: 'emitir_recibos',
        pasos: [
          { texto: 'Entrá a «Junta directiva» y elegí «Recibos».' },
          { texto: 'Completá a nombre de quién es y el monto.' },
          { texto: 'Emití.' },
          {
            texto: 'Un recibo se puede anular pero no se borra.',
            nota: 'Queda registrado con el motivo y quién lo anuló. Eso es a propósito: los recibos anulados son parte del registro.',
          },
        ],
        avisos: [
          'Solo el presidente y el tesorero pueden emitir recibos.',
          'La numeración es correlativa y no se reutiliza. Si anulás el R-2026-00007, el siguiente es el 00008.',
        ],
      },
      {
        id: 'junta-inventario',
        titulo: 'Registrar un préstamo de equipo',
        resumen: 'Cuando un jugador se lleva un palo, un casco o la indumentaria.',
        ruta: '/admin/junta',
        modulo: 'junta',
        capacidad: 'gestionar_inventario',
        pasos: [
          { texto: 'Entrá a «Junta directiva» y elegí «Equipos».' },
          { texto: 'Registrá el préstamo con quién y hasta cuándo.' },
          {
            texto: 'Cuando lo devuelven, marcá el préstamo como cerrado.',
          },
        ],
        avisos: [
          'Cargar y actualizar el inventario le corresponde al presidente o a la tesorería. Los vocales entran a la sección pero no tocan los equipos.',
        ],
      },
      {
        id: 'avisar-familias',
        titulo: 'Avisar a una familia que tiene algo pendiente',
        resumen: 'Les escribe a los que deben cuotas vencidas o tienen el seguro sin adherir.',
        ruta: '/admin/junta',
        modulo: 'junta',
        capacidad: 'comunicar_padres',
        pasos: [
          { texto: 'Entrá a «Junta directiva» y elegí «Avisos a familias».' },
          {
            texto: 'Revisá la lista: aparecen las familias con cuotas vencidas y con seguro sin adherir.',
            nota:
              'Lo más atrasado va primero. Podés filtrar por nombre o teléfono.',
          },
          {
            texto: 'Presioná «Avisar» en la fila de la familia.',
            nota:
              'Se abre el mensaje ya armado con los montos. Podés editarlo antes de mandarlo, y lo que se mande queda guardado.',
          },
          {
            texto: 'Revisá que los montos estén bien y presioná «Enviar aviso».',
            nota:
              'El aviso le llega a la persona en la campana de su portal, no al del jugador.',
          },
        ],
        ejemplo:
          'Ana tiene la cuota de marzo pendiente y pasó el día 10, así que figura con recargo. Si el importe del comprobante que mandara no coincide, el aviso te lo muestra en la línea de la cuota.',
        avisos: [
          'Una cuota aparece en la lista cuando ya tiene recargo aplicado, o sea desde el primer hito. Antes de eso el club todavía no puede reclamar nada.',
          'Si una familia ya tiene un aviso en el historial, la lista te muestra cuándo se le avisó, para no mandarle lo mismo dos veces.',
          'El presidente, la secretaría y la tesorería pueden mandar avisos. Los vocales pueden ver la lista pero no enviar.',
        ],
      },
      {
        id: 'junta-documentos',
        titulo: 'Ver los documentos de los legajos',
        resumen: 'Fichas, certificados y evaluaciones.',
        ruta: '/admin/junta',
        modulo: 'junta',
        capacidad: 'ver_documentos_legajo',
        pasos: [
          { texto: 'Entrá a «Junta directiva» y elegí «Documentos de legajos».' },
          {
            texto: 'Buscá por jugador, por nombre de documento o por DNI.',
          },
          { texto: 'Presioná «Abrir» para ver el documento o descargarlo.' },
          {
            texto: 'Si está marcado «Privado», es un documento que no debería circular entre toda la junta.',
          },
        ],
        avisos: [
          'Cada vez que alguien de la directiva abre un documento que no es suyo, queda registrado quién lo abrió y cuándo. No es un control interno: es lo que el club tiene que poder responder si un padre pregunta quién vio el DNI de su hijo.',
          'Podés ver que hay documentos aunque no tengas permiso para abrirlos. Bajar un DNI le corresponde al presidente o a la secretaría.',
        ],
      },
    ],
  },

  {
    titulo: 'Privacidad y menores',
    intro:
      'Lo que la ley obliga a poder responder. Si te preguntan quién vio qué, o quién pidió de baja, la respuesta tiene que estar acá.',
    icono: 'ShieldCheck',
    tareas: [
      {
        id: 'consentimientos',
        titulo: 'Revisar los consentimientos que faltan',
        resumen: 'Quién autorizó qué, y qué hay que pedirle todavía.',
        ruta: '/admin/privacidad/consentimientos',
        modulo: 'configuracion',
        pasos: [
          { texto: 'Entrá a «Datos personales» y elegí «Consentimientos y menores».' },
          {
            texto: 'Arriba están las alertas: documentación cargada sin consentimiento, y personas que se opusieron.',
            nota: 'Esas filas están marcadas y son las que hay que resolver primero.',
          },
          {
            texto: 'Para registrar un permiso, presioná «Registrar consentimiento» y elegí las finalidades.',
            nota: 'El permiso se registra con fecha y queda quién lo autorizó y a nombre de quién.',
          },
        ],
        ejemplo:
          'Marta tiene 13 años. Su mamá marcó «fotos» y «datos deportivos», pero no «documentación». El DNI no se le puede cargar hasta que alguien marque esa casilla junto a ella.',
        avisos: [
          'Un menor puede oponerse a que se usen sus datos. Si se opuso, su opinión gana, incluso si el representante autorizó.',
          'La documentación de un menor no se puede cargar sin consentimiento vigente.',
        ],
      },
      {
        id: 'solicitud-baja',
        titulo: 'Responder un pedido de baja',
        resumen: 'Una persona pidió que se borren sus datos.',
        ruta: '/admin/privacidad/solicitudes',
        modulo: 'configuracion',
        pasos: [
          { texto: 'Entrá a «Datos personales» y elegí «Solicitudes de baja».' },
          { texto: 'Revisá el pedido.' },
          {
            texto: 'Si corresponde, presioná «Aprobar y dar de baja».',
            nota: 'Se anonimizan los datos personales y se cortan los vínculos.',
          },
          {
            texto: 'Si no corresponde, presioná «Rechazar».',
            nota: 'Pide un motivo. Ese motivo queda registrado.',
          },
        ],
        avisos: [
          'La ley obliga a responder en un plazo. Hay que contestar todos los pedidos, aunque sea para rechazarlos.',
          'La baja es irreversible: anonimiza, no borra la fila. Los pagos quedan porque la contabilidad los necesita.',
        ],
      },
      {
        id: 'auditar-accesos',
        titulo: 'Ver quién consultó los datos de un socio',
        resumen: 'La obligación de poder responder quién vio qué.',
        ruta: '/admin/privacidad',
        modulo: 'configuracion',
        pasos: [
          { texto: 'Entrá a «Datos personales».' },
          {
            texto: 'Desde ahí también se puede dar de baja a una persona.',
            nota: 'La baja manual es distinta de un pedido de baja: no hace falta que nadie lo pida.',
          },
        ],
      },
    ],
  },
];