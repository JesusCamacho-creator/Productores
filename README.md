# Punto de Quiebre

Página de ventas de Jesús Camacho. Dominio principal configurado en Netlify: https://komvii.online. El enlace https://punto-de-quiebre-rfys.netlify.app continúa disponible.

Dominio conectado y verificado el 6 de noviembre de 2026. Google DNS confirma A de @ a 75.2.60.5 y CNAME de www a punto-de-quiebre-rfys.netlify.app. Los registros de correo de Namecheap permanecen presentes. Netlify emitió un certificado válido para komvii.online y www.komvii.online; la redirección obligatoria a HTTPS está activa. Se verificó HTTP 200 del contenido correcto desde komvii.online, redirección 301 de www al dominio principal y un evento de prueba de Meta recibido correctamente desde el nuevo dominio. Algunas cachés seguían devolviendo Webcake durante la transición; la comprobación HTTPS se realizó directamente contra Netlify, manteniendo la validación del certificado.

## Contenido y diseño

Negro dominante, verde Komvii y acentos verde claro. La versión del 5 de noviembre de 2026 incorpora el nuevo copy completo, la nueva portada principal y las cinco imágenes suministradas para las misiones. En móvil la portada aparece inmediatamente después del titular; en escritorio acompaña el texto y el botón de acceso.

Cada misión tiene una sección visual con su imagen, contenido y resultado concreto. Las imágenes se alternan a izquierda y derecha en escritorio y aparecen antes del texto en móvil:

1. Encuentra tu oportunidad.
2. Construye tu producto.
3. Publica tu producto.
4. Crea tu primer anuncio.
5. Prepara tu proceso de venta.

También se actualizaron los seis perfiles de público, los cinco entregables, el antes y después, la presentación de Jesús Camacho, la oferta, la garantía y las ocho preguntas frecuentes. Se mantiene la fotografía original del experto en la sección de presentación.

### Atmósfera espacial y CTA

`dist/cosmos.css` y `dist/cosmos.js` añaden un fondo con estrellas y partículas verdes en varios planos, un rastro ocasional, flotación de los mockups, una ligera respuesta al puntero en escritorio y desplazamiento visual al recorrer la página. Los textos aparecen progresivamente al entrar en el área visible. Las secciones conservan suficiente contraste para leer el contenido.

Los tres CTA principales usan verde Komvii intenso con degradado, forma de cápsula, sombra suave e icono circular a la derecha. La etiqueta ocupa el centro geométrico del botón gracias a columnas laterales simétricas.

Se respeta `prefers-reduced-motion`: se muestran todos los textos y se detiene el movimiento. Las animaciones también se pausan cuando la pestaña no está visible. El efecto utiliza canvas y APIs nativas, sin dependencias externas nuevas.

El precio habitual es US$47. El precio especial es US$9,90 hasta agotar el primer lote. No se añadieron cantidades de cupos, testimonios ni contadores. Para finalizar la oferta hay que cambiar los textos y el valor de los eventos en `dist/app.js` y `netlify/functions/meta-events.mjs`, además del precio en Komvii. Esta página no conoce cuántos accesos se han vendido.

Los tres botones de pago apuntan al checkout suministrado. Debajo de cada uno aparece un enlace menor a WhatsApp (+58 422 3429066).

## Vista local

Con Node instalado: `npm run dev`. Se abre en http://127.0.0.1:4173.

El servidor local de vista previa simula la respuesta de seguimiento y no envía eventos a Meta. Para probar el servidor real usa la versión publicada.

## Meta

Pixel: `1922084565843594`.

La medición se activa tras aceptar las cookies. Eventos: PageView, ViewContent al visualizar la oferta, InitiateCheckout al pulsar el checkout y Contact al pulsar WhatsApp. Cada par navegador/servidor comparte nombre e identificador de evento para deduplicación. Los clics no se registran como compras: Purchase debe configurarse en el checkout de Komvii o con un webhook de pago confirmado.

El token está configurado en Netlify como `META_CAPI_ACCESS_TOKEN`, únicamente en el contexto de producción. Nunca debe añadirse al HTML, a app.js ni a este paquete. El usuario autorizó expresamente el ámbito general del proyecto, después de que Netlify respondiera 403 al intentar usar únicamente Functions. Esto permite que los procesos internos de producción del proyecto lean la variable; no la incorpora al código público. El Pixel y la API de conversiones están activos.

Pruebas: abrir `/?meta_test=1`, aceptar la medición y consultar Test Events en Meta con `TEST3412`. El código de prueba solo se añade a peticiones en modo de pruebas; los visitantes normales no envían ese código. La versión Graph por defecto es v25.0; se puede cambiar con `META_GRAPH_API_VERSION`. El código de prueba se puede sustituir con `META_TEST_EVENT_CODE`.

La función valida origen, método, nombres de evento y la dirección de la página. El precio del evento se fija en el servidor. El token se usa únicamente al enviar el evento a Meta; nunca se devuelve al navegador.

## Publicación

Proyecto Netlify: `b0926f37-c3ce-498d-9bd3-1ef8f74f06bb`.

Con la herramienta oficial de Netlify conectada:

```text
netlify link --id b0926f37-c3ce-498d-9bd3-1ef8f74f06bb
netlify deploy --prod --dir dist --functions netlify/functions --no-build
```

