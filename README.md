# Maître

Página para vender páginas web a restaurantes, hecha con React, Tailwind CSS y componentes de [shadcn/ui](https://ui.shadcn.com), más cuatro demos de restaurantes ficticios.

## Cómo correrla en su computadora

```bash
npm install
npm run dev      # abre la página en http://localhost:5173
npm run build    # genera la versión final en la carpeta dist
```

## Qué cambiar primero

1. **Su número de WhatsApp** en `public/config.js`, por ejemplo `whatsapp: "50212345678"`. No hace falta volver a compilar: el archivo se lee tal cual.
2. **Precios, planes, demos y preguntas** en `src/data.ts`. Ahí está todo el texto; el diseño no se toca.
3. **Colores** en `src/index.css` (`--primary` es el vino y `--brass` el latón, en modo claro y oscuro).

## Estructura

- `src/components/ui/`: componentes de shadcn/ui (Button, Card, Badge, Tabs, Accordion, Table, Sheet, Input, Textarea, Label, Separator, Sonner).
- `src/components/`: las secciones de la página (encabezado, hero con demos, beneficios, planes, proceso, preguntas, contacto y pie).
- `src/data.ts`: el contenido.
- `public/demos/`: los demos de restaurantes (Ceniza, Bruma, Chispa y Asta). Son HTML independientes y se copian tal cual. Ceniza, Bruma y Chispa son además plantillas: su contenido (menú, horario, colores, fotos) está en `public/demos/datos/` y el armador lo reemplaza con el de cada restaurante.
- `armar/` y `src/armar/`: **Arma tu página**, el armador donde un restaurante elige estilo y colores, escribe su menú, contacto y horario, busca su dominio y le manda la página a Maître por WhatsApp. Ve los cambios en vivo en un iPhone.
- `public/propuestas/`: propuestas hechas para un restaurante en particular, como `gastro-pub/`. No se enlazan desde la página principal y tienen `noindex`, así que solo las ve quien recibe el link: `https://SU-USUARIO.github.io/NOMBRE-DEL-REPO/propuestas/gastro-pub/`.
- `components.json`: configuración de shadcn, para agregar más componentes con `npx shadcn@latest add nombre`.

## Fotos de los demos

Los demos usan fotos de [Pexels](https://www.pexels.com), que se pueden usar gratis en proyectos comerciales. Se cargan directo desde Pexels, así que se ven en cuanto la página está publicada. Cada demo tiene un interruptor **Fotos / Ilustración**, y la página principal también. Si las fotos no cargan, el demo muestra la ilustración solo.

Para cambiar una foto, busque el número de la foto en Pexels (el que aparece al final de la dirección, como `/photo/...-19247575/`) y reemplácelo en el HTML del demo.

## Publicar gratis con GitHub Pages

1. Suba el repositorio a GitHub. Con una cuenta gratuita, el repositorio tiene que ser público para usar Pages (Settings > General > Danger Zone > Change visibility).
2. En el repositorio: Settings > Pages > Source: **GitHub Actions**.
3. Cada vez que suba cambios a `main`, el flujo `.github/workflows/deploy.yml` compila y publica la página.

La página queda en `https://SU-USUARIO.github.io/NOMBRE-DEL-REPO/`. Después puede conectar su propio dominio en la misma pantalla. Los códigos QR usan la dirección donde esté publicada, así que funcionan solos.

## Animaciones y fotos

- `src/components/magicui/`: componentes de [Magic UI](https://magicui.design) (licencia MIT) adaptados: el iPhone del inicio, la animación del título y la entrada suave de la imagen. Usan la librería `motion`, y respetan la opción de reducir movimiento del teléfono.
- Las fotos vienen de Unsplash y se recortan a la medida con su CDN (`src/components/photo.tsx`). Para cambiar una foto, cambie su id (la parte después de `photo-` en la dirección de la imagen) en `src/components/hero.tsx`, `src/components/features.tsx` o en `extras` de `src/data.ts`.

## Arma tu página

Está en `https://SU-USUARIO.github.io/NOMBRE-DEL-REPO/armar/`. Hoy funciona sin servidor:

- **Lo que arma cada restaurante se guarda en su propio celular o computadora** (almacenamiento del navegador). En **Mis páginas** puede volver a abrirla, verla o borrarla. Si borra los datos del navegador, se pierde.
- **Enlace para compartir**: la página viaja completa dentro del enlace (comprimida), así usted la abre tal como la armaron. Las fotos que suben no caben en el enlace; esas se mandan aparte por WhatsApp.
- **Dominios**: todo se revisa dentro de la página (`src/armar/dominios.ts`).
  - `.com`: en vivo con el registro oficial (RDAP de Verisign).
  - `.gt` y `.com.gt`: el registro de Guatemala (www.gt) no responde a otras páginas, así que su respuesta se lee con [Jina Reader](https://jina.ai/reader), un servicio gratuito que abre la página del registro y la devuelve como texto. Si no responde, se revisa el DNS (Google o Cloudflare): si el dominio ya funciona en internet sale **Ocupado**; si no, **Parece libre**, y se confirma antes de registrarlo.
  - Para no depender de un servicio gratuito, publique su propio verificador: `servidor/verificar-dominio.js` trae los pasos para Cloudflare Workers (gratis). Luego ponga su dirección en `verificadorDominios` de `public/config.js` y el armador lo usa primero.
  - Para probar una sola forma de revisar, agregue `?fuentes=registro` o `?fuentes=dns` a la dirección del armador.
- **Planes**: el último paso muestra lo que incluye cada plan, con los mismos textos de `src/data.ts` (ahí están de "usted"; el armador los lee de "tú").
- **Siguiente paso**: para que cada restaurante tenga una cuenta con correo y contraseña y vea su página en cualquier dispositivo, hace falta una base de datos (por ejemplo, un proyecto gratuito de Supabase).
