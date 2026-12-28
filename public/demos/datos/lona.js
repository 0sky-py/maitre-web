// Plantilla "lona": colores y tienda de ejemplo (ropa urbana, tenis y gorras).
// Los precios y las existencias son inventados para el demo. Las fotos son de Pexels (p:).
(() => {
  // Tallas con sus unidades: num(36, 2, 0, 5...) da 36: 2, 37: agotada, 38: 5...
  const num = (desde, ...q) => [{nombre: 'Talla', opciones: q.map((quedan, i) => ({nombre: String(desde + i), quedan}))}];
  const ropa = (...q) => [{nombre: 'Talla', opciones: ['S', 'M', 'L', 'XL'].map((nombre, i) => ({nombre, quedan: q[i] ?? 0}))}];
  const par = (mat, corte) => [{t: 'Material', v: mat}, {t: 'Corte', v: corte}, {t: 'Horma', v: 'Normal, pide tu talla de siempre'}];
  const base = {'--fondo': '#ffffff', '--tarjeta': '#ffffff', '--placa': '#f1f1ee', '--texto': '#0d0d0e', '--suave': '#5c5c61', '--linea': '#c9c9c6', '--modo': 'light'};
  const tono = (c, sobre, oferta) => ({...base, '--boton': c, '--sobre': sobre, '--marca': c, '--sobre-marca': sobre, '--enlace': c === '#ff5b1f' ? '#0d0d0e' : c, '--oferta': oferta});

  // El lanzamiento del ejemplo siempre es el próximo sábado a las 10 de la mañana, hora de Guatemala.
  const sabado = () => {
    const d = new Date(Date.now() - 6 * 3600e3);
    d.setUTCDate(d.getUTCDate() + (((6 - d.getUTCDay() + 7) % 7) || 7));
    return d.toISOString().slice(0, 10) + 'T10:00';
  };

  (window.MaitrePlantillas = window.MaitrePlantillas || {}).lona = {
    id: 'lona',
    paletas: [
      {id: 'azul', nombre: 'Azul', muestra: ['#2340ff', '#ffffff', '#0d0d0e'], vars: tono('#2340ff', '#ffffff', '#c4240f')},
      {id: 'asfalto', nombre: 'Asfalto', muestra: ['#0d0d0e', '#ffffff', '#f1f1ee'], vars: tono('#0d0d0e', '#ffffff', '#c4240f')},
      {id: 'cancha', nombre: 'Cancha', muestra: ['#0a6a3d', '#ffffff', '#0d0d0e'], vars: tono('#0a6a3d', '#ffffff', '#c4240f')},
      {id: 'balon', nombre: 'Balón', muestra: ['#ff5b1f', '#ffffff', '#0d0d0e'], vars: tono('#ff5b1f', '#0d0d0e', '#b3300a')}
    ],
    sitio: {
      v: 1,
      plantilla: 'lona',
      paleta: 'azul',
      nombre: 'Lona',
      eslogan: 'Hecho para la calle',
      logo: '',
      portada: '',
      aviso: 'Envío gratis desde Q800',
      whatsapp: '',
      direccion: 'Zona 1, Ciudad de Guatemala',
      referencia: 'Sobre la Sexta Avenida. Dirección de ejemplo para este demo.',
      mapa: '',
      instagram: '',
      facebook: '',
      horario: [{a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '19:00'}, {a: '10:00', z: '20:00'}, {a: '10:00', z: '20:00'}, {a: '10:00', z: '17:00'}],
      domicilio: true,
      envio: 40,
      envioGratis: 800,
      recoger: true,
      cuotas: 0,
      pagos: ['efectivo', 'transferencia', 'tarjeta'],
      laminas: [
        {id: 'marea', titulo: 'Sudadera Marea', foto: 'p:30410062', ir: 'sudadera-marea'},
        {id: 'sudaderas', titulo: 'Sudaderas', foto: 'p:30410057', ir: 'sudaderas'},
        {id: 'noche', titulo: 'Conjunto Noche', foto: 'p:30410060', ir: 'conjunto-noche'}
      ],
      estreno: {titulo: 'Jordan 4 negro y rojo', fecha: sabado(), foto: 'p:6050916', fondo: '#dcda45'},
      razones: [
        {icono: 'original', titulo: 'Pares originales', texto: 'Con su caja y su etiqueta.'},
        {icono: 'cambio', titulo: 'Cambias de talla', texto: 'Tienes 7 días, sin usarlos.'},
        {icono: 'envio', titulo: 'A todo el país', texto: 'De 24 a 72 horas, con guía.'},
        {icono: 'tienda', titulo: 'Apártalos', texto: 'Con el 50 %, por 15 días.'}
      ],
      guias: [
        {nombre: 'Tenis', filas: [['Talla', 'US hombre', 'US mujer', 'Largo del pie'], ['36', '4', '5.5', '23 cm'], ['37', '5', '6.5', '23.5 cm'], ['38', '5.5', '7', '24 cm'], ['39', '6.5', '8', '24.5 cm'], ['40', '7', '8.5', '25 cm'], ['41', '8', '9.5', '26 cm'], ['42', '8.5', '10', '26.5 cm'], ['43', '9.5', '11', '27.5 cm'], ['44', '10', '11.5', '28 cm'], ['45', '11', '12.5', '29 cm']]},
        {nombre: 'Ropa', filas: [['Talla', 'Pecho', 'Largo'], ['S', '106 cm', '68 cm'], ['M', '112 cm', '70 cm'], ['L', '118 cm', '72 cm'], ['XL', '124 cm', '74 cm']]}
      ],
      menu: [
        {id: 'tenis', nombre: 'Tenis', nota: 'Con su caja.', foto: 'p:5710077', items: [
          {id: 'jordan-1-rey', nombre: 'Jordan 1 High azul rey', marca: 'Jordan', desc: 'Piel negra y azul, con la suela azul completa.', precio: 1850, foto: 'p:5710077', etiqueta: 'Nuevo', destacado: true, grupos: num(38, 1, 2, 3, 2, 1, 0, 1), ficha: par('Piel', 'Bota')},
          {id: 'nb-550-verde', nombre: 'New Balance 550 verde', marca: 'New Balance', desc: 'Blanco con verde y suela color hueso.', precio: 1395, foto: 'p:6050914', destacado: true, grupos: num(37, 2, 3, 2, 3, 2, 2, 0, 1), ficha: par('Piel', 'Bajo')},
          {id: 'dunk-low-azul', nombre: 'Dunk Low azul', marca: 'Nike', desc: 'El de siempre, en blanco y azul.', precio: 1290, foto: 'p:5710081', destacado: true, grupos: num(36, 2, 2, 0, 3, 4, 2, 2, 1), ficha: par('Piel', 'Bajo')},
          {id: 'jordan-1-rojo', nombre: 'Jordan 1 High rojo', marca: 'Jordan', desc: 'Rojo y negro, los colores con los que empezó todo.', precio: 2150, foto: 'p:6050929', destacado: true, grupos: num(40, 1, 1, 2, 0, 1), ficha: par('Piel', 'Bota')},
          {id: 'jordan-4-crema', nombre: 'Jordan 4 negro y crema', marca: 'Jordan', desc: 'Gamuza negra, detalles celestes y suela crema.', precio: 2390, foto: 'p:5710083', destacado: true, grupos: num(39, 1, 0, 2, 1, 1), ficha: par('Gamuza', 'Medio')},
          {id: 'dunk-low-rojo', nombre: 'Dunk Low rojo', marca: 'Nike', desc: 'Blanco y rojo, para usarlos todos los días.', precio: 1250, antes: 1390, foto: 'p:5710082', grupos: num(36, 1, 3, 2, 2, 0, 1), ficha: par('Piel', 'Bajo')},
          {id: 'jordan-1-tie', nombre: 'Jordan 1 High marino', marca: 'Jordan', desc: 'Tela teñida a mano: no hay dos pares iguales.', precio: 1990, foto: 'p:5710076', destacado: true, grupos: num(38, 1, 0, 1, 2, 1), ficha: par('Lona y piel', 'Bota')},
          {id: 'dunk-high-verde', nombre: 'Dunk High verde', marca: 'Nike', desc: 'Verde oscuro con blanco, de corte alto.', precio: 1450, foto: 'p:6050917', grupos: num(39, 2, 2, 3, 2, 1, 1), ficha: par('Piel', 'Bota')},
          {id: 'force-naranja', nombre: 'Air Force 1 naranja', marca: 'Nike', desc: 'Con huesos impresos y suela que brilla en la oscuridad.', precio: 1590, antes: 1850, foto: 'p:6050922', grupos: num(40, 1, 1, 0, 1), ficha: par('Piel', 'Bajo')},
          {id: 'jordan-3-blanco', nombre: 'Jordan 3 blanco', marca: 'Jordan', desc: 'Piel blanca con media suela negra.', precio: 1890, foto: 'p:6050919', grupos: num(39, 0, 2, 1, 2, 1), ficha: par('Piel', 'Medio')},
          {id: 'rubber-amarillo', nombre: 'Rubber Dunk amarillo', marca: 'Nike', desc: 'Suela gruesa y etiqueta colgante.', precio: 1790, foto: 'p:5710087', grupos: num(41, 1, 1, 1), ficha: par('Tela y piel', 'Bajo')},
          {id: 'jordan-1-verde', nombre: 'Jordan 1 High verde', marca: 'Jordan', desc: 'Verde parejo con blanco y negro.', precio: 1790, foto: 'p:5710075', grupos: num(40, 0, 0, 0, 0), ficha: par('Piel', 'Bota')}
        ]},
        {id: 'sudaderas', nombre: 'Sudaderas', nota: 'Gruesas y amplias.', foto: 'p:30410062', items: [
          {id: 'sudadera-marea', nombre: 'Sudadera Marea', desc: 'Cuatro azules en las mangas, capucha doble y bolsa al frente.', precio: 485, foto: 'p:30410062', etiqueta: 'Nuevo', destacado: true, fotos: ['p:30410064'], grupos: ropa(3, 5, 4, 2), ficha: [{t: 'Material', v: 'Algodón'}, {t: 'Corte', v: 'Amplio'}, {t: 'Peso', v: '400 g/m²'}]},
          {id: 'conjunto-noche', nombre: 'Conjunto Noche', desc: 'Sudadera y pantalón recto, los dos en negro.', precio: 795, foto: 'p:30410060', destacado: true, grupos: ropa(1, 3, 2, 0), ficha: [{t: 'Material', v: 'Algodón'}, {t: 'Corte', v: 'Amplio'}, {t: 'Peso', v: '400 g/m²'}]},
          {id: 'sudadera-lila', nombre: 'Sudadera lila', desc: 'Afelpada por dentro. También hay pantalón a juego.', precio: 420, foto: 'p:6311486', fotos: ['p:6311485'], grupos: ropa(2, 3, 0, 1), ficha: [{t: 'Material', v: 'Algodón'}, {t: 'Corte', v: 'Recto'}, {t: 'Peso', v: '320 g/m²'}]},
          {id: 'sudadera-negra', nombre: 'Sudadera negra lisa', desc: 'Sin logos ni estampados.', precio: 365, foto: 'p:6311477', fotos: ['p:6311473'], grupos: ropa(6, 8, 7, 5), ficha: [{t: 'Material', v: 'Algodón'}, {t: 'Corte', v: 'Recto'}, {t: 'Peso', v: '320 g/m²'}]},
          {id: 'sudadera-naranja', nombre: 'Sudadera naranja', desc: 'Para que te vean de lejos.', precio: 385, antes: 450, foto: 'p:30720845', fotos: ['p:30720843'], grupos: ropa(0, 2, 3, 2), ficha: [{t: 'Material', v: 'Algodón'}, {t: 'Corte', v: 'Recto'}, {t: 'Peso', v: '320 g/m²'}]},
          {id: 'sueter-blanco', nombre: 'Suéter blanco liso', desc: 'Cuello redondo y puños anchos.', precio: 345, foto: 'p:9558772', fotos: ['p:9558776'], grupos: ropa(2, 4, 4, 1), ficha: [{t: 'Material', v: 'Algodón'}, {t: 'Corte', v: 'Amplio'}, {t: 'Peso', v: '320 g/m²'}]}
        ]},
        {id: 'playeras', nombre: 'Playeras', nota: 'Amplias, de algodón pesado.', foto: 'p:9558768', items: [
          {id: 'playera-amplia', nombre: 'Playera amplia', desc: 'Hombro caído y manga hasta el codo.', precio: 195, foto: 'p:9558768', destacado: true,
            colores: [{nombre: 'Rosa', hex: '#cf7486', fotos: ['p:9558768', 'p:9558764', 'p:9558694']}, {nombre: 'Negra', hex: '#121214', fotos: ['p:9558766']}, {nombre: 'Blanca', hex: '#f6f6f4', fotos: ['p:9558777']}],
            grupos: ropa(8, 12, 10, 6), ficha: [{t: 'Material', v: 'Algodón'}, {t: 'Corte', v: 'Amplio'}, {t: 'Peso', v: '240 g/m²'}]}
        ]},
        {id: 'gorras', nombre: 'Gorras', nota: 'Una talla, se ajustan atrás.', extras: true, foto: 'p:9558763', items: [
          {id: 'gorra-trailera', nombre: 'Gorra trailera', desc: 'Frente blanco de espuma y malla negra.', precio: 165, foto: 'p:9558763', destacado: true, fotos: ['p:9558688', 'p:9558689'], quedan: 14, ficha: [{t: 'Material', v: 'Espuma y malla'}]}
        ]}
      ]
    }
  };
})();
