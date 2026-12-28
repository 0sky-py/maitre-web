// Plantilla "seda": colores y tienda de ejemplo (vestidos largos, trajes, zapatos y bolsos de ocasión).
// Los precios y las existencias son inventados para el demo. Las fotos son de Pexels (p:).
(() => {
  const t = (nombres, q) => [{nombre: 'Talla', opciones: nombres.map((nombre, i) => ({nombre, quedan: q[i] ?? 0}))}];
  const vestido = (...q) => t(['XS', 'S', 'M', 'L', 'XL'], q);
  const traje = (...q) => t(['36', '38', '40', '42', '44'], q);
  const zapato = (...q) => t(['35', '36', '37', '38', '39', '40'], q);
  const f = (ocasion, ...resto) => [{t: 'Ocasión', v: ocasion}, ...resto.map(([a, v]) => ({t: a, v}))];
  // Los fondos son claros a propósito: las fotos de fondo blanco toman ese color.
  const claro = {'--tarjeta': '#ffffff', '--sobre': '#ffffff', '--modo': 'light'};

  (window.MaitrePlantillas = window.MaitrePlantillas || {}).seda = {
    id: 'seda',
    paletas: [
      {id: 'malva', nombre: 'Malva', muestra: ['#f4edef', '#a67f8a', '#3b1f2b'], vars: {...claro, '--fondo': '#f4edef', '--placa': '#e9dee1', '--texto': '#2a1a20', '--suave': '#6d5760', '--linea': '#d5c5ca', '--boton': '#3b1f2b', '--nombre': '#a67f8a', '--enlace': '#7a2f4b', '--oferta': '#a12543'}},
      {id: 'salvia', nombre: 'Salvia', muestra: ['#eaf0ea', '#7a9683', '#1f3a2c'], vars: {...claro, '--fondo': '#eaf0ea', '--placa': '#dbe4dc', '--texto': '#17231c', '--suave': '#53645a', '--linea': '#c2cfc5', '--boton': '#1f3a2c', '--nombre': '#74907d', '--enlace': '#1f5a3e', '--oferta': '#9c2f2a'}},
      {id: 'niebla', nombre: 'Niebla', muestra: ['#ebeff4', '#8491ad', '#1d2942'], vars: {...claro, '--fondo': '#ebeff4', '--placa': '#dce2ea', '--texto': '#161c28', '--suave': '#555e70', '--linea': '#c4ccd8', '--boton': '#1d2942', '--nombre': '#7c89a6', '--enlace': '#2c4a86', '--oferta': '#a12543'}},
      {id: 'champan', nombre: 'Champán', muestra: ['#f3ecdd', '#a58a55', '#33291a'], vars: {...claro, '--fondo': '#f3ecdd', '--placa': '#e8dec9', '--texto': '#261f14', '--suave': '#695d48', '--linea': '#d4c7ac', '--boton': '#33291a', '--nombre': '#9f8450', '--enlace': '#6d4d10', '--oferta': '#9c2f2a'}}
    ],
    sitio: {
      v: 1,
      plantilla: 'seda',
      paleta: 'malva',
      nombre: 'Seda',
      eslogan: 'Vestidos y trajes para las noches que se recuerdan.',
      logo: '',
      portada: '',
      whatsapp: '',
      direccion: 'Zona 10, Ciudad de Guatemala',
      referencia: 'Segundo nivel, con parqueo. Dirección de ejemplo para este demo.',
      mapa: '',
      instagram: '',
      facebook: '',
      horario: [{a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '20:00'}, {a: '10:00', z: '18:00'}, {c: true}],
      domicilio: true,
      envio: 45,
      envioGratis: 1500,
      recoger: true,
      cuotas: 0,
      pagos: ['tarjeta', 'transferencia', 'efectivo'],
      citas: true,
      laminas: [
        {id: 'portada', titulo: 'Brisa', foto: 'p:9563075', ir: 'largos'},
        {id: 'rubi', titulo: 'Rubí', foto: 'p:39424448', ir: 'vestido-rubi'},
        {id: 'ciruela', titulo: 'Ciruela', foto: 'p:39424327', ir: 'vestido-ciruela'},
        {id: 'marfil', titulo: 'Marfil', foto: 'p:19771924', ir: 'vestido-marfil'},
        {id: 'palo-rosa', titulo: 'Palo de rosa', foto: 'p:16159325', ir: 'vestido-palo-rosa'},
        {id: 'esmeralda', titulo: 'Esmeralda', foto: 'p:5393871', ir: 'vestido-esmeralda'},
        {id: 'coral', titulo: 'Coral', foto: 'p:14472211', ir: 'vestido-coral'}
      ],
      razones: [
        {icono: 'herramienta', titulo: 'Ajustes incluidos', texto: 'Basta, talle y tirantes.'},
        {icono: 'tienda', titulo: 'Pruebas con cita', texto: 'El probador es solo para ti.'},
        {icono: 'cuotas', titulo: 'Apártalo', texto: 'Con el 30 %, hasta tu fecha.'},
        {icono: 'envio', titulo: 'A todo el país', texto: 'Va planchado, en su funda.'}
      ],
      guias: [
        {nombre: 'Vestidos', filas: [['Talla', 'Busto', 'Cintura', 'Cadera'], ['XS', '80 a 84 cm', '60 a 64 cm', '86 a 90 cm'], ['S', '84 a 88 cm', '64 a 68 cm', '90 a 94 cm'], ['M', '88 a 94 cm', '68 a 74 cm', '94 a 100 cm'], ['L', '94 a 100 cm', '74 a 80 cm', '100 a 106 cm'], ['XL', '100 a 108 cm', '80 a 88 cm', '106 a 114 cm']]},
        {nombre: 'Trajes', filas: [['Talla', 'Pecho', 'Cintura'], ['36', '91 cm', '76 cm'], ['38', '96 cm', '81 cm'], ['40', '101 cm', '86 cm'], ['42', '106 cm', '91 cm'], ['44', '111 cm', '97 cm']]},
        {nombre: 'Zapatos', filas: [['Talla', 'Largo del pie'], ['35', '22.5 cm'], ['36', '23 cm'], ['37', '23.5 cm'], ['38', '24 cm'], ['39', '24.5 cm'], ['40', '25 cm']]}
      ],
      menu: [
        {id: 'largos', nombre: 'Vestidos largos', nota: 'De satén, crepé y pedrería.', foto: 'p:9563071', items: [
          {id: 'vestido-brisa', nombre: 'Vestido Brisa', desc: 'Satén ligero con escote profundo y falda de vuelo completo. Se mueve con cada paso.', precio: 1450, foto: 'p:9563079', etiqueta: 'Nuevo', destacado: true, fotos: ['p:9563071', 'p:9563086', 'p:9563081', 'p:9563080'], grupos: vestido(1, 2, 2, 1, 1), ficha: f('Boda, graduación y gala', ['Tela', 'Satén de seda'], ['Corte', 'Imperio, falda en A'], ['Forro', 'Completo'])},
          {id: 'vestido-esmeralda', nombre: 'Vestido Esmeralda', desc: 'Corpiño bordado a mano, mangas de tul y falda amplia con cola corta.', precio: 2250, foto: 'p:5393871', destacado: true, grupos: vestido(0, 1, 1, 1, 0), ficha: f('Boda, quince años y gala', ['Tela', 'Satén y tul'], ['Corte', 'Princesa'], ['Bordado', 'Pedrería'])},
          {id: 'vestido-coral', nombre: 'Vestido Coral', desc: 'Hombros caídos, talle drapeado y abertura al frente.', precio: 1380, foto: 'p:14472211', destacado: true, fotos: ['p:14472212'], grupos: vestido(1, 1, 2, 1, 1), ficha: f('Boda, graduación y gala', ['Tela', 'Satén'], ['Corte', 'Sirena'], ['Forro', 'Completo'])},
          {id: 'vestido-marfil', nombre: 'Vestido Marfil', desc: 'Manga acampanada y espalda descubierta. También se usa para boda civil.', precio: 1690, foto: 'p:19771924', destacado: true, fotos: ['p:19771916'], grupos: vestido(1, 2, 1, 0, 0), ficha: f('Boda civil, coctel y cena', ['Tela', 'Seda lavada'], ['Corte', 'Recto'], ['Espalda', 'Descubierta'])},
          {id: 'vestido-ciruela', nombre: 'Vestido Ciruela', desc: 'Manga tres cuartos, cinta en la cintura y falda con caída.', precio: 1190, antes: 1390, foto: 'p:39424327', grupos: vestido(1, 1, 1, 2, 1), ficha: f('Boda, quince años y gala', ['Tela', 'Satén tornasol'], ['Corte', 'En A'], ['Forro', 'Hasta la rodilla'])},
          {id: 'vestido-rubi', nombre: 'Vestido Rubí', desc: 'Corsé con varillas, tirantes finos y abertura alta.', precio: 1580, foto: 'p:39424448', etiqueta: 'Nuevo', grupos: vestido(1, 1, 1, 0, 0), ficha: f('Graduación, coctel y gala', ['Tela', 'Satén'], ['Corte', 'Corsé'], ['Forro', 'Completo'])},
          {id: 'vestido-palo-rosa', nombre: 'Vestido Palo de rosa', desc: 'Cuello caído, manga amplia y turbante a juego.', precio: 1290, foto: 'p:16159325', fotos: ['p:16159327'], grupos: vestido(0, 1, 2, 2, 1), ficha: f('Boda y cena', ['Tela', 'Satén pesado'], ['Corte', 'Recto, amplio'], ['Incluye', 'Turbante'])}
        ]},
        {id: 'coctel', nombre: 'Coctel', nota: 'Cortos y a media pierna.', foto: 'p:13776734', items: [
          {id: 'vestido-laguna', nombre: 'Vestido Laguna', desc: 'Escote cuadrado, manga abombada y falda recogida a media pierna.', precio: 890, foto: 'p:13776732', destacado: true, fotos: ['p:13776734'], grupos: vestido(2, 2, 3, 1, 1), ficha: f('Boda civil, coctel y graduación', ['Tela', 'Satén elástico'], ['Corte', 'Midi'], ['Forro', 'Completo'])},
          {id: 'vestido-noche', nombre: 'Vestido lencero negro', desc: 'Tirantes delgados y caída limpia. Con un saco encima también sirve de día.', precio: 690, foto: 'p:3746308', destacado: true, fotos: ['p:3746312', 'p:3746300'], grupos: vestido(3, 4, 4, 3, 2), ficha: f('Coctel y cena', ['Tela', 'Satén mate'], ['Corte', 'Lencero'], ['Largo', 'Midi'])}
        ]},
        {id: 'trajes', nombre: 'Trajes', nota: 'Con ajustes incluidos.', foto: 'p:17050924', items: [
          {id: 'esmoquin-terciopelo', nombre: 'Esmoquin de terciopelo', desc: 'Saco verde botella con solapa de satén negro. El corbatín va incluido.', precio: 2450, foto: 'p:17050924', etiqueta: 'Nuevo', destacado: true, fotos: ['p:17050922'], grupos: traje(1, 1, 2, 1, 0), ficha: f('Boda y gala', ['Tela', 'Terciopelo de algodón'], ['Corte', 'Entallado'], ['Incluye', 'Saco, pantalón y corbatín'])},
          {id: 'traje-marino', nombre: 'Traje azul marino', desc: 'Dos botones y cuadro muy fino, casi liso de lejos.', precio: 1950, foto: 'p:17050927', destacado: true, fotos: ['p:17050925'], grupos: traje(1, 2, 3, 2, 1), ficha: f('Boda, graduación y cena', ['Tela', 'Lana fría'], ['Corte', 'Entallado'], ['Incluye', 'Saco y pantalón'])},
          {id: 'saco-perla', nombre: 'Saco gris perla', desc: 'Para usarlo sin corbata, con pantalón oscuro.', precio: 1250, foto: 'p:17050926', grupos: traje(0, 2, 2, 1, 1), ficha: f('Boda civil, coctel y cena', ['Tela', 'Lino y lana'], ['Corte', 'Recto'], ['Incluye', 'Solo el saco'])}
        ]},
        {id: 'zapatos', nombre: 'Zapatos', nota: 'Para toda la noche.', extras: true, foto: 'p:39457483', items: [
          {id: 'sandalia-plata', nombre: 'Sandalia plateada', desc: 'Tres tiras y tacón de 10 cm.', precio: 485, foto: 'p:39457483', fotos: ['p:39457485'], grupos: zapato(1, 2, 2, 3, 1, 0), ficha: [{t: 'Tacón', v: '10 cm'}, {t: 'Cierre', v: 'Atrás'}]},
          {id: 'sandalia-dorada', nombre: 'Sandalia dorada', desc: 'La misma horma de la plateada, en dorado espejo.', precio: 485, foto: 'p:39457489', grupos: zapato(0, 1, 2, 2, 1, 1), ficha: [{t: 'Tacón', v: '10 cm'}, {t: 'Cierre', v: 'Atrás'}]},
          {id: 'plataforma-terciopelo', nombre: 'Plataforma de terciopelo', desc: 'Azul noche, con correa al tobillo.', precio: 595, foto: 'p:6046183', fotos: ['p:6046186'], grupos: zapato(1, 1, 0, 2, 1, 0), ficha: [{t: 'Tacón', v: '12 cm, con plataforma de 4'}, {t: 'Cierre', v: 'Hebilla'}]},
          {id: 'sandalia-negra', nombre: 'Sandalia negra', desc: 'De charol, con tira en el tobillo.', precio: 465, foto: 'p:39457484', grupos: zapato(2, 2, 3, 3, 2, 1), ficha: [{t: 'Tacón', v: '10 cm'}, {t: 'Cierre', v: 'Atrás'}]},
          {id: 'tacon-rojo', nombre: 'Tacón rojo cruzado', desc: 'Tacón ancho de 7 cm, para bailar sin quitártelos.', precio: 425, antes: 495, foto: 'p:39457479', grupos: zapato(1, 1, 2, 1, 0, 1), ficha: [{t: 'Tacón', v: '7 cm, ancho'}, {t: 'Cierre', v: 'Hebilla'}]}
        ]},
        {id: 'bolsos', nombre: 'Bolsos', nota: 'Donde cabe lo necesario.', extras: true, foto: 'p:22432979', items: [
          {id: 'bolso-vino', nombre: 'Bolso drapeado', desc: 'Correa larga que se quita, para llevarlo en la mano.', precio: 395, foto: 'p:22432979', colores: [{nombre: 'Vino', hex: '#5e1325', fotos: ['p:22432979']}, {nombre: 'Gris', hex: '#85868c', fotos: ['p:22432993']}], quedan: 6, ficha: [{t: 'Medidas', v: '26 x 17 cm'}, {t: 'Correa', v: 'Se quita'}]},
          {id: 'bolso-negro', nombre: 'Bolso rígido negro', desc: 'Asa corta y cierre completo.', precio: 520, foto: 'p:22434770', quedan: 3, ficha: [{t: 'Medidas', v: '24 x 22 cm'}, {t: 'Correa', v: 'Asa fija'}]},
          {id: 'cartera-acolchada', nombre: 'Cartera acolchada', desc: 'Hay en vino y en arena.', precio: 210, foto: 'p:22434780', grupos: [{nombre: 'Color', opciones: [{nombre: 'Vino'}, {nombre: 'Arena'}]}], quedan: 8, ficha: [{t: 'Medidas', v: '13 x 10 cm'}, {t: 'Espacio', v: '8 tarjetas'}]}
        ]}
      ]
    }
  };
})();
