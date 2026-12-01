/* =====================================================================
   1) TUS IMÁGENES
   Copia tus archivos dentro de la carpeta  img/  con ESTOS nombres.
   Si usas otro nombre o formato (.jpg, .webp), cámbialo aquí.
   Mientras no exista el archivo, el espacio queda vacío.
   ===================================================================== */
const IMAGENES = {
  logo:       'img/logo.png',              // Logotipo (carga y bienvenida)
  logoHorizontal: 'img/logo-horizontal.png', // Logotipo del encabezado
  fondo:      'img/fondo.jpg',             // Fondo de carga y bienvenida

  futbol:     'img/futbol.jpg',            // Publicidad: torneo de fútbol
  basquet:    'img/basquet.jpg',           // Publicidad: academia de básquetbol
  oferta:     'img/cat-gimnasios.jpg',
  refuerza:   'img/refuerza.jpg',
  inscribete: 'img/inscribete.jpg',
  gymStrong:  'img/gym-strong.jpg',
  crossfit:   'img/crossfit.jpg',
  escuela:    'img/escuela-natacion.jpg',
  clubNatacion: 'img/club-natacion.jpg',
  bebidas:    'img/bebidas.jpg',
  yoga:       'img/cat-yoga.jpg',
  marciales:  'img/cat-marciales.jpg',

  catGimnasios: 'img/cat-gimnasios.jpg',
  catNatacion:  'img/cat-natacion.jpg',
  catYoga:      'img/cat-yoga.jpg',
  catJuegos:    'img/cat-juegos.jpg',
  catMarciales: 'img/cat-marciales.jpg',
  catMas:       'img/cat-mas.jpg',

  iconoGimnasios: 'img/icono-gimnasios.png',
  iconoNatacion:  'img/icono-natacion.png',
  iconoYoga:      'img/icono-yoga.png',
  iconoJuegos:    'img/icono-juegos.png',
  iconoMarciales: 'img/icono-marciales.png',
  iconoMas:       'img/icono-mas.png',

  avatar1: 'img/avatar-1.jpg',             // Galería de fotos de perfil
  avatar2: 'img/avatar-2.jpg',
  avatar3: 'img/avatar-3.jpg',
  avatar4: 'img/avatar-4.jpg',
  avatar5: 'img/avatar-5.jpg',
  avatar6: 'img/avatar-6.jpg'
};

/* 2) CATEGORÍAS */
const CATEGORIAS = [
  { id: 'gimnasios', nombre: 'Gimnasios',          img: 'catGimnasios', icono: 'iconoGimnasios' },
  { id: 'natacion',  nombre: 'Natación',           img: 'catNatacion', icono: 'iconoNatacion' },
  { id: 'yoga',      nombre: 'Yoga',               img: 'catYoga', icono: 'iconoYoga' },
  { id: 'juegos',    nombre: 'Juegos Deportivos',  img: 'catJuegos', icono: 'iconoJuegos' },
  { id: 'marciales', nombre: 'Artes Marciales',    img: 'catMarciales', icono: 'iconoMarciales' },
  { id: 'mas',       nombre: 'Más Opciones',       img: 'catMas', icono: 'iconoMas' }
];

/* 3) PRODUCTOS (piezas publicitarias)
   w y h = medidas de la imagen: así cada anuncio se muestra en su proporción
   info  = datos que aparecen escritos en la pieza
   Los precios son referenciales: cámbialos aquí.                       */
