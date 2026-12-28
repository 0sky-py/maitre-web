# Páginas web para negocios

Sitio para vender tiendas en línea y páginas web: página principal, nueve plantillas de ejemplo, un armador donde el cliente hace su propia página y cuentas para administrarla. Hecho con React, Tailwind CSS y [shadcn/ui](https://ui.shadcn.com).

## Correrlo en tu computadora

```bash
npm install
npm run dev      # abre la página en http://localhost:5173
npm run build    # genera la versión final en la carpeta dist
```

## Qué cambiar primero

1. **`public/config.js`**: el nombre del negocio (`marca`), la dirección del sitio (`sitio`) y tu WhatsApp. El nombre se escribe solo ahí y cambia en todas las páginas al publicar.
2. **`src/data.ts`**: precios, planes, plantillas, extras, pasos y preguntas de la página principal. El último paso del armador usa los mismos planes.
3. **`src/index.css`**: los colores. Negro, blanco y un acento (`--jade`).

## Qué hay en cada carpeta

| Carpeta | Qué es |
| --- | --- |
| `src/inicio/` | La página principal: portada con laptop y teléfono, plantillas, galería interactiva, panel de muestra, precios y contacto. |
| `src/tienda/` | El motor de todas las tiendas (bolsa, buscador, filtros, favoritos, pedido por WhatsApp) y el aspecto de **Titanio** y **Silicio**, con comparador y Arma tu PC. |
| `src/ropa/` | Las tiendas de ropa **Lino**, **Lona** y **Seda**: tallas, guía de medidas, fotos con prendas marcadas, lanzamientos y citas. |
| `public/demos/` | Las páginas de restaurante **Ceniza**, **Bruma**, **Chispa** y **Asta** (HTML independiente). |
| `public/demos/datos/` | El contenido de ejemplo y los colores de cada plantilla. |
| `src/armar/` | El armador: plantilla, negocio, productos o menú, contacto y ventas, dominio y envío. |
| `src/cuenta/` y `src/nube/` | Cuentas, panel del cliente y panel del administrador. |
| `src/max/` | Las páginas de lanzamiento del plan Max: el motor, y los ejemplos **Volcán X** y **Cuarzo**. |
| `herramientas/` | Lo que hace las películas: `video-a-cuadros.sh` y los modelos 3D de `render/`. |
| `src/componentes/` | Piezas propias: logo, laptop y teléfono dibujados con CSS, repisa deslizable. |
| `src/components/ui/` | Componentes de shadcn/ui. |
| `public/propuestas/` | Propuestas para un cliente en particular. No se enlazan y tienen `noindex`. |
| `supabase/instalar.sql` | La base de datos: tablas, permisos y fotos. |

## Tiendas

- **Arma tu PC** sale del catálogo: reconoce las piezas por el nombre de la categoría (Procesadores, Placas madre...) y revisa que sean compatibles con la ficha de cada producto: `Socket`, `Memoria`, `Consumo` y `Potencia`.
- **Oferta**: un producto con precio anterior mayor que el actual.
- **Catálogo sin bolsa**: cada producto se pregunta por WhatsApp. Es lo que toca con el plan Catálogo.
- **Nada del ejemplo se publica solo**: el aviso, el carrusel, las razones para comprar, las cuotas y el envío gratis empiezan sin definir.
- En el armador se puede **pegar una lista de Excel** con Nombre, Precio, Precio anterior, Marca, Existencias, Descripción y Categoría.

## Tiendas de ropa

Lino, Lona y Seda usan el mismo motor que las demás tiendas; en `src/ropa/` está solo lo que las distingue. Cada una tiene su archivo `.tsx` (la portada y la barra) y su `.css` (letra, formas y detalles). Los colores y el ejemplo están en `public/demos/datos/`.

- **Tallas**: son un grupo de opciones que se llama `Talla`, y cada una lleva sus existencias (`quedan`). Con 0 sale tachada y no se puede pedir. La talla que elige la persona se recuerda en su navegador.
- **Lino**: la portada es una foto con prendas marcadas (`looks`). Los puntos se guardan en porcentajes de la foto, así que siguen en su lugar aunque se recorte.
- **Lona**: "¿Qué talla eres?" filtra la portada, y `estreno` pone la cuenta regresiva de un lanzamiento. La fecha va en hora de Guatemala. Cuando pasa, la página dice que ya salió.
- **Seda**: "¿A dónde vas?" sale del dato `Ocasión` de cada prenda ("Boda, graduación y gala" cuenta como tres). La foto de portada con fondo blanco se funde con la página; si el fondo es de otro color, la portada entera toma ese color. Las citas usan el horario de la tienda y se piden por WhatsApp.
- **Guía de tallas** (`guias`): tablas que se escriben o se pegan de Excel en el armador.
- Al **pegar un inventario** en el armador también se reconocen las columnas Talla y Color. Si cada talla viene en su propia fila, se juntan en un solo producto.

En los datos de ejemplo, una foto puede llevar encuadre: `p:8053677@0,60,240` la acerca a 240 % hacia el punto 0 %, 60 %.

La tienda real que aparece en la página principal (`#caso`) se cambia en `caso`, dentro de `src/data.ts`, y sus capturas son `mf-pc.webp` y `mf-cel.webp`, en `src/inicio/vistas/`.

## Páginas Max

Una película que avanza con el dedo al bajar la página, como las de los lanzamientos de Apple. Están en `demos/volcan.html` y `demos/cuarzo.html`.

**Hacer una nueva a partir de un video:**

1. Graba el producto girando despacio, a 60 cuadros por segundo y con fondo negro o blanco parejo (o usa el video oficial, si te dieron permiso).
2. `sh herramientas/video-a-pelicula.sh producto.mp4 nombre`. Deja la película y su mapa de movimiento en `public/max/nombre/`. Necesita ffmpeg y Python con `pip install numpy opencv-python-headless pillow`.
3. Copia `src/max/volcan.tsx` con otro nombre y cambia `nombre`, los textos (`tomas`) y los datos. Cada toma dice en qué parte del recorrido aparece (`de`) y se va (`a`), de 0 a 1.
4. Copia `demos/volcan.html`, apunta el `script` a tu archivo y agrégala en `vite.config.ts`.

**Hacerla en 3D:** `herramientas/render/` tiene los modelos de Volcán X y Cuarzo, hechos con Blender desde Python. Al cambiar `pedido.json` y subirlo a `main`, GitHub saca los 960 cuadros en unos 45 minutos, repartidos entre 20 máquinas, y guarda las películas en `public/max/`. Si solo quieres cambiar la calidad del video, pon en `usar` el número de la última corrida: los cuadros se guardan 7 días. En repositorios públicos es gratis.

**Por qué se ve fluida:** cada película lleva 480 cuadros en un MP4, y el decodificador del propio teléfono los abre uno por uno (WebCodecs). Aun así, al frenar despacio se notarían los pasos. Por eso cada película trae un mapa (`g-mapa.webp` y `c-mapa.webp`) que dice hacia dónde se mueve cada parte de la imagen entre un cuadro y el siguiente, y la tarjeta gráfica arma cualquier momento de en medio (WebGL 2). Al detenerse, siempre queda en un cuadro real, nítido. Y para que no se congele con datos lentos, el video está acomodado (`herramientas/ordena.py`): primero bajan unos cuadros repartidos por toda la película, y con menos de 1 MB ya se mueve completa. El avance sigue al dedo con un resorte, así la rueda del ratón tampoco da tirones.

Si algo de eso falta, hay respaldo: 120 fotos sueltas (`g/` y `c/`) cuando no se puede abrir el video, y un lienzo normal cuando no hay tarjeta gráfica.

Qué hace cada pieza de `src/max/`: `motor.ts` mide el avance, `video.ts` abre los cuadros del MP4, `pelicula.ts` elige entre el video y las fotos, `pantalla.ts` los dibuja, `cine.tsx` los junta con los textos, y `ventana.tsx` mete la foto en las letras. Si la persona pide menos movimiento en su teléfono, la película se muestra como fotos fijas.

**Prueba en iPhone:** en la pestaña Actions, "Prueba en iPhone" y luego "Run workflow". GitHub abre las páginas en Safari dentro de un iPhone simulado, revisa que no haya errores y deja las capturas (`herramientas/iphone/`).

**Tomas muy oscuras:** la propiedad `luz` de `Cine` aclara la película por tramos, sin volver a hacerla (mira `src/max/volcan.tsx`).

## Pagos con tarjeta

Lo que hay en la página es una **muestra** (`src/componentes/pago.tsx`): la tarjeta se llena sola con datos de prueba y no se cobra, no se guarda ni se envía nada. Aparece en `#pagos`, al pie de los planes Pedidos, Firma y Max, en el pago de las tiendas de ejemplo y en el botón Comprar de las páginas Max.

Para cobrar de verdad en la página de un cliente:

1. El cliente abre la cuenta en la pasarela a su nombre (Recurrente, BAC, NeoNet u otra). El dinero le llega a él.
2. El cobro se crea desde una función del servidor (Supabase Edge Functions), con la clave secreta de la pasarela guardada ahí. **Nunca pongas esa clave en este repositorio ni en `public/config.js`.**
3. La persona paga en el formulario de la propia pasarela, así los datos de la tarjeta no pasan por tu página. La pasarela avisa por webhook cuando se aprueba.

## Fotos

- Las fotos de ejemplo se cargan desde [Unsplash](https://unsplash.com/license) y [Pexels](https://www.pexels.com/license/). En los datos, `u:` es de Unsplash y `p:` de Pexels; después va el número o código que aparece en la dirección de la foto.
- Las que sube cada cliente se achican en su teléfono y se guardan en Supabase.
- `src/inicio/vistas/` son capturas de las plantillas para la página principal. Si cambias el diseño de una plantilla, hay que tomarlas de nuevo.
- `public/og.jpg` es la imagen que sale al compartir el enlace.
- `public/icono.svg`, `icono-96.png` e `icono-180.png` son el icono de la pestaña, el de Google y el de la pantalla de inicio del celular.
- `public/404.html` aparece cuando la dirección no existe. `sitemap.xml` y `robots.txt` son para los buscadores.

## Publicar

Cada cambio en `main` se compila y se publica solo en GitHub Pages (`.github/workflows/deploy.yml`). Para usar tu dominio: Settings > Pages > Custom domain, y cambia `sitio` en `public/config.js`.

## Cuentas y publicación de páginas

| Dirección | Qué es |
| --- | --- |
| `cuenta/` | Entrar, crear cuenta y ver las páginas propias. Un administrador ve ahí las de todos. |
| `r/?mitienda` | La página pública de un cliente. Es la dirección que va en el código QR. |
| `demos/titanio.html?v=...` | Vista previa de un borrador, para quien tenga el enlace. |
| `legal/` | Aviso de privacidad y términos (`src/legal/main.tsx`). |

1. El cliente edita un **borrador**. El público solo ve la versión **publicada**.
2. Cuando la envía, aparece en **Por atender** en el panel del administrador. Ahí se le pone plan y dirección, y se publica.
3. Con los planes Pedidos, Firma y Max, el cliente publica sus cambios solo. Con Presencia y Catálogo, pide que se los publiquen.

En la base de datos el plan Catálogo se llama `Reservas`, su nombre anterior.

`supabaseUrl` y `supabaseKey` van en `public/config.js` y son públicas: los datos los protegen las reglas de la base. **Nunca subas la clave secreta** (`sb_secret_...` o `service_role`).

## Dominios

El armador revisa los dominios sin salir de la página (`src/armar/dominios.ts`): los `.com` con Verisign y los `.gt` con el registro de Guatemala, leído con [Jina Reader](https://jina.ai/reader). Si el registro no responde, revisa el DNS y avisa que falta confirmar. Para no depender de un servicio gratuito, publica tu propio verificador con `servidor/verificar-dominio.js` y pon su dirección en `verificadorDominios`.
