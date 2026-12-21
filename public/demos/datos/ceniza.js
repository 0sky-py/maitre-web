// Plantilla Ceniza: colores y datos de ejemplo. El demo se ve con estos datos
// y el armador de páginas los usa como punto de partida.
(window.MaitrePlantillas = window.MaitrePlantillas || {}).ceniza = {
  id: 'ceniza',
  paletas: [
    {id: 'brasa', nombre: 'Brasa', muestra: ['#33312F', '#C24A33', '#ECE5DA'],
      vars: {'--ash': '#33312F', '--ash2': '#3E3B38', '--bone': '#ECE5DA', '--smoke': '#B9B0A4', '--ember': '#C24A33', '--line': '#57524C', '--hi': '#F1D9C2', '--deep': '#1E1C1B'}},
    {id: 'vino', nombre: 'Vino', muestra: ['#2E2427', '#A33247', '#EFE5E1'],
      vars: {'--ash': '#2E2427', '--ash2': '#3A2E32', '--bone': '#EFE5E1', '--smoke': '#BCAAA8', '--ember': '#A33247', '--line': '#55464B', '--hi': '#F2D3D2', '--deep': '#1E1719'}},
    {id: 'monte', nombre: 'Monte', muestra: ['#27302B', '#A65F2C', '#E8E6DC'],
      vars: {'--ash': '#27302B', '--ash2': '#313B35', '--bone': '#E8E6DC', '--smoke': '#AFB4A9', '--ember': '#A65F2C', '--line': '#46524A', '--hi': '#EBDCC0', '--deep': '#18201B'}}
  ],
  sitio: {
    v: 1, plantilla: 'ceniza', paleta: 'brasa',
    nombre: 'Ceniza',
    eslogan: 'Asador a la leña en zona 10. Cortes madurados y vinos de Argentina, Chile y España.',
    logo: '', portada: '',
    galeria: [
      {foto: 'p:36683008', texto: 'Cada corte llega a la mesa en tabla de madera, listo para compartir.', alt: 'Corte recién salido de la parrilla, servido en tabla de madera'},
      {foto: 'u:1625300105749-77d295c0f278', alt: 'Fuego de leña de encino en la parrilla'},
      {foto: 'u:1765021097487-6da56c1ce412', alt: 'Salón con luz cálida y mesas de madera'},
      {foto: 'u:1553361371-9b22f78e8b1d', alt: 'Copa de vino tinto servida en la mesa'},
      {foto: 'u:1644704265419-96ddaf628e71', alt: 'Corte con vegetales y una copa de vino'}
    ],
    whatsapp: '',
    direccion: 'Zona 10, Ciudad de Guatemala',
    referencia: 'Parqueo con valet. Dirección de ejemplo para este demo.',
    mapa: '', instagram: '', facebook: '',
    // Lunes a domingo. c: cerrado; a y z: abre y cierra.
    horario: [{c: true}, {a: '13:00', z: '22:30'}, {a: '13:00', z: '22:30'}, {a: '13:00', z: '22:30'}, {a: '13:00', z: '23:30'}, {a: '13:00', z: '23:30'}, {a: '12:00', z: '17:00'}],
    menu: [
      {id: 'empezar', nombre: 'Para empezar', items: [
        {id: 'chorizo', nombre: 'Chorizo artesanal', desc: 'Hecho en casa, con chimichurri', precio: 75, foto: 'u:1750461325721-4dea035dc0e1', destacado: true},
        {id: 'provoleta', nombre: 'Provoleta', desc: 'Queso provolone a la parrilla con orégano', precio: 85},
        {id: 'empanadas', nombre: 'Empanadas de res, 2', desc: 'Carne cortada a cuchillo, en horno de leña', precio: 70},
        {id: 'mollejas', nombre: 'Mollejas a la parrilla', desc: 'Con limón y sal de grano', precio: 110},
        {id: 'tuetano', nombre: 'Tuétano asado', desc: 'Con pan tostado y sal de mar', precio: 95},
        {id: 'guacamol', nombre: 'Guacamol de la casa', desc: 'Con tortillas tostadas', precio: 55}]},
      {id: 'cortes', nombre: 'Cortes', items: [
        {id: 'ribeye', nombre: 'Rib eye, 16 oz', desc: 'Madurado 28 días, a la leña de encino', precio: 385, foto: 'u:1546964124-0cce460f38ef', destacado: true},
        {id: 'picana', nombre: 'Picaña, 12 oz', desc: 'Con su capa de grasa, sal de grano', precio: 265, foto: 'u:1625937329935-287441889bce', destacado: true},
        {id: 'filete', nombre: 'Filete, 10 oz', desc: 'El corte más suave, término sugerido medio', precio: 320},
        {id: 'newyork', nombre: 'New York, 14 oz', desc: 'Firme, con borde de grasa crujiente', precio: 335},
        {id: 'entrana', nombre: 'Entraña, 12 oz', desc: 'Jugosa y con mucho sabor', precio: 245},
        {id: 'churrasco', nombre: 'Churrasco, 12 oz', desc: 'Con chirmol y frijoles volteados', precio: 195},
        {id: 'tomahawk', nombre: 'Tomahawk, 32 oz', desc: 'Para compartir entre dos', precio: 690}]},
      {id: 'parrilla', nombre: 'De la parrilla', items: [
        {id: 'pollo', nombre: 'Medio pollo a la leña', desc: 'Marinado en achiote y naranja agria', precio: 145},
        {id: 'costillas', nombre: 'Costillas de cerdo', desc: 'Glaseadas con la salsa de la casa', precio: 185},
        {id: 'salmon', nombre: 'Salmón a la parrilla', desc: 'Con mantequilla de hierbas y limón', precio: 210},
        {id: 'portobello', nombre: 'Portobello a la parrilla', desc: 'Relleno de queso y chimichurri, sin carne', precio: 115}]},
      {id: 'guarniciones', nombre: 'Guarniciones', items: [
        {id: 'rescoldo', nombre: 'Papa al rescoldo', desc: 'Cocida entre las brasas, con mantequilla', precio: 35},
        {id: 'elote', nombre: 'Elote asado', desc: 'Con mantequilla de chile guaque', precio: 35},
        {id: 'papas', nombre: 'Papas fritas de la casa', desc: 'Con sal de romero', precio: 35},
        {id: 'pure', nombre: 'Puré de papa con trufa', desc: 'Con aceite de trufa negra', precio: 45},
        {id: 'vegetales', nombre: 'Vegetales a la leña', desc: 'Zucchini, cebolla y chile pimiento', precio: 40},
        {id: 'ensalada', nombre: 'Ensalada verde', desc: 'Lechugas, pepino y vinagreta de limón', precio: 40}]},
      {id: 'postres', nombre: 'Postres', items: [
        {id: 'volcan', nombre: 'Volcán de chocolate', desc: 'Con helado de vainilla', precio: 55, foto: 'u:1762631934868-745b3258d7f9', destacado: true},
        {id: 'flan', nombre: 'Flan de la casa', desc: 'Con dulce de leche', precio: 45},
        {id: 'panqueques', nombre: 'Panqueques con dulce de leche', desc: 'Flambeados en la mesa', precio: 50},
        {id: 'helado', nombre: 'Helado artesanal', desc: 'Dos bolas: vainilla, chocolate o maracuyá', precio: 35}]},
      {id: 'bebidas', nombre: 'Bebidas', items: [
        {id: 'limonada', nombre: 'Limonada con hierbabuena', desc: 'Natural, recién hecha', precio: 25},
        {id: 'jamaica', nombre: 'Rosa de Jamaica', desc: 'Natural, poco dulce', precio: 22},
        {id: 'agua', nombre: 'Agua mineral', desc: 'Con o sin gas', precio: 18},
        {id: 'cerveza', nombre: 'Cerveza artesanal', desc: 'Pregunte por la de temporada', precio: 45}]},
      {id: 'cocteles', nombre: 'Cócteles', items: [
        {id: 'oldfashioned', nombre: 'Old fashioned de la casa', desc: 'Ron añejo guatemalteco, amargo y naranja', precio: 75},
        {id: 'negroni', nombre: 'Negroni', desc: 'Gin, vermut rojo y Campari', precio: 70},
        {id: 'mojito', nombre: 'Mojito', desc: 'Ron blanco, hierbabuena y limón', precio: 60}]},
      {id: 'vinos', nombre: 'Vinos', prefijo: 'Botella ', items: [
        {id: 'malbec', nombre: 'Malbec, Mendoza', desc: 'Copa Q65', precio: 340},
        {id: 'cabernet', nombre: 'Cabernet Sauvignon, Valle Central', desc: 'Copa Q60', precio: 310},
        {id: 'carmenere', nombre: 'Carménère, Colchagua', desc: 'Copa Q60', precio: 320},
        {id: 'pinot', nombre: 'Pinot Noir, Casablanca', desc: 'Solo botella', precio: 395},
        {id: 'tempranillo', nombre: 'Tempranillo, Rioja', desc: 'Solo botella', precio: 420},
        {id: 'sauvignon', nombre: 'Sauvignon Blanc, Casablanca', desc: 'Copa Q55', precio: 290},
        {id: 'rosado', nombre: 'Rosado, Navarra', desc: 'Copa Q55', precio: 280},
        {id: 'espumante', nombre: 'Espumante brut, Mendoza', desc: 'Solo botella', precio: 360}]}
    ]
  }
};