const PRODUCTOS = [
  { id: 1, foco: '100% center', zoom: 1.3, deporte: 'Fútbol', cat: 'juegos', tipo: 'Academias', titulo: 'Banner Publicitario', tema: 'Torneo Juvenil de Fútbol', precio: 40.90, img: 'futbol', w: 1200, h: 675, oferta: false,
    desc: 'Banner promocional para un torneo juvenil de fútbol.',
    info: [['Anunciante', 'Club Deportivo TAPS'], ['Dirigido a', 'A partir de los 13 años'], ['Inscripciones', 'Del 05 al 20 de enero'], ['Contacto', '+51 965 009 201']] },
  { id: 2, foco: '0% center', zoom: 1.22, deporte: 'Básquet', cat: 'juegos', tipo: 'Academias', titulo: 'Banner Publicitario', tema: 'Academia de Básquetbol', precio: 50.90, img: 'basquet', w: 1200, h: 675, oferta: true,
    desc: 'Banner promocional para una academia de básquetbol.',
    info: [['Anunciante', 'Batstart'], ['Inscripciones', '5 de enero'], ['Promoción', '50 %'], ['Contacto', '+51 965 009 201']] },
  { id: 3, foco: 'center', deporte: 'Gimnasio', cat: 'gimnasios', tipo: 'Centros deportivos', titulo: 'Cartel Publicitario', tema: 'Refuerza tu vida', precio: 60.90, img: 'refuerza', w: 1080, h: 1080, oferta: false,
    desc: 'Cartel cuadrado para un gimnasio: transforma tu cuerpo y potencia tu rendimiento.',
    info: [['Anunciante', 'Gims Ports X'], ['Mensaje', '¡Empieza hoy!'], ['Contacto', '960 250 260']] },
  { id: 4, foco: '85% center', deporte: 'Gimnasio', cat: 'gimnasios', tipo: 'Publicidad', titulo: 'Banner Publicitario', tema: 'Inscríbete hoy', precio: 24.90, img: 'inscribete', w: 1376, h: 768, oferta: false,
    desc: 'Banner para abrir inscripciones: entrena sin límites.',
    info: [['Anunciante', 'Gims Sports X'], ['Estado', 'Inscripciones abiertas'], ['Contacto', '+51 965 009 201']] },
  { id: 9, deporte: 'Fitness', cat: 'gimnasios', tipo: 'Centros deportivos', titulo: 'Póster Publicitario', tema: 'Gym Fitness Strong', precio: 39.90, img: 'gymStrong', w: 487, h: 629, oferta: true,
    desc: 'Póster vertical de descuento para un club de fitness.',
    info: [['Anunciante', 'Fitness Gym Club'], ['Promoción', 'Hasta 50 % de descuento'], ['Contacto', '+1 505-646-0325']] },
  { id: 10, deporte: 'Pilates y Crossfit', cat: 'gimnasios', tipo: 'Centros deportivos', titulo: 'Afiche Publicitario', tema: 'Pilates, funcional y crossfit', precio: 44.90, img: 'crossfit', w: 465, h: 659, oferta: false,
    desc: 'Afiche vertical para presentar los servicios de un gimnasio.',
    info: [['Anunciante', 'Ensigna'], ['Servicios', 'Personal training, equipamientos, programas de fitness y nutricionistas']] },
  { id: 12, deporte: 'Bebidas deportivas', cat: 'gimnasios', tipo: 'Publicidad', titulo: 'Banner Publicitario', tema: 'Bebidas energéticas 2x1', precio: 34.90, img: 'bebidas', w: 1376, h: 768, oferta: true,
    desc: 'Banner promocional de bebidas energéticas para recepción.',
    info: [['Anunciante', 'HealthyFit'], ['Promoción', '2x1 en todas las bebidas'], ['Punto de venta', 'Recepción']] },
  { id: 5, deporte: 'Natación', cat: 'natacion', tipo: 'Centros deportivos', titulo: 'Afiche Publicitario', tema: 'Escuela de Natación', precio: 35.90, img: 'escuela', w: 375, h: 530, oferta: false,
    desc: 'Afiche vertical para anunciar nuevos grupos de natación.',
    info: [['Sesión 1', '5 de junio'], ['Sesión 2', '10 de junio'], ['Beneficio', '7 días de prueba gratis']] },
  { id: 11, deporte: 'Natación', cat: 'natacion', tipo: 'Academias', titulo: 'Cartel Publicitario', tema: 'Club de Natación', precio: 38.90, img: 'clubNatacion', w: 940, h: 788, oferta: false,
    desc: 'Cartel con los contenidos del curso e inscripción gratis.',
    info: [['Anunciante', 'Aqua Club'], ['Inscripción', 'Gratis'], ['Fecha', '26 de agosto'], ['Horario', '9:00 a 12:00']] },
  { id: 6, deporte: 'Yoga', cat: 'yoga', tipo: 'Centros deportivos', titulo: 'Flyer Publicitario', tema: 'Centro de Yoga', precio: 29.90, img: 'yoga', w: 705, h: 435, oferta: false,
    desc: 'Flyer para clases de yoga y bienestar.', info: [] },
  { id: 7, deporte: 'Artes marciales', cat: 'marciales', tipo: 'Academias', titulo: 'Banner Publicitario', tema: 'Academia de Artes Marciales', precio: 45.90, img: 'marciales', w: 648, h: 474, oferta: false,
    desc: 'Banner para inscripciones de artes marciales.', info: [] },
  { id: 8, deporte: 'Diseño personalizado', cat: 'mas', tipo: 'Publicidad', titulo: 'Diseño Personalizado', tema: 'A tu medida', precio: 70.00, img: 'oferta', w: 600, h: 400, oferta: true,
    desc: 'Personalizamos tu publicidad según tu negocio deportivo.', info: [] }
];

