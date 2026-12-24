// Plantilla "titanio": colores y tienda de ejemplo (productos Apple y accesorios).
// Los productos y precios son inventados para el demo. Las fotos son de Unsplash (u:).
(() => {
  const modelos = {nombre: 'Modelo', opciones: ['iPhone 17 Pro', 'iPhone 17', 'iPhone 16 Pro', 'iPhone 16', 'iPhone 15'].map(nombre => ({nombre}))};
  const plata = '#dcdddf';

  (window.MaitrePlantillas = window.MaitrePlantillas || {}).titanio = {
    id: 'titanio',
    paletas: [
      {id: 'blanco', nombre: 'Blanco', muestra: ['#ffffff', '#f5f5f7', '#0071e3'], vars: {'--fondo': '#ffffff', '--placa': '#f5f5f7', '--tarjeta': '#ffffff', '--texto': '#1d1d1f', '--suave': '#6e6e73', '--linea': '#d9d9de', '--boton': '#0071e3', '--sobre': '#ffffff', '--enlace': '#0066cc', '--oferta': '#b64400', '--modo': 'light'}},
      {id: 'medianoche', nombre: 'Medianoche', muestra: ['#000000', '#1c1c1e', '#2997ff'], vars: {'--fondo': '#000000', '--placa': '#131315', '--tarjeta': '#1c1c1e', '--texto': '#f5f5f7', '--suave': '#a1a1a6', '--linea': '#38383c', '--boton': '#0077ed', '--sobre': '#ffffff', '--enlace': '#4aa3ff', '--oferta': '#ff9f5a', '--modo': 'dark'}},
      {id: 'salvia', nombre: 'Salvia', muestra: ['#ffffff', '#eef2ec', '#2f6b4f'], vars: {'--fondo': '#ffffff', '--placa': '#eff3ed', '--tarjeta': '#ffffff', '--texto': '#17241c', '--suave': '#5d6b62', '--linea': '#d3dcd1', '--boton': '#2f6b4f', '--sobre': '#ffffff', '--enlace': '#2a6248', '--oferta': '#a8480f', '--modo': 'light'}},
      {id: 'lavanda', nombre: 'Lavanda', muestra: ['#ffffff', '#f2f0f8', '#5b4bb5'], vars: {'--fondo': '#ffffff', '--placa': '#f3f1f9', '--tarjeta': '#ffffff', '--texto': '#1f1b2e', '--suave': '#69647c', '--linea': '#dcd8ea', '--boton': '#5b4bb5', '--sobre': '#ffffff', '--enlace': '#5343ac', '--oferta': '#b0420e', '--modo': 'light'}}
    ],
    sitio: {
      v: 1,
      plantilla: 'titanio',
      paleta: 'blanco',
      nombre: 'Titanio',
      eslogan: 'Productos Apple y accesorios, con garantía y entrega en todo el país.',
      logo: '',
      portada: '',
      aviso: 'Envío gratis en compras de más de Q1,000',
      whatsapp: '',
      direccion: 'Zona 10, Ciudad de Guatemala',
      referencia: 'Centro comercial, segundo nivel. Dirección de ejemplo para este demo.',
      mapa: '',
      instagram: '',
      facebook: '',
      horario: [{a: '10:00', z: '20:00'}, {a: '10:00', z: '20:00'}, {a: '10:00', z: '20:00'}, {a: '10:00', z: '20:00'}, {a: '10:00', z: '21:00'}, {a: '10:00', z: '21:00'}, {a: '10:00', z: '19:00'}],
      domicilio: true,
      envio: 35,
      envioGratis: 1000,
      recoger: true,
      cuotas: 12,
      pagos: ['efectivo', 'transferencia', 'tarjeta'],
      laminas: [
        {id: 'l1', titulo: 'iPhone 17 Pro', texto: 'Ya está aquí, en naranja y en plata.', foto: 'u:1757709608566-4b9fd41a7af5', fondo: '#ef8144', lado: 'der', foco: 24, ir: 'iphone-17-pro'},
        {id: 'l2', titulo: 'AirPods Max', texto: 'Tu música, sin el ruido de afuera.', foto: 'u:1613040809024-b4ef7ba99bc3', fondo: '#fdabb2', ir: 'airpods-max'},
        {id: 'l3', titulo: 'MacBook Pro', texto: 'Trabaja todo el día lejos del enchufe.', foto: 'u:1738494610272-73d030462f8e', fondo: '#8b8b8c', ir: 'macbook-pro-14'},
        {id: 'l4', titulo: 'Apple Watch', texto: 'Contesta, paga y entrena desde la muñeca.', foto: 'u:1546868871-7041f2a55e12', fondo: '#ffffff', ir: 'watch'}
      ],
      razones: [
        {icono: 'garantia', titulo: 'Garantía por escrito', texto: '12 meses en equipos nuevos y 6 en reacondicionados.'},
        {icono: 'cuotas', titulo: 'Hasta 12 cuotas', texto: 'Con tarjetas de los bancos participantes.'},
        {icono: 'envio', titulo: 'Entrega en todo el país', texto: 'De 24 a 48 horas en la capital y hasta 3 días en los departamentos.'},
        {icono: 'cambio', titulo: 'Recibimos tu equipo', texto: 'Trae tu iPhone anterior y abónalo a tu compra.'}
      ],
      menu: [
        {id: 'iphone', nombre: 'iPhone', nota: 'Nuevos y reacondicionados.', foto: 'u:1759588071781-2c3ba9128497', fondo: '#000000', items: [
          {id: 'iphone-17-pro', nombre: 'iPhone 17 Pro', marca: 'Apple', desc: 'Cuerpo de aluminio, tres cámaras de 48 MP y batería para todo el día.', precio: 12499, foto: 'u:1764746250417-2cc103a45a56', etiqueta: 'Nuevo', destacado: true, quedan: 8,
            colores: [
              {nombre: 'Naranja', hex: '#e0793a', fotos: ['u:1764746250417-2cc103a45a56', 'u:1764746128564-ddaa23d5d8f8', 'u:1758327059164-396c3602b8f5', 'u:1757709608566-4b9fd41a7af5']},
              {nombre: 'Plata', hex: plata, fotos: ['u:1759588071781-2c3ba9128497', 'u:1759588071895-6b5efd5502af', 'u:1759588071838-d560be56b2a2']}],
            grupos: [{nombre: 'Almacenamiento', opciones: [{nombre: '256 GB'}, {nombre: '512 GB', mas: 2300}, {nombre: '1 TB', mas: 4600}]}],
            ficha: [{t: 'Pantalla', v: '6.3 pulgadas'}, {t: 'Chip', v: 'A19 Pro'}, {t: 'Cámaras', v: 'Tres de 48 MP'}, {t: 'Material', v: 'Aluminio'}, {t: 'Conector', v: 'USB-C'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'iphone-17', nombre: 'iPhone 17', marca: 'Apple', desc: 'Pantalla más grande y fluida, en colores que dan gusto.', precio: 9299, foto: 'u:1776181740171-490cfbed0178', destacado: true, quedan: 14,
            colores: [
              {nombre: 'Lavanda', hex: '#cfc3dd', fotos: ['u:1776181740171-490cfbed0178']},
              {nombre: 'Salvia', hex: '#b9c4ae', fotos: ['u:1758186473516-c78525d63ceb']}],
            grupos: [{nombre: 'Almacenamiento', opciones: [{nombre: '256 GB'}, {nombre: '512 GB', mas: 2200}]}],
            ficha: [{t: 'Pantalla', v: '6.3 pulgadas'}, {t: 'Chip', v: 'A19'}, {t: 'Cámaras', v: 'Dos de 48 MP'}, {t: 'Material', v: 'Aluminio'}, {t: 'Conector', v: 'USB-C'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'iphone-16-pro', nombre: 'iPhone 16 Pro', marca: 'Apple', desc: 'Titanio, zoom de 5 aumentos y control de cámara.', precio: 8499, antes: 9999, foto: 'u:1726587912121-ea21fcc57ff8', quedan: 5,
            colores: [{nombre: 'Titanio natural', hex: '#b9b1a8', fotos: ['u:1726587912121-ea21fcc57ff8']}],
            grupos: [{nombre: 'Almacenamiento', opciones: [{nombre: '128 GB'}, {nombre: '256 GB', mas: 900}]}],
            ficha: [{t: 'Pantalla', v: '6.3 pulgadas'}, {t: 'Chip', v: 'A18 Pro'}, {t: 'Cámaras', v: 'Tres, con zoom óptico'}, {t: 'Material', v: 'Titanio'}, {t: 'Conector', v: 'USB-C'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'iphone-11-pro', nombre: 'iPhone 11 Pro reacondicionado', marca: 'Apple', desc: 'Revisado, limpio y con batería al 90 % o más.', precio: 2999, antes: 3600, foto: 'u:1592750475338-74b7b21085ab', etiqueta: 'Reacondicionado', quedan: 3,
            fotos: ['u:1589492477829-5e65395b66cc'],
            ficha: [{t: 'Pantalla', v: '5.8 pulgadas'}, {t: 'Almacenamiento', v: '256 GB'}, {t: 'Estado', v: 'Como nuevo'}, {t: 'Conector', v: 'Lightning'}, {t: 'Garantía', v: '6 meses'}]}
        ]},
        {id: 'mac', nombre: 'Mac', nota: 'Para estudiar, crear y trabajar.', foto: 'u:1738494610272-73d030462f8e', fondo: '#58585a', items: [
          {id: 'macbook-pro-14', nombre: 'MacBook Pro de 14 pulgadas', marca: 'Apple', desc: 'Para video, música y proyectos pesados, sin hacer ruido.', precio: 16999, foto: 'u:1738494610272-73d030462f8e', destacado: true, quedan: 4,
            fotos: ['u:1738494610263-cd98267f3a0d', 'u:1616560091035-863cdf9e23e6', 'u:1651241678796-422d47d747ce'],
            grupos: [{nombre: 'Memoria', opciones: [{nombre: '16 GB'}, {nombre: '24 GB', mas: 1700}]}, {nombre: 'Almacenamiento', opciones: [{nombre: '512 GB'}, {nombre: '1 TB', mas: 1700}]}],
            ficha: [{t: 'Pantalla', v: '14.2 pulgadas, 120 Hz'}, {t: 'Batería', v: 'Hasta 24 horas'}, {t: 'Puertos', v: 'Tres USB-C, HDMI y lector SD'}, {t: 'Peso', v: '1.55 kg'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'macbook-air-13', nombre: 'MacBook Air de 13 pulgadas', marca: 'Apple', desc: 'Delgada, silenciosa y ligera para llevarla a todos lados.', precio: 9499, antes: 10499, foto: 'u:1611186871348-b1ce696e52c9', quedan: 9,
            fotos: ['u:1541807084-5c52b6b3adef'],
            grupos: [{nombre: 'Almacenamiento', opciones: [{nombre: '256 GB'}, {nombre: '512 GB', mas: 1500}]}],
            ficha: [{t: 'Pantalla', v: '13.6 pulgadas'}, {t: 'Memoria', v: '16 GB'}, {t: 'Batería', v: 'Hasta 18 horas'}, {t: 'Peso', v: '1.24 kg'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'imac-27', nombre: 'iMac de 27 pulgadas reacondicionada', marca: 'Apple', desc: 'Pantalla 5K para el estudio o la oficina, con teclado y mouse.', precio: 7999, foto: 'u:1527443224154-c4a3942d3acf', etiqueta: 'Reacondicionado', quedan: 1,
            ficha: [{t: 'Pantalla', v: '27 pulgadas, 5K'}, {t: 'Memoria', v: '32 GB'}, {t: 'Almacenamiento', v: '1 TB'}, {t: 'Garantía', v: '6 meses'}]}
        ]},
        {id: 'ipad', nombre: 'iPad', nota: 'Dibuja, toma apuntes o ve tu serie.', foto: 'u:1585790050230-5dd28404ccb9', fondo: '#e9eaf0', items: [
          {id: 'ipad-pro', nombre: 'iPad Pro', marca: 'Apple', desc: 'La pantalla más brillante en un iPad, lista para el lápiz.', precio: 9999, foto: 'u:1585790050230-5dd28404ccb9', destacado: true, quedan: 6,
            fotos: ['u:1544244015-0df4b3ffc6b0', 'u:1561154464-82e9adf32764'],
            grupos: [{nombre: 'Tamaño', opciones: [{nombre: '11 pulgadas'}, {nombre: '13 pulgadas', mas: 2800}]}, {nombre: 'Almacenamiento', opciones: [{nombre: '256 GB'}, {nombre: '512 GB', mas: 1800}]}],
            ficha: [{t: 'Conector', v: 'USB-C'}, {t: 'Seguridad', v: 'Face ID'}, {t: 'Compatible con', v: 'Apple Pencil Pro y Magic Keyboard'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'ipad', nombre: 'iPad con lápiz', marca: 'Apple', desc: 'El paquete para la universidad: iPad, lápiz y funda.', precio: 4299, foto: 'u:1589739900243-4b52cd9b104e', quedan: 11,
            ficha: [{t: 'Pantalla', v: '11 pulgadas'}, {t: 'Almacenamiento', v: '128 GB'}, {t: 'Incluye', v: 'Lápiz y funda'}, {t: 'Garantía', v: '12 meses'}]}
        ]},
        {id: 'watch', nombre: 'Watch', nota: 'Tu salud y tus mensajes, en la muñeca.', foto: 'u:1546868871-7041f2a55e12', items: [
          {id: 'watch-se', nombre: 'Apple Watch SE', marca: 'Apple', desc: 'Lo esencial: notificaciones, entrenamientos y detección de caídas.', precio: 2599, foto: 'u:1546868871-7041f2a55e12', destacado: true, quedan: 12,
            fotos: ['u:1579586337278-3befd40fd17a', 'u:1551816230-ef5deaed4a26'],
            grupos: [{nombre: 'Caja', opciones: [{nombre: '40 mm'}, {nombre: '44 mm', mas: 300}]}],
            ficha: [{t: 'Batería', v: 'Hasta 18 horas'}, {t: 'Resistencia', v: 'Agua, hasta 50 metros'}, {t: 'Conexión', v: 'GPS'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'watch-ultra', nombre: 'Apple Watch Ultra', marca: 'Apple', desc: 'Caja de titanio y batería para salidas de varios días.', precio: 7750, foto: 'u:1788458131906-d0878ba5fa4d', quedan: 2,
            ficha: [{t: 'Caja', v: 'Titanio de 49 mm'}, {t: 'Batería', v: 'Hasta 42 horas'}, {t: 'Resistencia', v: 'Agua, hasta 100 metros'}, {t: 'Garantía', v: '12 meses'}]}
        ]},
        {id: 'airpods', nombre: 'AirPods', nota: 'Con cancelación de ruido y sin cables.', foto: 'u:1580477371194-4593e3c7c6cf', items: [
          {id: 'airpods-max', nombre: 'AirPods Max', marca: 'Apple', desc: 'Diadema cómoda, sonido espacial y cancelación de ruido.', precio: 4999, foto: 'u:1609081219090-a6d81d3085bf', destacado: true, quedan: 7,
            colores: [
              {nombre: 'Plata', hex: plata, fotos: ['u:1609081219090-a6d81d3085bf', 'u:1625245488600-f03fef636a3c']},
              {nombre: 'Rosa', hex: '#eab0b4', fotos: ['u:1613040809024-b4ef7ba99bc3']},
              {nombre: 'Azul cielo', hex: '#a9c0d1', fotos: ['u:1785340924133-a72431641bef']},
              {nombre: 'Verde', hex: '#a9c4b6', fotos: ['u:1628202926206-c63a34b1618f']}],
            ficha: [{t: 'Batería', v: 'Hasta 20 horas'}, {t: 'Ruido', v: 'Cancelación activa'}, {t: 'Conector', v: 'USB-C'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'airpods-pro', nombre: 'AirPods Pro', marca: 'Apple', desc: 'Pequeños, resistentes al agua y con estuche MagSafe.', precio: 1999, antes: 2250, foto: 'u:1580477371194-4593e3c7c6cf', destacado: true, quedan: 20,
            fotos: ['u:1603351154351-5e2d0600bb77', 'u:1606841837239-c5a1a4a07af7', 'u:1600294037681-c80b4cb5b434'],
            ficha: [{t: 'Batería', v: 'Hasta 30 horas con el estuche'}, {t: 'Ruido', v: 'Cancelación activa'}, {t: 'Resistencia', v: 'Agua y sudor'}, {t: 'Garantía', v: '12 meses'}]}
        ]},
        {id: 'accesorios', nombre: 'Accesorios', nota: 'Fundas, cargadores y más.', extras: true, foto: 'u:1535157412991-2ef801c1748b', items: [
          {id: 'funda-silicona', nombre: 'Funda de silicona', marca: 'Titanio', desc: 'Suave por fuera, forro de microfibra por dentro.', precio: 185, foto: 'u:1535157412991-2ef801c1748b', quedan: 60,
            colores: [
              {nombre: 'Menta', hex: '#9fdcc9', fotos: ['u:1535157412991-2ef801c1748b']},
              {nombre: 'Coral', hex: '#f08a83', fotos: ['u:1535157412991-2ef801c1748b']},
              {nombre: 'Verde bosque', hex: '#6f8f6a', fotos: ['u:1760443728263-e77345f61eb8']}],
            grupos: [modelos], ficha: [{t: 'Material', v: 'Silicona y microfibra'}, {t: 'Carga inalámbrica', v: 'Compatible'}]},
          {id: 'funda-transparente', nombre: 'Funda transparente con MagSafe', marca: 'Titanio', desc: 'Protege sin tapar el color de tu iPhone.', precio: 225, foto: 'u:1605000977407-2771f2f8e908', quedan: 35,
            grupos: [modelos], ficha: [{t: 'Material', v: 'Policarbonato'}, {t: 'Imanes', v: 'MagSafe'}]},
          {id: 'funda-carbono', nombre: 'Funda de fibra de carbono', marca: 'Titanio', desc: 'Delgada, firme y con imanes para accesorios.', precio: 275, antes: 325, foto: 'u:1692780256774-198bc0a3bbf0', quedan: 18,
            colores: [{nombre: 'Celeste', hex: '#7fb0d6'}, {nombre: 'Rojo', hex: '#b3282d'}, {nombre: 'Azul marino', hex: '#26365c'}, {nombre: 'Verde', hex: '#3f7a55'}],
            grupos: [modelos], ficha: [{t: 'Material', v: 'Fibra de carbono'}, {t: 'Imanes', v: 'MagSafe'}]},
          {id: 'funda-cuero', nombre: 'Funda de cuero con tarjetero', marca: 'Titanio', desc: 'Espacio para dos tarjetas en la parte de atrás.', precio: 295, foto: 'u:1620786963525-4a74f1697a46', quedan: 9,
            grupos: [modelos], ficha: [{t: 'Material', v: 'Cuero'}, {t: 'Tarjetas', v: 'Hasta 2'}]},
          {id: 'cargador-magsafe', nombre: 'Cargador MagSafe', marca: 'Apple', desc: 'Se pega solo y carga rápido.', precio: 425, foto: 'u:1615526674998-2ea0930bfe24', destacado: true, quedan: 25,
            fotos: ['u:1615526675159-e248c3021d3f', 'u:1615526675379-50776f38b087', 'u:1603674554159-b62f6febbce5'],
            ficha: [{t: 'Potencia', v: 'Hasta 25 W'}, {t: 'Cable', v: 'USB-C, 1 metro'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'cargador-3-en-1', nombre: 'Cargador 3 en 1', marca: 'Titanio', desc: 'iPhone, Watch y AirPods con un solo cable.', precio: 650, antes: 750, foto: 'u:1750332191594-d5387a69f7c8', quedan: 10,
            ficha: [{t: 'Potencia', v: 'Hasta 15 W'}, {t: 'Incluye', v: 'Adaptador y cable'}, {t: 'Garantía', v: '6 meses'}]},
          {id: 'base-escritorio', nombre: 'Base de carga de escritorio', marca: 'Titanio', desc: 'Tu iPhone de reloj mientras se carga.', precio: 390, foto: 'u:1786333763706-8122bf39b09e', quedan: 7,
            ficha: [{t: 'Material', v: 'Aluminio'}, {t: 'Potencia', v: 'Hasta 15 W'}]},
          {id: 'cartera-magsafe', nombre: 'Cartera MagSafe', marca: 'Apple', desc: 'Tres tarjetas pegadas a tu iPhone.', precio: 495, foto: 'u:1610303160026-8b60f59d0d0e', quedan: 0,
            ficha: [{t: 'Material', v: 'Cuero'}, {t: 'Tarjetas', v: 'Hasta 3'}]},
          {id: 'magic-keyboard', nombre: 'Magic Keyboard', marca: 'Apple', desc: 'Teclas silenciosas y batería de un mes.', precio: 1150, foto: 'u:1587829741301-dc798b83add3', quedan: 6,
            ficha: [{t: 'Conexión', v: 'Bluetooth'}, {t: 'Idioma', v: 'Español'}, {t: 'Garantía', v: '12 meses'}]}
        ]}
      ]
    }
  };
})();
