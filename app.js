/* =====================================================================
   GOPERS - Lógica de la aplicación (JavaScript puro, sin librerías)
   ===================================================================== */

/* ---------- Utilidades ---------- */
const $ = (sel) => document.querySelector(sel);
const pantalla = $('#pantalla');
const nav = $('#nav');
const modal = $('#modal');

const soles = (n) => 'S/ ' + n.toFixed(2);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const producto = (id) => PRODUCTOS.find((p) => p.id === Number(id));
const normal = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const ICONOS = {
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.500 12h.01"/>',
  categorias: '<rect x="4" y="4" width="6" height="6" rx="1.500"/><rect x="14" y="4" width="6" height="6" rx="1.500"/><rect x="4" y="14" width="6" height="6" rx="1.500"/><rect x="14" y="14" width="6" height="6" rx="1.500"/>',
  inicio: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  corazon: '<path d="M12 20s-8-4.900-8-10.600A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8 2.400C20 15.100 12 20 12 20z"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.500 4-6 8-6s7 1.500 8 6"/>',
  carrito: '<path d="M3 4h2l2.500 11h10L20 7H6"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/>',
  buscar: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>',
  adelante: '<path d="M9 5l7 7-7 7"/>',
  compartir: '<circle cx="6" cy="12" r="2.500"/><circle cx="17" cy="6" r="2.500"/><circle cx="17" cy="18" r="2.500"/><path d="M8.200 11l6.600-3.800M8.200 13l6.600 3.800"/>',
  campana: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>',
  ayuda: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .9-1 1.700M12 17h.01"/>',
  salir: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  enviar: '<path d="M4 12l16-8-6 16-3-6z"/>'
};
const icono = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`;

/* ---------- Estado (se guarda en el navegador) ---------- */
const CLAVE = 'gopers-v1';
const nuevoEstado = () => ({
  usuario: null, sesion: false, favoritos: [1, 2, 3, 4], carrito: {}, pedidos: [],
  chats: JSON.parse(JSON.stringify(CHATS_INICIALES)), notificar: true, ofertasCorreo: false, vista: 'lista'
});
let estado = nuevoEstado();
try { Object.assign(estado, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
/* Chats: el de GOPERS y los creados desde una pieza (se descartan los antiguos) */
estado.chats = estado.chats.filter((c) => c.id === 'gopers' || c.producto);
if (!estado.chats.some((c) => c.id === 'gopers')) estado.chats.unshift(...nuevoEstado().chats);
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) {} }

let ruta = { nombre: 'carga' };
let historial = [];
let fotoTemporal = '';      // foto elegida en el registro / edición
let temporizadorCarga;

/* ---------- Navegación ---------- */
const PRINCIPALES = ['chat', 'categorias', 'inicio', 'favoritos', 'perfil'];

function ir(nombre, params = {}, opciones = {}) {
  if (opciones.reiniciar || PRINCIPALES.includes(nombre)) historial = [];
  else if (!opciones.reemplazar) historial.push(ruta);
  ruta = { nombre, ...params };
  dibujar();
}
function volver() {
  ruta = historial.pop() || { nombre: estado.sesion ? 'inicio' : 'bienvenida' };
  dibujar();
}
function dibujar() {
  cerrarModal();
  pantalla.innerHTML = VISTAS[ruta.nombre]();
  dibujarNav();
  cargarImagenes(pantalla);
  if (DESPUES[ruta.nombre]) DESPUES[ruta.nombre]();
}
/* Vuelve a dibujar sin perder la posición de desplazamiento */
function refrescar() {
  const y = $('.contenido') ? $('.contenido').scrollTop : 0;
  dibujar();
  if ($('.contenido')) $('.contenido').scrollTop = y;
}

function dibujarNav() {
  const oculta = ['carga', 'bienvenida', 'terminos', 'registro', 'ingresar', 'pedido'].includes(ruta.nombre) || !estado.sesion;
  nav.hidden = oculta;
  if (oculta) return;
  const botones = [['chat', 'Chat'], ['categorias', 'Categorías'], ['inicio', 'Inicio'], ['favoritos', 'Favoritos'], ['perfil', 'Perfil']];
  const seccion = ruta.nombre === 'conversacion' ? 'chat' : PRINCIPALES.includes(ruta.nombre) ? ruta.nombre : (historial[0] || {}).nombre;
  nav.innerHTML = botones.map(([id, texto]) =>
    `<button data-ir="${id}" class="${seccion === id ? 'activo' : ''}"><i>${id === 'perfil' && estado.usuario && estado.usuario.foto
      ? `<img class="nav-foto" src="${urlFoto(estado.usuario.foto)}" alt="">`
      : icono(id === 'favoritos' ? 'corazon' : id)}</i>${texto}</button>`).join('');
}

/* ---------- Imágenes: aparecen solas si el archivo existe ---------- */
function espacio(clave, clase = '') {
  const ruta_ = IMAGENES[clave] || '';
  const archivo = ruta_.startsWith('data:') ? '' : ruta_.split('/').pop();
  return `<div class="espacio ${clase}" data-img="${clave}">${clase.includes('logo') ? '' : esc(archivo)}</div>`;
}
function cargarImagenes(raiz) {
  raiz.querySelectorAll('[data-img]').forEach((caja) => {
    const img = new Image();
    img.alt = '';
    img.onload = () => caja.replaceChildren(img);
    img.src = IMAGENES[caja.dataset.img];
  });
}

/* ---------- Piezas reutilizables ---------- */
const marca = () => `<div class="marca" aria-label="GOPERS">${espacio('logoHorizontal', 'logo logo-cabecera')}</div>`;
/* Imagen de un anuncio respetando su proporción */
const arte = (p, clase = '') => `<div class="marco ${clase}" style="--r:${(p.w / p.h).toFixed(4)}">${espacio(p.img)}</div>`;
const medida = (p, t) => {
  const r = p.w / p.h;
  const [ancho, alto] = r >= 1 ? [t.lado, t.lado / r] : [t.lado * r, t.lado];
  return `${Math.round(ancho)} × ${Math.round(alto)} ${t.unidad}`;
};
const orientacion = (p) => Math.abs(p.w / p.h - 1) < 0.02 ? 'cuadrada' : p.w > p.h ? 'horizontal' : 'vertical';
const unidades = () => Object.values(estado.carrito).reduce((a, b) => a + b, 0);

function botonCarrito() {
  const n = unidades();
  return `<button class="icono" data-ir="carrito" aria-label="Carrito">${icono('carrito')}${n ? `<span class="globo">${n}</span>` : ''}</button>`;
}
const encabezado = () => `<header class="encabezado">${marca()}
  <button class="icono" data-ir="buscar" aria-label="Buscar">${icono('buscar')}</button>${botonCarrito()}</header>`;
const encabezadoAtras = (titulo, extra = '') => `<header class="encabezado">
  <button class="icono" data-accion="volver" aria-label="Atrás">${icono('atras')}</button>
  <span class="titulo">${titulo}</span>${extra}</header>`;

const corazon = (id) => {
  const activo = estado.favoritos.includes(id);
  return `<button class="corazon ${activo ? 'activo' : ''}" data-accion="favorito" data-id="${id}" aria-label="Favorito" aria-pressed="${activo}">${icono('corazon')}</button>`;
};
const tarjeta = (p, ancha = false) => `
  <article class="tarjeta ${ancha ? 'ancha' : ''}" data-ir="detalle" data-id="${p.id}">
    ${arte(p)}
    <div class="info">
      <h3>${p.titulo}</h3><p>${p.tema}</p>
      <div class="pie"><span class="precio">Desde ${soles(p.precio)}</span>
      ${ruta.nombre === 'lista'
        ? `<button class="mini" data-accion="reenviar" data-id="${p.id}">Ver detalles</button>`
        : `<button class="mini" data-ir="detalle" data-id="${p.id}">Ver detalles</button>`}</div>
      ${corazon(p.id)}
    </div>
  </article>`;
const listado = (items, clase = '', anchos = []) => items.length
  ? `<div class="lista ${clase}">${items.map((p) => tarjeta(p, anchos.includes(p.id))).join('')}</div>`
  : '<div class="vacio">No encontramos piezas publicitarias aquí.</div>';

const buscador = (valor = '') => `<div class="buscador">${icono('buscar')}
  <input id="busqueda" type="search" placeholder="Banner, carteles o anuncios" value="${esc(valor)}" aria-label="Buscar"></div>`;

/* Los avatares se guardan como "avatar:1"; las fotos subidas, como datos */
const urlFoto = (f) => f.startsWith('avatar:') ? IMAGENES['avatar' + f.split(':')[1]] : f;
const avatar = (foto) => `<div class="foto-perfil">${foto ? `<img src="${urlFoto(foto)}" alt="Foto de perfil">` : icono('perfil')}</div>`;

const campo = (id, etiqueta, tipo, ayuda, valor = '') => `
  <div class="campo"><label for="${id}">${etiqueta}</label>
  <input id="${id}" name="${id}" type="${tipo}" placeholder="${ayuda}" value="${esc(valor)}">
  <p class="error" data-error="${id}"></p></div>`;
const campoClave = (ayuda) => `
  <div class="campo"><label for="clave">Contraseña</label>
  <div class="con-boton"><input id="clave" name="clave" type="password" placeholder="${ayuda}">
  <button type="button" data-accion="verClave">Ver</button></div>
  <p class="error" data-error="clave"></p></div>`;
const selectorPais = (actual = '') => `
  <div class="campo"><label for="pais">País</label>
  <select id="pais" name="pais"><option value="">Selecciona tu país</option>
  ${PAISES.map((p) => `<option ${p === actual ? 'selected' : ''}>${p}</option>`).join('')}</select>
  <p class="error" data-error="pais"></p></div>`;

/* =====================================================================
   PANTALLAS
   ===================================================================== */
const fondoPortada = () => `background-image:linear-gradient(180deg, rgba(0,20,55,.82), rgba(0,10,30,.55) 50%, rgba(0,6,15,.9)), url('${IMAGENES.fondo}')`;

/* ---------- Chats ---------- */
const fotoChat = (c) => c.producto
  ? `<div class="foto-chat">${espacio(producto(c.producto).img)}</div>`
  : `<div class="foto-chat marca-chat">${espacio('logo', 'logo')}</div>`;
const burbuja = (m) => {
  if (!m.pieza) return `<div class="burbuja ${m.yo ? 'mia' : ''}">${esc(m.texto)}</div>`;
  const p = producto(m.pieza);
  return `<div class="burbuja mia pieza">
    <small>↪ Reenviado</small>
    ${arte(p)}
    <strong>${p.tema}</strong>
    <span>${p.titulo} · Deportes: ${p.deporte}</span>
    <span>Desde ${soles(p.precio)}</span>
    <button data-ir="detalle" data-id="${p.id}">Ver ficha completa</button>
  </div>`;
};
/* Abre (o crea) el chat de una pieza y la reenvía */
function reenviarPieza(id, borrador = '') {
  const p = producto(id);
  const idChat = 'pieza-' + p.id;
  let chat = estado.chats.find((c) => c.id === idChat);
  if (!chat) chat = { id: idChat, producto: p.id, nombre: p.tema, mensajes: [] };
  // No se repite la pieza si es lo último que se envió
  if (!chat.mensajes.slice(-2).some((m) => m.pieza)) {
    chat.mensajes.push({ yo: true, pieza: p.id, texto: 'Pieza reenviada: ' + p.tema });
    chat.mensajes.push({ yo: false, texto: `Recibimos la pieza “${p.tema}” (${p.deporte}). ¿Qué te gustaría saber?` });
  }
  // El chat usado más recientemente queda debajo de GOPERS Comunicaciones
  estado.chats = estado.chats.filter((c) => c.id !== idChat);
  estado.chats.splice(1, 0, chat);
  guardar();
  ir('conversacion', { chat: idChat, borrador });
}

const VISTAS = {
  carga: () => `
    <section class="portada" style="${fondoPortada()}">
      ${espacio('logo', 'logo logo-grande')}
      <div class="nombre-app">GOPERS</div>
      <p class="lema">Conecta, atrae y entrena.</p>
      <div class="rueda" aria-label="Cargando"></div>
      <div class="progreso"><div id="relleno"></div></div>
      <p class="porcentaje" id="porcentaje">0%</p>
    </section>`,

  bienvenida: () => `
    <section class="portada" style="${fondoPortada()}">
      ${espacio('logo', 'logo logo-grande')}
      <div class="nombre-app">GOPERS</div>
      <p class="lema">Conecta, atrae y entrena.</p>
      <p class="legal">Al continuar, aceptas <button data-accion="terminos">los términos y la privacidad</button>.</p>
      <div class="acciones-portada">
        <button class="btn oscuro flecha" data-ir="registro"><span></span>Registrarme${icono('adelante')}</button>
        <button class="btn principal flecha" data-ir="ingresar"><span></span>Ingresar${icono('adelante')}</button>
      </div>
    </section>`,

  terminos: () => {
    const paso = CONDICIONES[ruta.paso - 1];
    return `
    ${encabezadoAtras('')}
    <div class="contenido condiciones">
      <h1 class="centro">${paso.titulo} (${ruta.paso}/2)</h1>
      ${espacio('logo', 'logo logo-terminos')}
      <div class="texto-legal" tabindex="0">${paso.partes.map(([t, x]) => `<h3>${t}</h3><p>${x}</p>`).join('')}</div>
      ${ruta.lectura ? '' : `<label class="casilla"><input type="checkbox" id="acepto"><span>${paso.casilla}</span></label>`}
      <button class="btn principal" type="button" id="siguiente" data-accion="siguienteTerminos" ${ruta.lectura ? '' : 'disabled'}>
        ${ruta.paso === 1 ? 'Siguiente' : ruta.lectura ? 'Cerrar' : 'Aceptar y continuar'}</button>
    </div>`;
  },

  registro: () => `
    ${encabezado_registro()}
    <div class="contenido">
      <h1 class="centro">Registro</h1>
      <div class="bloque-foto">
        <button data-accion="galeria" id="vistaFoto" aria-label="Elegir foto">${avatar(fotoTemporal)}</button>
        <button class="mini" data-accion="galeria">Añadir foto de perfil</button>
      </div>
      <form id="formRegistro" novalidate>
        <div class="formulario">
          ${campo('nombre', 'Nombres y Apellidos', 'text', 'Elige tu nombre de usuario')}
          ${campo('correo', 'Correo Electrónico', 'email', 'Tu correo electrónico')}
          ${campoClave('Crea una contraseña de seguridad')}
          ${selectorPais()}
        </div>
        <button class="btn principal" type="button" data-accion="enviarForm">Registrarse</button>
      </form>
    </div>`,

  ingresar: () => `
    ${encabezado_registro()}
    <div class="contenido">
      <h1 class="centro">Ingresar</h1>
      <p class="sub centro">Accede a tus piezas publicitarias.</p>
      <div class="bloque-foto">${avatar(estado.usuario && estado.usuario.foto)}</div>
      <form id="formIngreso" novalidate>
        <div class="formulario">
          ${campo('correo', 'Correo Electrónico', 'email', 'Tu correo electrónico', estado.usuario ? estado.usuario.correo : '')}
          ${campoClave('Tu contraseña')}
        </div>
        <div class="apilado">
          <button class="btn principal" type="button" data-accion="enviarForm">Ingresar</button>
          <button class="btn suave" type="button" data-ir="registro">No tengo cuenta, registrarme</button>
        </div>
      </form>
    </div>`,

  inicio: () => `
    ${encabezado()}
    <div class="contenido">
      <h1>Encuentra tu Publicidad</h1>
      ${buscador()}
      <div id="resultados"></div>
      <div id="portadaInicio">
        <div class="oferta">
          <div class="texto"><small>OFERTA DESTACADA</small><strong>Personalizamos tus publicidades</strong>
            <span class="sub">Banner promocional</span>
            <button class="mini" data-ir="detalle" data-id="8">Ver promoción →</button></div>
          ${espacio('oferta')}
        </div>
        <div class="fila-titulo"><h2>Anuncios recientes</h2><button class="enlace" data-ir="lista">Ver todos</button></div>
        ${listado([4, 3, 2, 1].map(producto))}
      </div>
    </div>`,

  categorias: () => `
    ${encabezado()}
    <div class="contenido">
      <h1>Categorías</h1>
      <p class="sub">Encuentra la opción ideal para promocionar tu negocio deportivo.</p>
      <div class="categorias">
        ${CATEGORIAS.map((c) => `<button class="categoria" data-ir="lista" data-cat="${c.id}">${espacio(c.img)}<img class="icono-cat" src="${IMAGENES[c.icono]}" alt=""><span>${c.nombre}</span></button>`).join('')}
      </div>
      <div class="comentario"><h2>¿Desea comentar?</h2>
        <p class="sub">¿Tienes alguna sugerencia sobre nuestros servicios?</p>
        <button class="mini" data-accion="comentar">Comentar</button></div>
    </div>`,

  lista: () => {
    const cat = CATEGORIAS.find((c) => c.id === ruta.cat);
    return `
    ${encabezadoAtras('Atrás', botonCarrito())}
    <div class="contenido">
      <h1>${cat ? cat.nombre : 'Todos los anuncios'}</h1>
      ${buscador(ruta.texto)}
      <div class="chips">
        ${['Todos', 'Academias', 'Centros deportivos', 'Publicidad'].map((t) =>
          `<button class="chip ${(ruta.filtro || 'Todos') === t ? 'activo' : ''}" data-accion="filtro" data-valor="${t}">${t}</button>`).join('')}
      </div>
      <div id="resultados"></div>
    </div>`;
  },

  buscar: () => `
    ${encabezadoAtras('Buscar', botonCarrito())}
    <div class="contenido">${buscador(ruta.texto)}<div id="resultados"></div></div>`,

  detalle: () => {
    const p = producto(ruta.id);
    return `
    ${encabezadoAtras('Detalle del anuncio', `<button class="icono" data-accion="compartir" aria-label="Compartir">${icono('compartir')}</button>${botonCarrito()}`)}
    <div class="contenido">
      ${arte(p, 'detalle-img')}
      <div class="detalle-cab"><div><h1>${p.titulo}</h1><p class="precio">Desde ${soles(p.precio)}</p></div>${corazon(p.id)}</div>
      <p class="sub">${p.desc}</p>
      <h2 style="margin-top:14px;font-size:14px">Formatos de la pieza publicitaria:</h2>
      <div class="formatos">${FORMATOS.map((f) => `<span>${f}</span>`).join('')}</div>
      <div class="apilado">
        <button class="btn oscuro" data-accion="agregar" data-id="${p.id}">${icono('carrito')}Agregar al Carrito</button>
        <button class="btn principal" data-accion="consultar" data-id="${p.id}">${icono('chat')}Consultas</button>
      </div>
      ${p.info.length ? `<h2 class="subtitulo">Información del anuncio</h2>
      <dl class="ficha">${p.info.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
      <h2 class="subtitulo">Tamaños en su proporción (${orientacion(p)})</h2>
      <div class="medidas">${TAMANOS.map((t) => `<div><strong>${t.uso}</strong><span>${medida(p, t)}</span></div>`).join('')}</div>
    </div>`;
  },

  pedido: () => {
    const o = estado.pedidos.find((x) => x.numero === ruta.numero);
    const i = ruta.indice || 0;
    const { id, n, precio } = o.items[i];
    const p = producto(id);
    const varias = o.items.length > 1;
    return `
    <header class="encabezado sin-linea">
      <button class="icono" data-accion="volver" aria-label="Atrás">${icono('atras')}</button>
      <span class="titulo">Detalles del pedido</span>
      <button class="icono" data-accion="compartir" data-id="${p.id}" aria-label="Compartir">${icono('compartir')}</button>
    </header>
    <div class="contenido pedido">
      <h1 class="pedido-titulo">${p.titulo}</h1>
      <div class="pedido-imagen">
        <div class="circulo" style="--foco:${p.foco || 'center'};--zoom:${p.zoom || 1}">${espacio(p.img)}</div>
        ${corazon(p.id)}
      </div>
      ${varias ? `<div class="paginas">
        <button data-accion="pieza" data-valor="-1" ${i === 0 ? 'disabled' : ''} aria-label="Pieza anterior">${icono('atras')}</button>
        <span>Pieza ${i + 1} de ${o.items.length}</span>
        <button data-accion="pieza" data-valor="1" ${i === o.items.length - 1 ? 'disabled' : ''} aria-label="Pieza siguiente">${icono('adelante')}</button></div>` : ''}
      <p class="pedido-desc">${p.desc}</p>
      <p class="pedido-precio">${soles(precio * n)}</p>
      ${n > 1 ? `<p class="pedido-nota">${n} unidades × ${soles(precio)}</p>` : ''}
      <h2 class="pedido-gracias">¡Una gran compra!</h2>
      <p class="pedido-mensaje">Tu pedido de prueba está confirmado.<br>Gracias por descubrir tu próxima oferta.</p>
      <h3>Formatos de la Pieza publicitaria:</h3>
      <div class="pedido-formatos">${FORMATOS.map((f) => `<span>${f}</span>`).join('')}</div>
      <p class="pedido-nota">Pedido #${o.numero} · ${o.fecha} · ${o.metodo}${varias ? `<br>Total del pedido: ${soles(o.total)}` : ''}</p>
    </div>
    <div class="indicador"></div>`;
  },

  carrito: () => {
    const items = Object.entries(estado.carrito).map(([id, n]) => ({ p: producto(id), n }));
    const total = items.reduce((s, i) => s + i.p.precio * i.n, 0);
    const cuerpo = items.length ? `
      <div class="lista">${items.map(({ p, n }) => `
        <article class="tarjeta" style="cursor:default">${arte(p)}
          <div class="info"><h3 style="padding:0">${p.titulo}</h3><p>${p.tema}</p><span class="precio">${soles(p.precio * n)}</span>
            <div class="pie"><div class="cantidad">
              <button data-accion="cantidad" data-id="${p.id}" data-valor="-1" aria-label="Quitar uno">−</button>${n}
              <button data-accion="cantidad" data-id="${p.id}" data-valor="1" aria-label="Agregar uno">+</button></div>
              <button class="enlace" data-accion="eliminar" data-id="${p.id}">Eliminar</button></div>
          </div></article>`).join('')}
      </div>
      <div class="resumen"><div><span>Piezas publicitarias</span><span>${unidades()}</span></div>
        <div><span>Entrega</span><span>Inmediata (digital)</span></div>
        <div class="total"><span>Total</span><span>${soles(total)}</span></div></div>
      <button class="btn principal" data-accion="pagar">Finalizar pedido</button>`
      : `<div class="vacio">${'Tu carrito está vacío.'}<button class="btn principal" data-ir="categorias">Explorar categorías</button></div>`;
    return `${encabezadoAtras('Mi carrito')}<div class="contenido">${cuerpo}</div>`;
  },

  favoritos: () => {
    const todos = PRODUCTOS.filter((p) => estado.favoritos.includes(p.id));
    const ofertas = todos.filter((p) => p.oferta);
    const ver = ruta.filtro === 'ofertas' ? ofertas : todos;
    return `
    ${encabezado()}
    <div class="contenido">
      <small class="enlace">TU COLECCIÓN</small><h1>Favoritos</h1>
      <p class="sub" style="margin-bottom:12px">Guarda anuncios tocando el corazón.</p>
      <div class="chips">
        <button class="chip ${ruta.filtro !== 'ofertas' ? 'activo' : ''}" data-accion="filtro" data-valor="todos">Todos (${todos.length})</button>
        <button class="chip ${ruta.filtro === 'ofertas' ? 'activo' : ''}" data-accion="filtro" data-valor="ofertas">Ofertas (${ofertas.length})</button>
      </div>
      ${ver.length ? listado(ver) : '<div class="vacio">Aún no tienes anuncios guardados.<button class="btn principal" data-ir="categorias">Explorar categorías</button></div>'}
    </div>`;
  },

  perfil: () => {
    const u = estado.usuario;
    const fila = (ic, texto, destino) => `<button class="fila" data-ir="${destino}">${icono(ic)}<span>${texto}</span>${icono('adelante')}</button>`;
    return `
    ${encabezado()}
    <div class="contenido centro">
      <h1>Perfil</h1>
      <div class="bloque-foto"><button data-accion="galeria" aria-label="Cambiar foto de perfil">${avatar(u.foto)}</button>
        <button class="mini" data-accion="galeria">Cambiar foto</button><h2>${esc(u.nombre)}</h2>
        <p class="sub" style="margin:0">${esc(u.correo)}<br>${esc(u.pais)}</p></div>
      <div class="menu"><p class="fila">Configuración</p>
        ${fila('perfil', 'Editar perfil', 'editar')}
        ${fila('corazon', 'Mis favoritos', 'favoritos')}
        ${fila('carrito', 'Mis pedidos', 'pedidos')}
        ${fila('campana', 'Notificaciones', 'notificaciones')}
        ${fila('ajustes', 'Ajustes', 'ajustes')}
        ${fila('ayuda', 'Ayuda y soporte', 'ayuda')}
      </div>
      <div class="apilado">
        <button class="btn suave" data-accion="salir">${icono('salir')}Cerrar sesión</button>
        <button class="btn suave" data-accion="otraCuenta">${icono('perfil')}Crear otra cuenta</button>
      </div>
    </div>`;
  },

  editar: () => `
    ${encabezadoAtras('Editar perfil')}
    <div class="contenido">
      <div class="bloque-foto">
        <button data-accion="galeria" id="vistaFoto" aria-label="Elegir foto">${avatar(fotoTemporal)}</button>
        <button class="mini" data-accion="galeria">Cambiar foto</button>
      </div>
      <form id="formEditar" novalidate>
        <div class="formulario">
          ${campo('nombre', 'Nombres y Apellidos', 'text', 'Tu nombre', estado.usuario.nombre)}
          ${campo('correo', 'Correo Electrónico', 'email', 'Tu correo', estado.usuario.correo)}
          ${selectorPais(estado.usuario.pais)}
        </div>
        <button class="btn principal" type="button" data-accion="enviarForm">Guardar cambios</button>
      </form>
    </div>`,

  pedidos: () => `
    ${encabezadoAtras('Mis pedidos')}
    <div class="contenido">
      ${estado.pedidos.length ? `<div class="menu" style="margin-top:0">${estado.pedidos.map((o) => `
        <button class="fila" ${o.items ? `data-ir="pedido" data-numero="${o.numero}"` : ''}><span>Pedido #${o.numero}<small>${o.fecha} · ${o.piezas} pieza(s)</small></span><span class="precio">${soles(o.total)}</span>${o.items ? icono('adelante') : ''}</button>`).join('')}</div>`
      : '<div class="vacio">Todavía no tienes pedidos.</div>'}
    </div>`,

  notificaciones: () => `
    ${encabezadoAtras('Notificaciones')}
    <div class="contenido"><div class="menu" style="margin-top:0">
      ${estado.pedidos.map((o) => `<div class="fila">${icono('campana')}<span>Pedido #${o.numero} registrado<small>${o.fecha}</small></span></div>`).join('')}
      <div class="fila">${icono('campana')}<span>Oferta destacada<small>Personalizamos tus publicidades.</small></span></div>
      <div class="fila">${icono('campana')}<span>Bienvenido a GOPERS<small>Explora las categorías deportivas.</small></span></div>
    </div></div>`,

  ajustes: () => {
    const fila = (clave, texto) => `<button class="fila" data-accion="interruptor" data-valor="${clave}" role="switch" aria-checked="${estado[clave]}">
      <span>${texto}</span><i class="interruptor ${estado[clave] ? 'activo' : ''}"></i></button>`;
    return `
    ${encabezadoAtras('Ajustes')}
    <div class="contenido">
      <div class="menu" style="margin-top:0">${fila('notificar', 'Recibir notificaciones')}${fila('ofertasCorreo', 'Ofertas por correo')}</div>
      <button class="btn suave" data-accion="reiniciar">Reiniciar la demostración</button>
    </div>`;
  },

  ayuda: () => `
    ${encabezadoAtras('Ayuda y soporte')}
    <div class="contenido">
      <div class="menu" style="margin-top:0">
        <details><summary>¿Cómo pido una pieza publicitaria?</summary><p>Elige una categoría, abre el anuncio y toca “Agregar al Carrito”.</p></details>
        <details><summary>¿En qué formatos se entrega?</summary><p>JPG, PNG y AVIF, para web, redes y físico.</p></details>
        <details><summary>¿Puedo personalizar el diseño?</summary><p>Sí. Toca “Consultas” y cuéntanos tus textos y colores.</p></details>
      </div>
      <button class="btn principal" data-accion="abrirChat" data-valor="gopers">${icono('chat')}Escribir a soporte</button>
    </div>`,

  chat: () => `
    ${encabezado()}
    <div class="contenido">
      <h1>Chat de comunicaciones</h1>
      <p class="sub" style="margin-bottom:14px">Elige con quién quieres conversar.</p>
      <div class="lista">${estado.chats.map((c) => `
        <button class="conversacion" data-ir="conversacion" data-chat="${c.id}">
          ${fotoChat(c)}
          <div><h2>${c.nombre}</h2>${c.producto ? `<small class="etiqueta">Deportes · ${producto(c.producto).deporte}</small>` : ''}<p>${esc(c.mensajes[c.mensajes.length - 1].texto)}</p></div>
        </button>`).join('')}
      </div>
    </div>`,

  conversacion: () => {
    const c = estado.chats.find((x) => x.id === ruta.chat);
    return `
    ${encabezadoAtras(`${fotoChat(c)}<span class="nombre-chat">${c.nombre}<small>${c.producto ? 'Deportes · ' + producto(c.producto).deporte : 'En línea'}</small></span>`)}
    <div class="contenido"><div class="mensajes" id="mensajes">
      ${c.mensajes.map(burbuja).join('')}
    </div></div>
    <div class="chips sugerencias">
      ${['Hola', '¿Cuál es el precio?', '¿Cuánto demora?', 'Quiero personalizarlo'].map((s) => `<button class="chip" data-accion="sugerencia" data-valor="${s}">${s}</button>`).join('')}
    </div>
    <form class="escribir" id="formChat">
      <input id="texto" autocomplete="off" placeholder="Escribe un mensaje…" value="${esc(ruta.borrador || '')}" aria-label="Mensaje">
      <button type="button" data-accion="enviarChat" aria-label="Enviar">${icono('enviar')}</button>
    </form>`;
  }
};

function encabezado_registro() {
  return `<header class="encabezado"><button class="icono" data-accion="volver" aria-label="Atrás">${icono('atras')}</button>${marca()}</header>`;
}

/* ---------- Tareas que se ejecutan después de dibujar ---------- */
const DESPUES = {
  carga() {
    let avance = 0;
    clearInterval(temporizadorCarga);
    temporizadorCarga = setInterval(() => {
      avance += 2;
      if (!$('#relleno')) return clearInterval(temporizadorCarga);
      $('#relleno').style.width = avance + '%';
      $('#porcentaje').textContent = avance + '%';
      if (avance >= 100) {
        clearInterval(temporizadorCarga);
        ir('bienvenida', {}, { reiniciar: true });
      }
    }, 60); // 60 ms x 50 pasos = 3 segundos
  },
  lista: () => filtrarResultados(),
  buscar() { filtrarResultados(); $('#busqueda').focus(); },
  conversacion: () => { bajarChat(); setTimeout(bajarChat, 80); }
};

function filtrarResultados() {
  const caja = $('#resultados');
  const texto = normal($('#busqueda').value.trim());
  const coincide = (p) => normal(`${p.titulo} ${p.tema} ${p.tipo} ${p.desc}`).includes(texto);

  if (ruta.nombre === 'inicio') {
    $('#portadaInicio').hidden = !!texto;
    caja.innerHTML = texto ? listado(PRODUCTOS.filter(coincide)) : '';
  } else if (ruta.nombre === 'lista') {
    const filtro = ruta.filtro || 'Todos';
    if (!ruta.cat || ruta.cat === 'juegos') {
      const d = DISENO[filtro];
      const items = d.ids.map(producto).filter(coincide);
      caja.innerHTML = listado(items, d.vista === 'cuadricula' ? 'cuadricula' : '', d.anchos);
    } else {
      const items = PRODUCTOS.filter((p) => p.cat === ruta.cat && (filtro === 'Todos' || p.tipo === filtro) && coincide(p));
      caja.innerHTML = listado(items, 'cuadricula');
    }
  } else {
    caja.innerHTML = listado(PRODUCTOS.filter(coincide));
  }
  cargarImagenes(caja);
}

/* ---------- Avisos y ventanas emergentes ---------- */
let temporizadorAviso;
function avisar(texto) {
  const a = $('#aviso');
  a.textContent = texto;
  a.classList.add('visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => a.classList.remove('visible'), 2200);
}
function abrirModal(html, clase = '') {
  modal.innerHTML = `<div class="hoja ${clase}" role="dialog" aria-modal="true">${html}</div>`;
  modal.hidden = false;
}
function cerrarModal() { modal.hidden = true; modal.innerHTML = ''; }

/* ---------- Galería simulada (fondo blanco, 4 imágenes) ---------- */
const GALERIA = ['avatar:1', 'avatar:2', 'avatar:3', 'avatar:4', 'avatar:5', 'avatar:6'];
let seleccion = '';

function abrirGaleria() {
  seleccion = '';
  abrirModal(`
    <h2>Galería</h2>
    <div class="fotos">${GALERIA.map((src, i) => `<button type="button" data-accion="elegirFoto" data-valor="${i}" aria-label="Foto ${i + 1}"><img src="${urlFoto(src)}" alt=""></button>`).join('')}</div>
    <button class="btn principal" id="usarFoto" data-accion="usarFoto" disabled>Usar esta foto</button>
    <button class="btn suave" data-accion="subirFoto">Subir desde mi equipo</button>
    <button class="btn suave" data-accion="cerrar">Cancelar</button>`, 'galeria');
}
function ponerFoto(src) {
  fotoTemporal = src;
  if (ruta.nombre === 'perfil') {       // desde Perfil se guarda al instante
    estado.usuario.foto = src;
    guardar();
    refrescar();                         // actualiza perfil y barra de navegación
  } else if ($('#vistaFoto')) $('#vistaFoto').innerHTML = avatar(src);
  cerrarModal();
  avisar('Foto de perfil seleccionada');
}
/* Foto propia: se recorta y reduce para poder guardarla */
$('#archivoFoto').addEventListener('change', (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  const lector = new FileReader();
  lector.onload = () => {
    const img = new Image();
    img.onload = () => {
      const lienzo = document.createElement('canvas');
      lienzo.width = lienzo.height = 300;
      const lado = Math.min(img.width, img.height);
      lienzo.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 300, 300);
      ponerFoto(lienzo.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => avisar('No se pudo abrir esa imagen');
    img.src = lector.result;
  };
  lector.readAsDataURL(archivo);
  e.target.value = '';
});

/* ---------- Chat simulado ---------- */
function bajarChat() { const c = $('.contenido'); if (c) c.scrollTop = c.scrollHeight; }

function respuesta(texto) {
  const t = normal(texto);
  if (/precio|cuesta|costo/.test(t)) return 'Nuestras piezas van desde S/ 24.90. ¿Cuál te interesa?';
  if (/demora|tiempo|entrega/.test(t)) return 'La entrega de las piezas del catálogo es inmediata.';
  if (/personaliz|disen|color/.test(t)) return '¡Claro! Envíanos el nombre de tu negocio, los colores y el texto.';
  if (/hola|buen/.test(t)) return '¡Hola! ¿En qué podemos ayudarte?';
  if (/gracias/.test(t)) return '¡Gracias a ti por confiar en GOPERS!';
  return 'Recibimos tu mensaje. Un asesor lo revisará.';
}
function enviar(texto) {
  texto = texto.trim();
  if (!texto) return;
  const id = ruta.chat;
  const chat = estado.chats.find((c) => c.id === id);
  chat.mensajes.push({ yo: true, texto });
  ruta.borrador = '';
  guardar();
  dibujar();
  $('#mensajes').insertAdjacentHTML('beforeend', '<div class="burbuja" id="escribiendo">Escribiendo…</div>');
  bajarChat();
  $('#texto').focus();
  setTimeout(() => {
    let contesta = respuesta(texto);
    if (chat.producto && /precio|cuesta|costo/.test(normal(texto))) {
      const p = producto(chat.producto);
      contesta = `“${p.tema}” cuesta desde ${soles(p.precio)}.`;
    }
    chat.mensajes.push({ yo: false, texto: contesta });
    guardar();
    if (ruta.nombre === 'conversacion' && ruta.chat === id) {
      if ($('#escribiendo')) $('#escribiendo').remove();
      $('#mensajes').insertAdjacentHTML('beforeend', `<div class="burbuja">${esc(contesta)}</div>`);
      bajarChat();
    }
  }, 1100);
}

/* =====================================================================
   ACCIONES DE LOS BOTONES  (data-accion="...")
   ===================================================================== */
const ACCIONES = {
  volver,
  cerrar: cerrarModal,
  enviarForm: (b) => procesar(b.closest('form')),
  enviarChat: () => enviar($('#texto').value),
  galeria: abrirGaleria,
  elegirFoto(b) {
    seleccion = GALERIA[b.dataset.valor];
    modal.querySelectorAll('.fotos button').forEach((x) => x.classList.toggle('activo', x === b));
    $('#usarFoto').disabled = false;
  },
  usarFoto: () => ponerFoto(seleccion),
  subirFoto: () => $('#archivoFoto').click(),
  verClave(b) {
    const i = $('#clave');
    i.type = i.type === 'password' ? 'text' : 'password';
    b.textContent = i.type === 'password' ? 'Ver' : 'Ocultar';
  },
  terminos: () => ir('terminos', { paso: 1, lectura: true }),
  siguienteTerminos() {
    const { paso, lectura } = ruta;
    if (paso === 1) return ir('terminos', { paso: 2, lectura });
    historial = [{ nombre: 'bienvenida' }];
    if (lectura) return volver();
    fotoTemporal = '';
    ir('registro', {}, { reemplazar: true });
  },
  favorito(b) {
    const id = Number(b.dataset.id);
    const i = estado.favoritos.indexOf(id);
    if (i >= 0) estado.favoritos.splice(i, 1); else estado.favoritos.push(id);
    guardar();
    avisar(i >= 0 ? 'Quitado de favoritos' : 'Guardado en favoritos');
    if (ruta.nombre === 'favoritos') return refrescar();
    b.classList.toggle('activo', i < 0);
    b.setAttribute('aria-pressed', i < 0);
  },
  agregar(b) {
    const id = b.dataset.id;
    estado.carrito[id] = (estado.carrito[id] || 0) + 1;
    guardar();
    refrescar();
    avisar('Agregado al carrito');
  },
  cantidad(b) {
    const id = b.dataset.id;
    estado.carrito[id] = Math.max(1, estado.carrito[id] + Number(b.dataset.valor));
    guardar(); refrescar();
  },
  eliminar(b) { delete estado.carrito[b.dataset.id]; guardar(); refrescar(); },
  pagar() {
    const total = Object.entries(estado.carrito).reduce((s, [id, n]) => s + producto(id).precio * n, 0);
    abrirModal(`<h2>Confirmar pedido</h2><p class="sub">Total a pagar: ${soles(total)}. Es una simulación, no se cobra nada.</p>
      <div class="campo"><label for="metodo">Método de pago</label>
      <select id="metodo"><option>Yape</option><option>Plin</option><option>Tarjeta</option><option>Transferencia</option></select></div>
      <button class="btn principal" data-accion="confirmar">Confirmar pedido</button>
      <button class="btn suave" data-accion="cerrar">Seguir mirando</button>`);
  },
  confirmar() {
    const items = Object.entries(estado.carrito);
    if (!items.length) return cerrarModal();
    const metodo = $('#metodo').value;
    const numero = 1001 + estado.pedidos.length;
    estado.pedidos.unshift({
      numero,
      fecha: new Date().toLocaleDateString('es-PE'),
      piezas: unidades(),
      total: items.reduce((s, [id, n]) => s + producto(id).precio * n, 0),
      metodo,
      items: items.map(([id, n]) => ({ id: Number(id), n, precio: producto(id).precio }))
    });
    estado.carrito = {};
    guardar();
    historial = [{ nombre: 'inicio' }];   // "Atrás" lleva al inicio
    $('#aviso').classList.remove('visible');
    ir('pedido', { numero }, { reemplazar: true });
  },
  pieza(b) { ruta.indice = (ruta.indice || 0) + Number(b.dataset.valor); dibujar(); },
  reenviar: (b) => reenviarPieza(b.dataset.id),
  consultar: (b) => reenviarPieza(b.dataset.id, 'Hola, quiero consultar sobre esta pieza.'),
  abrirChat: (b) => ir('conversacion', { chat: b.dataset.valor }),
  sugerencia: (b) => enviar(b.dataset.valor),
  compartir(b) {
    const p = producto(b.dataset.id || ruta.id);
    const texto = `GOPERS: ${p.titulo} - ${p.tema}, desde ${soles(p.precio)}`;
    if (navigator.share) navigator.share({ text: texto }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(texto).then(() => avisar('Enlace del anuncio copiado'), () => avisar(texto));
    else avisar(texto);
  },
  filtro(b) { ruta.filtro = b.dataset.valor; ruta.texto = $('#busqueda') ? $('#busqueda').value : ''; refrescar(); },
  comentar: () => abrirModal(`<h2>Tu comentario</h2>
    <div class="campo"><textarea id="comentarioTexto" rows="4" placeholder="Escribe tu sugerencia…" aria-label="Comentario"></textarea></div>
    <button class="btn principal" data-accion="enviarComentario">Enviar</button>
    <button class="btn suave" data-accion="cerrar">Cancelar</button>`),
  enviarComentario() {
    if (!$('#comentarioTexto').value.trim()) return avisar('Escribe tu sugerencia primero');
    cerrarModal();
    avisar('¡Gracias por tu comentario!');
  },
  interruptor(b) { const k = b.dataset.valor; estado[k] = !estado[k]; guardar(); refrescar(); },
  salir() { estado.sesion = false; guardar(); ir('bienvenida', {}, { reiniciar: true }); },
  otraCuenta() { estado.sesion = false; fotoTemporal = ''; guardar(); ir('bienvenida', {}, { reiniciar: true }); ir('terminos', { paso: 1 }); },
  reiniciar() { estado = nuevoEstado(); fotoTemporal = ''; guardar(); ir('carga', {}, { reiniciar: true }); }
};

/* ---------- Un solo "escuchador" de clics para toda la app ---------- */
document.querySelector('.telefono').addEventListener('click', (e) => {
  if (e.target === modal) return cerrarModal();
  const b = e.target.closest('[data-accion], [data-ir]');
  if (!b) return;
  if (b.dataset.accion) return ACCIONES[b.dataset.accion](b);

  const destino = b.dataset.ir;
  const params = {};
  if (b.dataset.id) params.id = Number(b.dataset.id);
  if (b.dataset.cat) params.cat = b.dataset.cat;
  if (b.dataset.chat) params.chat = b.dataset.chat;
  if (b.dataset.numero) params.numero = Number(b.dataset.numero);
  if (destino === 'registro') return ir('terminos', { paso: 1 });
  if (destino === 'editar') fotoTemporal = estado.usuario.foto;
  ir(destino, params);
});

pantalla.addEventListener('change', (e) => {
  if (e.target.id === 'acepto') $('#siguiente').disabled = !e.target.checked;
});

pantalla.addEventListener('input', (e) => {
  if (e.target.id === 'busqueda') filtrarResultados();
  const aviso = pantalla.querySelector(`[data-error="${e.target.id}"]`);
  if (aviso) aviso.textContent = '';   // borra el error al corregir
});

/* ---------- Formularios ---------- */
function validar(form) {
  let correcto = true;
  // Simulación: basta con que cada campo esté lleno (sirven datos inventados)
  form.querySelectorAll('input[name], select[name]').forEach((control) => {
    const vacio = control.value.trim() === '';
    form.querySelector(`[data-error="${control.id}"]`).textContent =
      vacio ? (control.id === 'pais' ? 'Selecciona tu país.' : 'Completa este campo.') : '';
    if (vacio) correcto = false;
  });
  if (!correcto) avisar('Completa todos los campos');
  return correcto;
}

function procesar(f) {
  if (f.id === 'formChat') return enviar($('#texto').value);
  if (!validar(f)) return;
  const valor = (id) => f.querySelector('#' + id).value.trim();

  if (f.id === 'formRegistro') {
    // La contraseña NO se guarda: es solo una simulación
    estado.usuario = { nombre: valor('nombre'), correo: valor('correo'), pais: valor('pais'), foto: fotoTemporal };
    estado.sesion = true;
    guardar();
    ir('inicio');
    avisar('¡Cuenta creada! Bienvenido a GOPERS');
  }
  if (f.id === 'formIngreso') {
    const correo = valor('correo');
    if (!estado.usuario || estado.usuario.correo !== correo) {
      estado.usuario = { nombre: correo.split('@')[0], correo, pais: 'Perú', foto: '' };
    }
    estado.sesion = true;
    guardar();
    ir('inicio');
  }
  if (f.id === 'formEditar') {
    Object.assign(estado.usuario, { nombre: valor('nombre'), correo: valor('correo'), pais: valor('pais'), foto: fotoTemporal });
    guardar();
    volver();
    avisar('Perfil actualizado');
  }
}
/* Tecla Enter. No se usa el evento "submit" porque algunas vistas previas lo bloquean. */
pantalla.addEventListener('keydown', (e) => {
  const f = e.target.closest('form');
  if (e.key !== 'Enter' || !f || e.target.tagName === 'BUTTON') return;
  e.preventDefault();
  procesar(f);
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModal(); });

/* ---------- Inicio de la app ---------- */
function reloj() { $('#hora').textContent = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false }); }
reloj();
setInterval(reloj, 30000);
dibujar();
