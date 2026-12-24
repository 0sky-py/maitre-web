// Plantilla "silicio": colores y tienda de ejemplo (componentes y computadoras).
// Los productos y precios son inventados para el demo. Las fotos son de Unsplash (u:).
//
// "Arma tu PC" usa las categorías por su nombre (Procesadores, Placas madre, Memoria RAM...) y la ficha
// de cada producto: "Socket" y "Memoria" deciden si las piezas son compatibles; "Consumo" y "Potencia", la fuente.
(() => {
  (window.MaitrePlantillas = window.MaitrePlantillas || {}).silicio = {
    id: 'silicio',
    paletas: [
      {id: 'negro', nombre: 'Negro', muestra: ['#000000', '#1c1c1f', '#f5f5f7'], vars: {'--fondo': '#000000', '--placa': '#101012', '--tarjeta': '#1a1a1d', '--texto': '#f5f5f7', '--suave': '#a1a1a6', '--linea': '#333338', '--boton': '#f5f5f7', '--sobre': '#000000', '--enlace': '#7cc0ff', '--oferta': '#ffb35c', '--modo': 'dark'}},
      {id: 'cobalto', nombre: 'Cobalto', muestra: ['#050a18', '#14203d', '#3d7bff'], vars: {'--fondo': '#050a18', '--placa': '#0b1328', '--tarjeta': '#131e3a', '--texto': '#f2f6ff', '--suave': '#a3b3d2', '--linea': '#2a395f', '--boton': '#2f6bf0', '--sobre': '#ffffff', '--enlace': '#8bb4ff', '--oferta': '#ffb35c', '--modo': 'dark'}},
      {id: 'carmin', nombre: 'Carmín', muestra: ['#0c0607', '#241417', '#d92f45'], vars: {'--fondo': '#0c0607', '--placa': '#160c0e', '--tarjeta': '#221316', '--texto': '#fbf3f4', '--suave': '#bda7aa', '--linea': '#43292d', '--boton': '#cf2a40', '--sobre': '#ffffff', '--enlace': '#ff929d', '--oferta': '#ffb35c', '--modo': 'dark'}},
      {id: 'claro', nombre: 'Claro', muestra: ['#ffffff', '#f3f4f6', '#16181d'], vars: {'--fondo': '#ffffff', '--placa': '#f4f5f7', '--tarjeta': '#ffffff', '--texto': '#16181d', '--suave': '#626873', '--linea': '#d8dbe1', '--boton': '#16181d', '--sobre': '#ffffff', '--enlace': '#0a58ca', '--oferta': '#b04300', '--modo': 'light'}}
    ],
    sitio: {
      v: 1,
      plantilla: 'silicio',
      paleta: 'negro',
      nombre: 'Silicio',
      eslogan: 'Componentes, computadoras y periféricos. Te ayudamos a armar la tuya.',
      logo: '',
      portada: '',
      aviso: 'Armamos y probamos tu PC sin costo',
      whatsapp: '',
      direccion: 'Zona 9, Ciudad de Guatemala',
      referencia: 'Con parqueo para clientes. Dirección de ejemplo para este demo.',
      mapa: '',
      instagram: '',
      facebook: '',
      horario: [{a: '09:00', z: '18:30'}, {a: '09:00', z: '18:30'}, {a: '09:00', z: '18:30'}, {a: '09:00', z: '18:30'}, {a: '09:00', z: '18:30'}, {a: '09:00', z: '15:00'}, {c: true}],
      domicilio: true,
      envio: 45,
      envioGratis: 1500,
      recoger: true,
      cuotas: 12,
      pagos: ['efectivo', 'transferencia', 'tarjeta'],
      laminas: [
        {id: 'l1', titulo: 'GeForce RTX 4080 SUPER', texto: 'Juega en 4K sin bajar los ajustes.', foto: 'u:1727176763565-1d983341bb95', fondo: '#0b0b0b', ir: 'rtx-4080-super'},
        {id: 'l2', titulo: 'Arma tu PC', texto: 'Elige cada pieza. Te avisamos si algo no es compatible.', foto: 'u:1587202372775-e229f172b9d7', fondo: '#010616', ir: 'arma'},
        {id: 'l3', titulo: 'Laptops para crear y jugar', texto: 'Listas para salir de la caja y ponerse a trabajar.', foto: 'u:1603302576837-37561b2e2302', fondo: '#0c0108', ir: 'laptops'},
        {id: 'l4', titulo: 'ROG Astral RTX 5080', texto: 'Edición especial. Quedan pocas.', foto: 'u:1762838362452-fea83ce9c34c', fondo: '#1d1e21', ir: 'rog-astral-5080'}
      ],
      razones: [
        {icono: 'herramienta', titulo: 'Armado gratis', texto: 'Compra las piezas aquí y te entregamos la PC armada y probada.'},
        {icono: 'garantia', titulo: 'Garantía en tienda', texto: 'La gestionas con nosotros, no con el fabricante.'},
        {icono: 'cuotas', titulo: 'Hasta 12 cuotas', texto: 'Con tarjetas de los bancos participantes.'},
        {icono: 'soporte', titulo: 'Te asesoramos', texto: 'Dinos qué juegas o qué programas usas y te decimos qué necesitas.'}
      ],
      menu: [
        {id: 'graficas', nombre: 'Tarjetas de video', nota: 'Para jugar, editar y crear.', foto: 'u:1591488320449-011701bb6704', fondo: '#1b1c20', items: [
          {id: 'rtx-4080-super', nombre: 'GeForce RTX 4080 SUPER Founders Edition', marca: 'NVIDIA', desc: '16 GB de memoria y trazado de rayos para jugar en 4K.', precio: 11490, antes: 12490, foto: 'u:1727176763565-1d983341bb95', destacado: true, quedan: 3, fotos: ['u:1591405351990-4726e331f141', 'u:1591488320449-011701bb6704'],
            ficha: [{t: 'Memoria de video', v: '16 GB GDDR6X'}, {t: 'Consumo', v: '320 W'}, {t: 'Salidas', v: 'HDMI y tres DisplayPort'}, {t: 'Largo', v: '304 mm'}, {t: 'Garantía', v: '24 meses'}]},
          {id: 'rog-astral-5080', nombre: 'ROG Astral GeForce RTX 5080', marca: 'ASUS', desc: 'Tres ventiladores, disipador enorme y acabado de colección.', precio: 14990, foto: 'u:1762838362452-fea83ce9c34c', etiqueta: 'Edición especial', destacado: true, quedan: 2, fotos: ['u:1762838362179-1718fce76d22'],
            ficha: [{t: 'Memoria de video', v: '16 GB GDDR7'}, {t: 'Consumo', v: '360 W'}, {t: 'Salidas', v: 'Dos HDMI y tres DisplayPort'}, {t: 'Largo', v: '357 mm'}, {t: 'Garantía', v: '36 meses'}]},
          {id: 'tuf-rx-6800', nombre: 'TUF Gaming de 16 GB', marca: 'ASUS', desc: 'Rinde muy bien en 1440p y se mantiene fresca.', precio: 5490, antes: 6290, foto: 'u:1624701928517-44c8ac49d93c', quedan: 6,
            ficha: [{t: 'Memoria de video', v: '16 GB GDDR6'}, {t: 'Consumo', v: '250 W'}, {t: 'Salidas', v: 'HDMI y tres DisplayPort'}, {t: 'Largo', v: '320 mm'}, {t: 'Garantía', v: '24 meses'}]}
        ]},
        {id: 'procesadores', nombre: 'Procesadores', nota: 'El cerebro de tu PC.', foto: 'u:1591799264318-7e6ef8ddb7ea', items: [
          {id: 'ryzen-7-9800x3d', nombre: 'Ryzen 7 9800X3D', marca: 'AMD', desc: '8 núcleos con memoria apilada. El favorito para jugar.', precio: 4690, foto: 'u:1591799264318-7e6ef8ddb7ea', destacado: true, quedan: 7,
            ficha: [{t: 'Socket', v: 'AM5'}, {t: 'Núcleos', v: '8'}, {t: 'Memoria', v: 'DDR5'}, {t: 'Consumo', v: '120 W'}, {t: 'Garantía', v: '36 meses'}]},
          {id: 'core-ultra-7-265k', nombre: 'Core Ultra 7 265K', marca: 'Intel', desc: '20 núcleos para jugar, transmitir y editar a la vez.', precio: 3290, antes: 3690, foto: 'u:1555617981-dac3880eac6e', quedan: 9,
            ficha: [{t: 'Socket', v: 'LGA1851'}, {t: 'Núcleos', v: '20'}, {t: 'Memoria', v: 'DDR5'}, {t: 'Consumo', v: '125 W'}, {t: 'Garantía', v: '36 meses'}]}
        ]},
        {id: 'placas', nombre: 'Placas madre', nota: 'La base donde todo se conecta.', foto: 'u:1782330389949-9ad00cf1b6f1', items: [
          {id: 'placa-x870', nombre: 'Placa X870 para Ryzen', marca: 'ASUS', desc: 'Wi-Fi 7, USB4 y espacio para tres SSD.', precio: 2690, foto: 'u:1782330389949-9ad00cf1b6f1', quedan: 5,
            ficha: [{t: 'Socket', v: 'AM5'}, {t: 'Memoria', v: 'DDR5'}, {t: 'Formato', v: 'ATX'}, {t: 'Consumo', v: '50 W'}, {t: 'Garantía', v: '36 meses'}]},
          {id: 'placa-z890', nombre: 'Placa Z890 para Intel', marca: 'MSI', desc: 'Lista para overclock, con Wi-Fi 7 y cuatro ranuras M.2.', precio: 2890, foto: 'u:1782330136476-1e0bd3c91399', quedan: 4,
            ficha: [{t: 'Socket', v: 'LGA1851'}, {t: 'Memoria', v: 'DDR5'}, {t: 'Formato', v: 'ATX'}, {t: 'Consumo', v: '50 W'}, {t: 'Garantía', v: '36 meses'}]}
        ]},
        {id: 'memoria', nombre: 'Memoria RAM', nota: 'Más pestañas, más fluidez.', foto: 'u:1592664474505-51c549ad15c5', items: [
          {id: 'trident-32', nombre: 'Trident Z de 32 GB', marca: 'G.Skill', desc: 'Dos módulos de 16 GB a 6000 MT/s.', precio: 1450, foto: 'u:1592664474505-51c549ad15c5', destacado: true, quedan: 15,
            ficha: [{t: 'Memoria', v: 'DDR5'}, {t: 'Capacidad', v: '32 GB'}, {t: 'Velocidad', v: '6000 MT/s'}, {t: 'Consumo', v: '10 W'}, {t: 'Garantía', v: 'De por vida'}]},
          {id: 'value-16', nombre: 'Módulo básico de 16 GB', marca: 'Kingston', desc: 'Para ampliar una PC de oficina sin gastar de más.', precio: 620, foto: 'u:1562976540-1502c2145186', quedan: 30,
            ficha: [{t: 'Memoria', v: 'DDR4'}, {t: 'Capacidad', v: '16 GB'}, {t: 'Velocidad', v: '3200 MT/s'}, {t: 'Consumo', v: '5 W'}, {t: 'Garantía', v: 'De por vida'}]}
        ]},
        {id: 'almacenamiento', nombre: 'Almacenamiento', nota: 'Que nada tarde en abrir.', foto: 'u:1628557118391-56cd62c9f2cb', items: [
          {id: 'ssd-980-pro', nombre: 'SSD 980 PRO NVMe', marca: 'Samsung', desc: 'Hasta 7,000 MB/s de lectura.', precio: 890, antes: 1090, foto: 'u:1669480380758-4b163a33f6f9', destacado: true, quedan: 22, fotos: ['u:1661347560497-b8825f2ffb9c'],
            grupos: [{nombre: 'Capacidad', opciones: [{nombre: '1 TB'}, {nombre: '2 TB', mas: 700}]}],
            ficha: [{t: 'Tipo', v: 'NVMe M.2'}, {t: 'Lectura', v: '7,000 MB/s'}, {t: 'Consumo', v: '7 W'}, {t: 'Garantía', v: '60 meses'}]},
          {id: 'ssd-gen4', nombre: 'SSD NVMe Gen4 con disipador', marca: 'WD', desc: 'Buen precio por terabyte y muy estable.', precio: 760, foto: 'u:1720048169387-84bbb8fd8ec9', quedan: 18, fotos: ['u:1720048170996-40507a45c720', 'u:1721332149267-ef9b10eaacd9'],
            grupos: [{nombre: 'Capacidad', opciones: [{nombre: '1 TB'}, {nombre: '2 TB', mas: 620}, {nombre: '4 TB', mas: 1900}]}],
            ficha: [{t: 'Tipo', v: 'NVMe M.2'}, {t: 'Lectura', v: '5,000 MB/s'}, {t: 'Consumo', v: '6 W'}, {t: 'Garantía', v: '60 meses'}]},
          {id: 'ssd-portatil', nombre: 'SSD portátil T5', marca: 'Samsung', desc: 'Cabe en la bolsa y aguanta golpes.', precio: 790, foto: 'u:1628557118391-56cd62c9f2cb', quedan: 12,
            ficha: [{t: 'Tipo', v: 'Portátil USB-C'}, {t: 'Capacidad', v: '1 TB'}, {t: 'Lectura', v: '540 MB/s'}, {t: 'Garantía', v: '36 meses'}]},
          {id: 'disco-4tb', nombre: 'Disco duro de 4 TB', marca: 'Seagate', desc: 'Para respaldos, cámaras y archivos grandes.', precio: 890, foto: 'u:1531492746076-161ca9bcad58', quedan: 8,
            ficha: [{t: 'Tipo', v: 'SATA de 3.5 pulgadas'}, {t: 'Capacidad', v: '4 TB'}, {t: 'Consumo', v: '10 W'}, {t: 'Garantía', v: '24 meses'}]}
        ]},
        {id: 'gabinetes', nombre: 'Gabinetes', nota: 'Que también se vea bien.', foto: 'u:1587202372583-49330a15584d', items: [
          {id: 'torre-cristal', nombre: 'Torre de cristal templado', marca: 'Lian Li', desc: 'Siete ventiladores con luz y espacio para tarjetas largas.', precio: 1390, foto: 'u:1587202372775-e229f172b9d7', destacado: true, quedan: 6,
            colores: [{nombre: 'Luz azul', hex: '#2f7bff', fotos: ['u:1587202372775-e229f172b9d7']}, {nombre: 'Luz roja', hex: '#e5302a', fotos: ['u:1587202372583-49330a15584d']}],
            ficha: [{t: 'Formato', v: 'ATX'}, {t: 'Tarjeta de video', v: 'Hasta 420 mm'}, {t: 'Ventiladores', v: '7 incluidos'}, {t: 'Consumo', v: '20 W'}]},
          {id: 'torre-media', nombre: 'Torre media silenciosa', marca: 'Corsair', desc: 'Panel lateral de vidrio y filtros fáciles de limpiar.', precio: 790, foto: 'u:1751374156944-aa91dee48408', quedan: 10, fotos: ['u:1762508346277-7938c42e2eef'],
            ficha: [{t: 'Formato', v: 'ATX'}, {t: 'Tarjeta de video', v: 'Hasta 360 mm'}, {t: 'Ventiladores', v: '3 incluidos'}, {t: 'Consumo', v: '10 W'}]}
        ]},
        {id: 'fuentes', nombre: 'Fuentes de poder', nota: 'Energía estable para todo.', foto: 'u:1716062890647-60feae0609d0', items: [
          {id: 'fuente-1000', nombre: 'Fuente de 1000 W Platinum', marca: 'MSI', desc: 'Modular y ATX 3.1, lista para tarjetas grandes.', precio: 1890, foto: 'u:1716062890647-60feae0609d0', quedan: 7, fotos: ['u:1723310437406-6232e12416db', 'u:1716506361698-f6eda7eb80c9'],
            ficha: [{t: 'Potencia', v: '1000 W'}, {t: 'Certificación', v: '80 PLUS Platinum'}, {t: 'Cables', v: 'Modular'}, {t: 'Garantía', v: '120 meses'}]},
          {id: 'fuente-650', nombre: 'Fuente de 650 W Gold', marca: 'NZXT', desc: 'Suficiente para una PC de gama media.', precio: 790, antes: 890, foto: 'u:1754928864335-608149b7f6a9', quedan: 13,
            ficha: [{t: 'Potencia', v: '650 W'}, {t: 'Certificación', v: '80 PLUS Gold'}, {t: 'Cables', v: 'Semimodular'}, {t: 'Garantía', v: '60 meses'}]}
        ]},
        {id: 'enfriamiento', nombre: 'Enfriamiento', nota: 'Rendimiento sin ruido.', foto: 'u:1587202372634-32705e3bf49c', items: [
          {id: 'liquido-360', nombre: 'Enfriamiento líquido de 360 mm', marca: 'Thermaltake', desc: 'Pantalla en la bomba y tres ventiladores con luz.', precio: 1290, foto: 'u:1587202372634-32705e3bf49c', quedan: 5, fotos: ['u:1587202372616-b43abea06c2a'],
            ficha: [{t: 'Compatible con', v: 'AM5 y LGA1851'}, {t: 'Radiador', v: '360 mm'}, {t: 'Consumo', v: '15 W'}, {t: 'Garantía', v: '36 meses'}]}
        ]},
        {id: 'monitores', nombre: 'Monitores', nota: 'Donde todo cobra vida.', foto: 'u:1626218174358-7769486c4b79', items: [
          {id: 'monitor-27', nombre: 'Monitor de 27 pulgadas, 165 Hz', marca: 'LG', desc: 'Colores vivos y movimiento fluido en 1440p.', precio: 2490, antes: 2890, foto: 'u:1551645120-d70bfe84c826', quedan: 8,
            ficha: [{t: 'Resolución', v: '2560 x 1440'}, {t: 'Frecuencia', v: '165 Hz'}, {t: 'Panel', v: 'IPS'}, {t: 'Garantía', v: '24 meses'}]},
          {id: 'monitor-34', nombre: 'Monitor curvo de 34 pulgadas', marca: 'Samsung', desc: 'Ultra ancho: tu juego, tu chat y tu música sin cambiar de ventana.', precio: 3990, foto: 'u:1593640495253-23196b27a87f', destacado: true, quedan: 4,
            ficha: [{t: 'Resolución', v: '3440 x 1440'}, {t: 'Frecuencia', v: '144 Hz'}, {t: 'Panel', v: 'VA curvo'}, {t: 'Garantía', v: '24 meses'}]}
        ]},
        {id: 'perifericos', nombre: 'Periféricos', nota: 'Lo que tocas todos los días.', extras: true, foto: 'u:1615663245857-ac93bb7c39e7', items: [
          {id: 'mouse-ligero', nombre: 'Mouse inalámbrico ligero', marca: 'Logitech', desc: '63 gramos y sensor de competencia.', precio: 990, foto: 'u:1615663245857-ac93bb7c39e7', destacado: true, quedan: 16,
            ficha: [{t: 'Peso', v: '63 g'}, {t: 'Conexión', v: 'Inalámbrica'}, {t: 'Batería', v: 'Hasta 70 horas'}, {t: 'Garantía', v: '24 meses'}]},
          {id: 'audifonos', nombre: 'Audífonos inalámbricos', marca: 'HyperX', desc: 'Almohadillas suaves para partidas largas.', precio: 690, antes: 850, foto: 'u:1599669454699-248893623440', quedan: 14,
            ficha: [{t: 'Conexión', v: 'Bluetooth y 2.4 GHz'}, {t: 'Batería', v: 'Hasta 30 horas'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'teclado-75', nombre: 'Teclado mecánico compacto', marca: 'Keychron', desc: 'Inalámbrico, con teclas para Mac y Windows.', precio: 890, foto: 'u:1618384887929-16ec33fab9ef', quedan: 11,
            grupos: [{nombre: 'Interruptores', opciones: [{nombre: 'Rojos, suaves'}, {nombre: 'Cafés, táctiles'}, {nombre: 'Azules, con clic'}]}],
            ficha: [{t: 'Conexión', v: 'Bluetooth y USB-C'}, {t: 'Teclas', v: '84'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'teclado-rgb', nombre: 'Teclado mecánico con luz', marca: 'Redragon', desc: 'Resistente a derrames y con luz por tecla.', precio: 390, foto: 'u:1612198188060-c7c2a3b66eae', quedan: 0,
            ficha: [{t: 'Conexión', v: 'USB'}, {t: 'Teclas', v: '104'}, {t: 'Garantía', v: '12 meses'}]}
        ]},
        {id: 'laptops', nombre: 'Laptops', nota: 'Para la universidad, el trabajo y el juego.', foto: 'u:1593642632823-8f785ba67e45', items: [
          {id: 'laptop-gamer', nombre: 'Laptop para juegos de 15 pulgadas', marca: 'Lenovo', desc: 'RTX dedicada y pantalla de 165 Hz.', precio: 11990, antes: 12990, foto: 'u:1603302576837-37561b2e2302', destacado: true, quedan: 3,
            grupos: [{nombre: 'Memoria', opciones: [{nombre: '16 GB'}, {nombre: '32 GB', mas: 900}]}],
            ficha: [{t: 'Pantalla', v: '15.6 pulgadas, 165 Hz'}, {t: 'Tarjeta de video', v: 'RTX 5060'}, {t: 'Almacenamiento', v: '1 TB NVMe'}, {t: 'Garantía', v: '12 meses'}]},
          {id: 'laptop-ligera', nombre: 'Laptop ligera de 14 pulgadas', marca: 'Dell', desc: 'Pantalla casi sin bordes y 1.3 kg.', precio: 8990, foto: 'u:1593642632823-8f785ba67e45', quedan: 6, fotos: ['u:1593642702821-c8da6771f0c6'],
            grupos: [{nombre: 'Memoria', opciones: [{nombre: '16 GB'}, {nombre: '32 GB', mas: 900}]}],
            ficha: [{t: 'Pantalla', v: '14 pulgadas'}, {t: 'Almacenamiento', v: '512 GB NVMe'}, {t: 'Peso', v: '1.3 kg'}, {t: 'Garantía', v: '12 meses'}]}
        ]}
      ]
    }
  };
})();
