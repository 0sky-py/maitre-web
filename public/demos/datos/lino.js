// Plantilla "lino": colores y tienda de ejemplo (ropa de mujer, hombre y niños).
// Las prendas y los precios son inventados para el demo. Las fotos son de Pexels (p:).
// En una foto, @x,y,z la acerca hacia un punto: así una misma foto muestra la prenda de cada persona.
(() => {
  const t = (...l) => [{nombre: 'Talla', opciones: l.map(x => (Array.isArray(x) ? {nombre: x[0], quedan: x[1]} : {nombre: x}))}];
  const tela = (tela, cuidado, corte) => [{t: 'Tela', v: tela}, ...(corte ? [{t: 'Corte', v: corte}] : []), {t: 'Cuidado', v: cuidado}];
  const frio = 'Lavar en frío, secar a la sombra';
  const base = {'--tarjeta': '#ffffff', '--modo': 'light'};

  (window.MaitrePlantillas = window.MaitrePlantillas || {}).lino = {
    id: 'lino',
    // Los colores salen de tintes naturales para hilo.
    paletas: [
      {id: 'anil', nombre: 'Añil', muestra: ['#ffffff', '#e9edf2', '#2a4278'], vars: {...base, '--fondo': '#ffffff', '--placa': '#eef1f4', '--texto': '#1b2230', '--suave': '#5f6a7c', '--linea': '#d5dbe3', '--boton': '#2a4278', '--sobre': '#ffffff', '--enlace': '#2a4278', '--oferta': '#a83c1f'}},
      {id: 'cochinilla', nombre: 'Cochinilla', muestra: ['#fffdfd', '#f6ebed', '#a1233f'], vars: {...base, '--fondo': '#fffdfd', '--placa': '#f6eeef', '--texto': '#2b161b', '--suave': '#7a6066', '--linea': '#e6d7da', '--boton': '#a1233f', '--sobre': '#ffffff', '--enlace': '#a1233f', '--oferta': '#a1233f'}},
      {id: 'musgo', nombre: 'Musgo', muestra: ['#fdfefc', '#e9efe6', '#3d5f41'], vars: {...base, '--fondo': '#fdfefc', '--placa': '#edf1ea', '--texto': '#1c251d', '--suave': '#5f6c60', '--linea': '#d6ded3', '--boton': '#3d5f41', '--sobre': '#ffffff', '--enlace': '#3d5f41', '--oferta': '#a1471a'}},
      {id: 'nogal', nombre: 'Nogal', muestra: ['#fdfbf8', '#f0e9e0', '#4b3425'], vars: {...base, '--fondo': '#fdfbf8', '--placa': '#f3eee7', '--texto': '#2a2019', '--suave': '#75675b', '--linea': '#e1d8cd', '--boton': '#4b3425', '--sobre': '#ffffff', '--enlace': '#6b4630', '--oferta': '#a1401a'}}
    ],
    sitio: {
      v: 1,
      plantilla: 'lino',
      paleta: 'anil',
      nombre: 'Lino',
      eslogan: 'Ropa fresca para todos los días, hecha en lino y algodón.',
      logo: '',
      portada: '',
      aviso: 'Envío gratis desde Q500',
      whatsapp: '',
      direccion: 'Zona 14, Ciudad de Guatemala',
      referencia: 'Local 12, primer nivel. Dirección de ejemplo para este demo.',
      mapa: '',
      instagram: '',
      facebook: '',
      horario: [{a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '20:00'}, {a: '10:00', z: '20:00'}, {a: '11:00', z: '18:00'}],
      domicilio: true,
      envio: 35,
      envioGratis: 500,
      recoger: true,
      cuotas: 0,
      pagos: ['efectivo', 'transferencia', 'tarjeta'],
      looks: [
        {id: 'vestidos', titulo: 'Vestidos de lino para el calor', foto: 'p:8053677', puntos: [{x: 71, y: 58, p: 'vestido-cruzado', color: 'Mandarina'}, {x: 34, y: 62, p: 'vestido-botones'}]},
        {id: 'trajes', titulo: 'Trajes que no aprietan', foto: 'p:8483769', puntos: [{x: 35, y: 48, p: 'saco-recto', color: 'Blanco'}, {x: 79, y: 50, p: 'saco-recto', color: 'Pistacho'}, {x: 26, y: 86, p: 'pantalon-sastre', color: 'Blanco'}]},
        {id: 'crudo', titulo: 'Un color, cuatro maneras de usarlo', foto: 'p:9255742', puntos: [{x: 25, y: 48, p: 'overol'}, {x: 45, y: 47, p: 'sueter-crudo'}, {x: 63, y: 53, p: 'camisa-ligera'}, {x: 84, y: 49, p: 'chaqueta-cruda'}]}
      ],
      laminas: [
        {id: 'fibra', titulo: 'Se ablanda con cada lavada', texto: 'Lavamos el lino antes de coserlo, para que no encoja en tu casa.', foto: 'p:22441297', ir: 'camisa-mao'},
        {id: 'tres', titulo: 'El mismo traje, en tres colores', texto: 'Saco y pantalón sueltos, con resorte en la cintura.', foto: 'p:7202782', ir: 'traje-suelto'}
      ],
      razones: [
        {icono: 'cambio', titulo: 'Cambios en 15 días', texto: 'Si no te queda, te mandamos la otra talla.'},
        {icono: 'envio', titulo: 'A todo el país', texto: 'De 24 a 72 horas, con número de guía.'},
        {icono: 'cuotas', titulo: 'Paga al recibir', texto: 'En la capital, en efectivo o con tarjeta.'},
        {icono: 'tienda', titulo: 'Pruébatela aquí', texto: 'Aparta por WhatsApp y te la tenemos lista.'}
      ],
      guias: [
        {nombre: 'Mujer', filas: [['Talla', 'Busto', 'Cintura', 'Cadera'], ['XS', '80 a 84 cm', '60 a 64 cm', '86 a 90 cm'], ['S', '84 a 88 cm', '64 a 68 cm', '90 a 94 cm'], ['M', '88 a 94 cm', '68 a 74 cm', '94 a 100 cm'], ['L', '94 a 100 cm', '74 a 80 cm', '100 a 106 cm'], ['XL', '100 a 108 cm', '80 a 88 cm', '106 a 114 cm']]},
        {nombre: 'Pantalones', filas: [['Talla', 'Cintura', 'Cadera', 'Largo'], ['26', '66 cm', '91 cm', '100 cm'], ['28', '71 cm', '96 cm', '101 cm'], ['30', '76 cm', '101 cm', '102 cm'], ['32', '81 cm', '106 cm', '103 cm'], ['34', '86 cm', '111 cm', '104 cm']]},
        {nombre: 'Bebés', filas: [['Talla', 'Estatura', 'Peso'], ['0-3 m', '60 cm', '5 a 6 kg'], ['3-6 m', '66 cm', '6 a 8 kg'], ['6-9 m', '71 cm', '8 a 9 kg'], ['9-12 m', '76 cm', '9 a 10 kg']]}
      ],
      menu: [
        {id: 'vestidos', nombre: 'Vestidos', nota: 'De lino y algodón.', foto: 'p:8053687', items: [
          {id: 'vestido-cruzado', nombre: 'Vestido cruzado', desc: 'Se amarra a la cintura, así que lo ajustas tú. Con mangas cortas y bolsas a los lados.', precio: 495, foto: 'p:8053687', etiqueta: 'Nuevo', destacado: true,
            colores: [{nombre: 'Mandarina', hex: '#f0982d', fotos: ['p:8053687', 'p:8053672', 'p:8053674']}, {nombre: 'Celeste', hex: '#93b5da', fotos: ['p:8053684']}],
            grupos: t(['XS', 2], ['S', 5], ['M', 6], ['L', 3], ['XL', 0]), ficha: tela('Lino', frio, 'Midi, debajo de la rodilla')},
          {id: 'vestido-botones', nombre: 'Vestido de botones', desc: 'Botones de arriba abajo y manga suelta. Abierto también se usa como capa.', precio: 465, foto: 'p:8053677@0,60,240', destacado: true,
            grupos: t(['XS', 0], ['S', 4], ['M', 2], ['L', 4], ['XL', 1]), ficha: tela('Lino', frio, 'Midi, debajo de la rodilla')}
        ]},
        {id: 'sacos', nombre: 'Sacos y trajes', nota: 'Sueltos y ligeros.', foto: 'p:8483813', items: [
          {id: 'saco-recto', nombre: 'Saco recto', desc: 'Hombros amplios y largo a la cadera. Va igual con jeans que con su pantalón.', precio: 695, foto: 'p:8483769@0,18,180', destacado: true,
            colores: [{nombre: 'Blanco', hex: '#f4f3ef', fotos: ['p:8483769@0,18,180', 'p:8483813', 'p:8483761']}, {nombre: 'Pistacho', hex: '#8fd19a', fotos: ['p:8483769@100,20,180']}],
            grupos: t(['XS', 1], ['S', 4], ['M', 5], ['L', 0], ['XL', 2]), ficha: tela('Lino y viscosa', 'Limpieza en seco', 'Recto, amplio')},
          {id: 'traje-suelto', nombre: 'Traje suelto', desc: 'Saco sin forro y pantalón con resorte. Se vende completo.', precio: 985, antes: 1150, foto: 'p:7202782@0,44,220', destacado: true,
            colores: [{nombre: 'Palo de rosa', hex: '#b9717d', fotos: ['p:7202782@0,44,220']}, {nombre: 'Terracota', hex: '#cf8063', fotos: ['p:7202782@46,46,220']}, {nombre: 'Gris', hex: '#8b8d8f', fotos: ['p:7202782@100,42,220']}],
            grupos: t(['S', 3], ['M', 4], ['L', 2], ['XL', 1]), ficha: tela('Algodón', frio, 'Suelto')}
        ]},
        {id: 'blusas', nombre: 'Blusas y camisas', nota: 'Para usar por dentro o por fuera.', foto: 'p:34977351', items: [
          {id: 'camisa-mao', nombre: 'Camisa de cuello mao', desc: 'Lino crudo sin teñir, con botones de madera.', precio: 375, foto: 'p:22441291', destacado: true, fotos: ['p:22441297'],
            grupos: t(['S', 6], ['M', 4], ['L', 5], ['XL', 2]), ficha: tela('Lino', frio, 'Recto')},
          {id: 'blusa-amplia', nombre: 'Blusa amplia', desc: 'Manga larga con puño y caída suave. Se puede bajar de los hombros.', precio: 345, foto: 'p:34977351', destacado: true, fotos: ['p:34977353'],
            grupos: t(['XS', 3], ['S', 3], ['M', 0], ['L', 2]), ficha: tela('Viscosa', frio, 'Amplio')},
          {id: 'camisa-coral', nombre: 'Camisa coral', desc: 'Manga corta y cuello camisero, en una tela que no se transparenta.', precio: 295, antes: 360, foto: 'p:5253948', fotos: ['p:5253937'],
            grupos: t(['S', 2], ['M', 5], ['L', 4], ['XL', 3]), ficha: tela('Viscosa', frio, 'Recto')},
          {id: 'blusa-volantes', nombre: 'Blusa de volantes', desc: 'Volantes en la manga y botones al frente.', precio: 325, foto: 'p:19456439',
            grupos: t(['XS', 1], ['S', 4], ['M', 4], ['L', 0]), ficha: tela('Algodón', frio, 'Recto')},
          {id: 'camisa-ligera', nombre: 'Camisa ligera', desc: 'Lino delgado, para llevar abierta sobre una playera.', precio: 385, foto: 'p:9255742@66,50,290', fotos: ['p:9255735@100,40,190'],
            grupos: t(['S', 2], ['M', 3], ['L', 3]), ficha: tela('Lino', frio, 'Amplio')},
          {id: 'sueter-crudo', nombre: 'Suéter crudo', desc: 'Tejido grueso de algodón, con cuello redondo.', precio: 425, foto: 'p:9255742@43,44,290',
            grupos: t(['S', 1], ['M', 2], ['L', 2]), ficha: tela('Algodón', 'Lavar a mano', 'Recto')}
        ]},
        {id: 'pantalones', nombre: 'Pantalones', nota: 'Con largo para tacón o tenis.', foto: 'p:19456444', items: [
          {id: 'pantalon-lino', nombre: 'Pantalón de lino', desc: 'Tiro alto, pinzas y pierna recta.', precio: 425, foto: 'p:19456444', destacado: true, fotos: ['p:19456438'],
            grupos: t(['26', 2], ['28', 4], ['30', 5], ['32', 1], ['34', 0]), ficha: tela('Lino', frio, 'Recto')},
          {id: 'pantalon-sastre', nombre: 'Pantalón sastre', desc: 'La pareja del saco recto. Cae hasta el zapato.', precio: 445, foto: 'p:8483769@0,100,190',
            colores: [{nombre: 'Blanco', hex: '#f4f3ef', fotos: ['p:8483769@0,100,190']}, {nombre: 'Pistacho', hex: '#8fd19a', fotos: ['p:8483769@92,100,190']}],
            grupos: t(['26', 1], ['28', 3], ['30', 3], ['32', 2], ['34', 1]), ficha: tela('Lino y viscosa', 'Limpieza en seco', 'Amplio')},
          {id: 'jeans-rectos', nombre: 'Jeans rectos', desc: 'Mezclilla lavada, suave desde el primer día.', precio: 395, antes: 450, foto: 'p:34977348', fotos: ['p:34977353'],
            grupos: t(['26', 3], ['28', 5], ['30', 4], ['32', 3], ['34', 2]), ficha: tela('Algodón', frio, 'Recto')}
        ]},
        {id: 'hombre', nombre: 'Hombre', nota: 'Lo mismo, a su medida.', foto: 'p:9255735@14,34,160', items: [
          {id: 'overol', nombre: 'Overol de gabardina', desc: 'Con cinta en la cintura y cuatro bolsas.', precio: 725, foto: 'p:9255735@14,34,150', destacado: true, fotos: ['p:9255738@22,46,190'],
            grupos: t(['S', 1], ['M', 3], ['L', 4], ['XL', 2]), ficha: tela('Algodón', frio, 'Recto')},
          {id: 'chaqueta-cruda', nombre: 'Chaqueta cruda', desc: 'Broches ocultos y capucha que se guarda en el cuello.', precio: 595, foto: 'p:9255742@95,38,290',
            grupos: t(['M', 2], ['L', 3], ['XL', 1]), ficha: tela('Algodón', frio, 'Amplio')},
          {id: 'playera-lino', nombre: 'Camisa blanca de lino', desc: 'Cuello mao y manga corta. Para el puerto y para la oficina.', precio: 295, foto: 'p:22441292',
            grupos: t(['S', 5], ['M', 6], ['L', 6], ['XL', 4]), ficha: tela('Lino', frio, 'Recto')},
          {id: 'abrigo-camel', nombre: 'Abrigo camel', desc: 'Lana ligera, para las noches de Xela.', precio: 1150, foto: 'p:17050928',
            grupos: t(['M', 1], ['L', 1], ['XL', 0]), ficha: tela('Lana', 'Limpieza en seco', 'Recto')}
        ]},
        {id: 'bebes', nombre: 'Bebés', nota: 'Algodón suave, sin etiquetas que piquen.', foto: 'p:28259754', items: [
          {id: 'mameluco-tejido', nombre: 'Mameluco tejido', desc: 'Botones al frente, para cambiarlo sin quitárselo.', precio: 215, foto: 'p:28259754', destacado: true,
            grupos: t(['0-3 m', 3], ['3-6 m', 4], ['6-9 m', 2], ['9-12 m', 2]), ficha: tela('Algodón', 'Lavar a mano')},
          {id: 'mameluco-safari', nombre: 'Mameluco safari', desc: 'Manga corta y broches en la pierna.', precio: 185, foto: 'p:28259755',
            grupos: t(['0-3 m', 0], ['3-6 m', 3], ['6-9 m', 3], ['9-12 m', 1]), ficha: tela('Algodón', frio)},
          {id: 'sueter-rayas', nombre: 'Suéter de rayas', desc: 'Con cuello de botón, para que pase la cabeza.', precio: 195, foto: 'p:28259744',
            grupos: t(['3-6 m', 2], ['6-9 m', 2], ['9-12 m', 4]), ficha: tela('Algodón', 'Lavar a mano')}
        ]},
        {id: 'bolsos', nombre: 'Bolsos', nota: 'Los que van con todo.', extras: true, foto: 'p:22432980', items: [
          {id: 'bolso-verde', nombre: 'Bolso de mano', desc: 'Cabe la libreta, la agenda y el almuerzo.', precio: 385, foto: 'p:22432980', quedan: 6,
            colores: [{nombre: 'Verde', hex: '#4f7f6b', fotos: ['p:22432980']}, {nombre: 'Rosa', hex: '#e2a594', fotos: ['p:22432983']}], ficha: [{t: 'Material', v: 'Piel sintética'}, {t: 'Medidas', v: '28 x 22 cm'}]},
          {id: 'bolso-camara', nombre: 'Bolso cruzado', desc: 'Dos cierres y correa que se ajusta.', precio: 265, foto: 'p:22432989', quedan: 9,
            colores: [{nombre: 'Café', hex: '#8a6251', fotos: ['p:22432989']}, {nombre: 'Negro', hex: '#1f2022', fotos: ['p:22432986']}], ficha: [{t: 'Material', v: 'Piel sintética'}, {t: 'Medidas', v: '20 x 14 cm'}]},
          {id: 'bolso-plisado', nombre: 'Bolso plisado', desc: 'Pequeño y suave, para llevar solo lo necesario.', precio: 295, antes: 340, foto: 'p:22432979', quedan: 3,
            colores: [{nombre: 'Vino', hex: '#5d1731', fotos: ['p:22432979']}, {nombre: 'Gris', hex: '#8f9094', fotos: ['p:22432993']}], ficha: [{t: 'Material', v: 'Piel sintética'}, {t: 'Medidas', v: '24 x 16 cm'}]}
        ]}
      ]
    }
  };
})();
