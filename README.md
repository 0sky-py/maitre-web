# Servido

Página para vender páginas web a restaurantes, con tres demos de restaurantes ficticios.

## Archivos

- `index.html`: la página principal (portada, demos, planes, pasos, preguntas y contacto).
- `assets/config.js`: tu número de WhatsApp y el mensaje inicial. **Cámbialo antes de publicar.**
- `assets/qrcode.js`: librería para generar los códigos QR (qrcode-generator, licencia MIT).
- `demos/ceniza.html`: asador elegante con carta, carta de vinos y reservas.
- `demos/bruma.html`: cafetería con menú QR, producto del día y carta en inglés. Si abres `bruma.html#mesa-4`, muestra "Mesa 4".
- `demos/chispa.html`: hamburguesas con carrito y pedido por WhatsApp.
- `demos/asta.html`: demo del plan Firma. Casa de cortes campestre en negro con logo de venado animado, brasas, paisaje con parallax, carta interactiva sobre un diagrama de res, cava y reservas con calendario.
- `demos/demo.css` y `demos/demo.js`: la barra de Servido, los avisos y la vista previa del mensaje de WhatsApp que comparten los demos.

## Qué cambiar primero

1. Tu número en `assets/config.js`, por ejemplo `whatsapp: "50212345678"`.
2. Los precios de los planes en `index.html`, en la lista `plans` del script al final.
3. El nombre "Servido", si eliges otro.

## Publicar gratis con GitHub Pages

En el repositorio: Settings > Pages > Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`. La página queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`. Después puedes conectar tu propio dominio en la misma pantalla.

Los QR se generan con la dirección donde esté publicada la página, así que funcionan solos en GitHub Pages o en tu dominio.
