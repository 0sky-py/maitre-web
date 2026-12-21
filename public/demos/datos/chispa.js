// Plantilla Chispa: colores y datos de ejemplo. "opciones" nombra el grupo de opciones
// (término, extras, sabores...) que se muestra al tocar el producto; están en chispa.html.
(window.MaitrePlantillas = window.MaitrePlantillas || {}).chispa = {
  id: 'chispa',
  paletas: [
    {id: 'clasico', nombre: 'Kétchup y mostaza', muestra: ['#F4B400', '#D7261E', '#2B1406'],
      vars: {'--mustard': '#F4B400', '--ketchup': '#D7261E', '--ink': '#2B1406', '--paper': '#FFFBF0', '--line': '#EAD9B5', '--mute': '#6B5236', '--soft': '#F6DFA8', '--sel': '#FFF4D6'}},
    {id: 'lima', nombre: 'Lima y naranja', muestra: ['#A8D84E', '#B93B0E', '#1F2A10'],
      vars: {'--mustard': '#A8D84E', '--ketchup': '#B93B0E', '--ink': '#1F2A10', '--paper': '#FAFDF2', '--line': '#DDE8C6', '--mute': '#55603F', '--soft': '#E3F1C8', '--sel': '#F1F9E3'}},
    {id: 'mar', nombre: 'Azul y amarillo', muestra: ['#FFC93C', '#1E4FC2', '#0F1B3D'],
      vars: {'--mustard': '#FFC93C', '--ketchup': '#1E4FC2', '--ink': '#0F1B3D', '--paper': '#F7F9FF', '--line': '#D8DEEE', '--mute': '#4A5675', '--soft': '#FFE9A8', '--sel': '#FFF6D9'}}
  ],
  sitio: {
    v: 1, plantilla: 'chispa', paleta: 'clasico',
    nombre: 'Chispa',
    eslogan: 'Hamburguesas a la plancha, papas recién cortadas.',
    logo: '', portada: '',
    whatsapp: '',
    direccion: 'Zona 4, Ciudad de Guatemala',
    referencia: 'Dirección de ejemplo para este demo.',
    mapa: '', instagram: '', facebook: '',
    domicilio: true, envio: 15,
    horario: [{a: '11:00', z: '22:00'}, {a: '11:00', z: '22:00'}, {a: '11:00', z: '22:00'}, {a: '11:00', z: '22:00'}, {a: '11:00', z: '23:00'}, {a: '11:00', z: '23:00'}, {a: '12:00', z: '21:00'}],
    // Solo en el demo: el combo agrega tres productos de una vez. En una página armada,
    // el bloque grande muestra el primer producto marcado como destacado.
    promo: {titulo: 'Combo doble', texto: 'Doble queso, papas fritas y gaseosa. Agrégalo con un toque.', precio: 92, agrega: ['doble', 'papas', 'gaseosa'], foto: 'p:16148038'},
    menu: [
      {id: 'hamburguesas', nombre: 'Hamburguesas', items: [
        {id: 'clasica', opciones: 'res', nombre: 'Clásica', desc: 'Carne de 1/4 lb, queso cheddar, lechuga, tomate y salsa de la casa', precio: 45, foto: 'u:1586190848861-99aa4a171e90'},
        {id: 'doble', opciones: 'res', nombre: 'Doble queso', desc: 'Dos carnes, doble cheddar, pepinillos y cebolla', precio: 62, foto: 'u:1667329829058-ac191ba4a905', etiqueta: 'La más pedida', destacado: true},
        {id: 'picante', opciones: 'res', nombre: 'Chispa picante', desc: 'Jalapeños, queso pepper jack y mayonesa de chipotle', precio: 55, foto: 'u:1625683257212-116d74981941', etiqueta: 'Picante', picante: true},
        {id: 'bbq', opciones: 'res', nombre: 'BBQ con tocino', desc: 'Tocino crujiente, aros de cebolla y salsa barbacoa ahumada', precio: 65, foto: 'u:1630278156268-12d56c2e135f'},
        {id: 'hongos', opciones: 'res', nombre: 'Hongos y suizo', desc: 'Champiñones salteados, queso suizo y mayonesa de ajo', precio: 60, foto: 'u:1595531172949-30922c28a240', etiqueta: 'Nueva'},
        {id: 'pollo', opciones: 'burger', nombre: 'Pollo crujiente', desc: 'Pechuga empanizada, repollo y aderezo ranch', precio: 50, foto: 'u:1777634659945-fae3d53ea1dd'},
        {id: 'veggie', opciones: 'burger', nombre: 'Vegetariana', desc: 'Torta de frijol negro y quinoa, aguacate y pico de gallo', precio: 48, foto: 'u:1788601405384-c749fb2147f9', etiqueta: 'Sin carne'}]},
      {id: 'combos', nombre: 'Combos', items: [
        {id: 'comboc', opciones: 'combo', nombre: 'Combo clásico', desc: 'Clásica, papas fritas y gaseosa', precio: 68, foto: 'u:1767065703793-7012f5fced19'},
        {id: 'combof', opciones: 'combo', nombre: 'Combo familiar', desc: 'Cuatro clásicas, dos papas grandes y cuatro gaseosas', precio: 229, foto: 'u:1644447381290-85358ae625cb', etiqueta: 'Para 4'}]},
      {id: 'picar', nombre: 'Para picar', items: [
        {id: 'alitas', opciones: 'alitas', nombre: 'Alitas, 8 piezas', desc: 'BBQ, búfalo o mango habanero, con aderezo ranch', precio: 58, foto: 'p:29908653'},
        {id: 'tiras', opciones: 'tiras', nombre: 'Tiras de pollo, 5 piezas', desc: 'Empanizadas, con salsa de miel y mostaza', precio: 48, foto: 'u:1768204039907-77a974159ef0'}]},
      {id: 'acompanantes', nombre: 'Acompañantes', items: [
        {id: 'papas', opciones: 'papas', nombre: 'Papas fritas', desc: 'Cortadas en casa, con sal de mar', precio: 18, foto: 'u:1630384060421-cb20d0e0649d'},
        {id: 'gajos', opciones: 'papas', nombre: 'Papas en gajos', desc: 'Con paprika y aderezo de ajo', precio: 24, foto: 'u:1623238913973-21e45cced554'},
        {id: 'aros', nombre: 'Aros de cebolla', desc: 'Con salsa barbacoa', precio: 22, foto: 'u:1639024471283-03518883512d'}]},
      {id: 'postres', nombre: 'Postres', items: [
        {id: 'brownie', nombre: 'Brownie con helado', desc: 'Brownie tibio con helado de vainilla', precio: 28, foto: 'u:1654796605330-8a1248a2cb07'},
        {id: 'sundae', nombre: 'Sundae de chocolate', desc: 'Helado de vainilla, salsa de chocolate y galleta', precio: 22, foto: 'u:1594488506255-a8bbfdeedbaf'}]},
      {id: 'bebidas', nombre: 'Bebidas', items: [
        {id: 'gaseosa', opciones: 'gaseosa', nombre: 'Gaseosa', desc: 'Lata de 355 ml', precio: 12, foto: 'u:1558122104-355edad709f6'},
        {id: 'limonada', opciones: 'limonada', nombre: 'Limonada', desc: 'Natural o con fresa', precio: 15, foto: 'u:1523677011781-c91d1bbe2f9e'},
        {id: 'malteada', opciones: 'malteada', nombre: 'Malteada', desc: 'Vainilla, chocolate o fresa, con crema batida', precio: 25, foto: 'u:1775708838877-a3b8d7383c31'}]}
    ]
  }
};