/* 4) POSICIONES en "Juegos Deportivos" y "Ver todos" (como en Figma).
   Números = id del producto. cuadricula: 2 columnas; "anchos" ocupan toda la fila. */
const DISENO = {
  'Todos':              { vista: 'cuadricula', ids: [1, 2, 3, 5, 10, 4, 12, 11, 9], anchos: [3] },
  'Academias':          { vista: 'lista',      ids: [3, 2, 1], anchos: [] },
  'Centros deportivos': { vista: 'cuadricula', ids: [3, 9, 5, 10], anchos: [] },
  'Publicidad':         { vista: 'cuadricula', ids: [4, 12, 11, 9], anchos: [] }
};

/* 5) CONDICIONES Y PRIVACIDAD (texto borrador: revísalo antes de publicar) */
const CONDICIONES = [
  { titulo: 'Términos y Condiciones', casilla: 'He leído y acepto los Términos de Servicio', partes: [
    ['1. El servicio', 'GOPERS ofrece piezas publicitarias para gimnasios, academias y negocios deportivos.'],
    ['2. Tu cuenta', 'Debes dar datos correctos y cuidar tu contraseña. Eres responsable del uso de tu cuenta.'],
    ['3. Pedidos y precios', 'Los precios se muestran en soles y pueden variar según la personalización. El pedido se confirma al finalizar la compra.'],
    ['4. Entrega', 'Las piezas se entregan en formato digital: JPG, PNG o AVIF.'],
    ['5. Uso del contenido', 'Declaras tener permiso para usar los logotipos, fotos y textos que nos envíes.'],
    ['6. Cambios', 'Podemos actualizar estos términos. Te avisaremos dentro de la aplicación.']
  ] },
  { titulo: 'Política de Privacidad', casilla: 'He leído y acepto la Política de Privacidad', partes: [
    ['1. Datos que se piden', 'Nombre, correo, país y, si lo deseas, una foto de perfil.'],
    ['2. Para qué se usan', 'Para mostrar tu perfil y gestionar tus pedidos.'],
    ['3. Dónde se guardan', 'En esta demostración, solo en tu navegador. No se envían a ningún servidor y la contraseña no se guarda.'],
    ['4. Tus opciones', 'Puedes editar tu perfil o borrar todo desde Ajustes, con “Reiniciar la demostración”.'],
    ['5. Contacto', 'Escríbenos desde el chat de GOPERS Comunicaciones.']
  ] }
];

const FORMATOS = ['Formatos: JPG, PNG y AVIF', 'Tamaños: web, redes y físico', 'Entrega inmediata'];

/* Lado mayor de cada tamaño; el otro se calcula con la proporción del anuncio */
const TAMANOS = [
  { uso: 'Web',    lado: 1920, unidad: 'px' },
  { uso: 'Redes',  lado: 1080, unidad: 'px' },
  { uso: 'Físico', lado: 100,  unidad: 'cm' }
];

const PAISES = ['Perú', 'Argentina', 'Bolivia', 'Chile', 'Colombia', 'Ecuador', 'México', 'España', 'Otro'];

/* 4) CONVERSACIONES DEL CHAT SIMULADO */
const CHATS_INICIALES = [
  { id: 'gopers', nombre: 'GOPERS Comunicaciones', mensajes: [{ yo: false, texto: '¡Hola! Somos GOPERS. ¿Qué pieza publicitaria necesitas hoy?' }] }
];