Las credenciales locales y el directorio `.netlify` están excluidos del paquete. Cualquier cambio de variables del servidor requiere volver a desplegar.

## Verificación realizada

- Sintaxis de JavaScript y función del servidor.
- Vista móvil de 441 px, sin desbordamiento horizontal.
- Revisión adicional a 375 px de ancho, sin desbordamiento horizontal.
- Revisión del diseño de escritorio a 1280 px y de la composición alternada de las misiones.
- Apertura de preguntas frecuentes, privacidad y cierre de diálogos.
- Enlaces de checkout y WhatsApp correctos.
- Las seis imágenes nuevas se sirven en WebP; las imágenes de misión se cargan al aproximarse al área visible.
- Pruebas del servidor con respuestas simuladas de Meta: datos del producto, modo de pruebas, validación de origen, eventos permitidos y ausencia de token.
- API de Meta verificada contra el despliegue real: PageView, ViewContent, InitiateCheckout y Contact respondieron HTTP 200 con un evento recibido por cada petición. Todos los envíos de verificación usaron el código de pruebas TEST3412.

Los plazos y requisitos específicos de la garantía no estaban incluidos en el material. Se mantuvo el texto condicional y se incluyó el contacto para consultas.

### Aviso de cookies

Aviso compacto en la esquina inferior izquierda, actualizado el 9 de noviembre de 2026. Texto: «Aquí las cookies, pero no las que se comen jeje 🍪» y «Cómete una». Botones: «Nah» (rechazar medición) y «Ok 🍪» (aceptar medición). Se conserva el acceso a privacidad y las preferencias desde el pie de página. Estilos en `dist/cookie-notice.css`.


### Página de gracias (9 de noviembre de 2026)

Ruta: https://komvii.online/gracias-por-tu-compra. Fuente: `dist/gracias-por-tu-compra.html`, estilos en `dist/gracias.css`. Se reutilizan el fondo de partículas, las apariciones progresivas y las preferencias de cookies. Tres CTA de diagnóstico animados enlazan a la agenda proporcionada, siempre con un enlace pequeño al inicio de sesión de Komvii debajo. Incluye las cinco misiones, el carácter opcional de la sesión y la explicación del posible acompañamiento.

La ruta queda fuera de la navegación de ventas y tiene `noindex, nofollow, noarchive`. Esto evita su indexación, pero no constituye una restricción de acceso: es una página estática accesible mediante su URL.

**Integración pendiente con Komvii:** establecer esta URL como destino posterior a un pago aprobado en el checkout de Punto de Quiebre. No activar para pagos pendientes, reportados o rechazados. La página de Netlify no verifica órdenes de Komvii y no emite Purchase por una visita. Para bloquear también el acceso directo se necesita una integración verificable de pedidos o una redirección firmada desde Komvii; no se simula con parámetros del navegador.

Publicación verificada: deploy `6af1f3d3320b86416653d941`. La ruta sin extensión abre correctamente en producción; se probó el enlace de agenda hasta el formulario de diagnóstico. Vistas revisadas a 320, 375 y 1280 px, sin desbordamiento horizontal. Cookies corregidas en ventas y gracias. JavaScript sin errores en la vista previa; se conserva el consentimiento y no se añade un evento Purchase.


## Komvii Partners

Nueva página: https://komvii.online/komvii-partners. Fuente `dist/komvii-partners.html`; estilos `dist/partners.css`. Negro y esmeralda, con la misma familia tipográfica, partículas, apariciones y flotación de mockups. Usa la portada y los kits suministrados, optimizados a WebP; los cuatro paneles del collage se extrajeron para presentar cada entregable por separado.

Contenido: siete perfiles, cuatro entregables, tres beneficios de ecosistema, cuatro bonos condicionales más Fast Track, resumen de valor US$1.782, inversión US$297 y presentación de Jesús. Los bonos adicionales dependen de confirmar o reservar durante la llamada y de capacidad del equipo. No se publicaron los placeholders de capturas ni testimonios, ni se inventó duración o garantía.

CTA: actualmente abre WhatsApp +584223429066 para coordinar la incorporación. El enlace de pago específico de Partners no fue suministrado. Al recibirlo, cambiar los tres `.partner-apply` y su texto auxiliar; añadir clase `checkout` únicamente si apuntan a un checkout real y retirar `whatsapp`. No reutilizar el checkout de Punto de Quiebre.

Meta utiliza el mismo píxel y API. El catálogo de producto distingue Partners (US$297) de Punto de Quiebre (US$9,90). El servidor determina el producto por la ruta y conserva precios fijos. Eventos: PageView, ViewContent al ver la oferta, Contact al abrir WhatsApp; no se registra una compra por abrir esta página. El consentimiento se comparte entre las páginas.

Verificaciones: sintaxis JavaScript; prueba offline de catálogo de Meta, rutas y precios; movimiento reducido y pausa de animaciones; HTML sin IDs duplicados ni anclas rotas; revisión visual a 320, 375, 768 y 1280 px sin desbordamiento horizontal; enlaces y condiciones.

Publicación Partners verificada: deploy `6af2866a0d95cf406ff7bf19`. Página Partners, portada, mockups y estilos respondieron HTTP200. Punto de Quiebre y la página de gracias siguen respondiendo HTTP200. La API de Meta recibió un ViewContent de Partners en modo TEST3412 (HTTP200, events_received1).
