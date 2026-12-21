// Plantilla Bruma: colores y datos de ejemplo (con la carta también en inglés).
(window.MaitrePlantillas = window.MaitrePlantillas || {}).bruma = {
  id: 'bruma',
  paletas: [
    {id: 'niebla', nombre: 'Niebla', muestra: ['#4A2C1D', '#2F6FA8', '#EAF1F6'],
      vars: {'--coffee': '#4A2C1D', '--ink': '#2E1C13', '--mute': '#6E5B50', '--sky': '#2F6FA8', '--mist': '#EAF1F6', '--line': '#E7DED7'}},
    {id: 'terracota', nombre: 'Terracota', muestra: ['#6E2F1C', '#A84B26', '#F8EEE7'],
      vars: {'--coffee': '#6E2F1C', '--ink': '#3A1A10', '--mute': '#76584B', '--sky': '#A84B26', '--mist': '#F8EEE7', '--line': '#EBDDD3'}},
    {id: 'salvia', nombre: 'Salvia', muestra: ['#2B4537', '#3F6E50', '#EDF3EE'],
      vars: {'--coffee': '#2B4537', '--ink': '#1E2E25', '--mute': '#5B6A61', '--sky': '#3F6E50', '--mist': '#EDF3EE', '--line': '#DFE6E0'}}
  ],
  sitio: {
    v: 1, plantilla: 'bruma', paleta: 'niebla', ingles: true,
    nombre: 'Bruma',
    eslogan: 'Café de altura y pan de la casa',
    eslogan_en: 'Highland coffee and house-baked bread',
    logo: '', portada: '',
    whatsapp: '',
    direccion: 'Zona 14, Ciudad de Guatemala',
    referencia: 'Dirección de ejemplo para este demo.',
    mapa: '', instagram: '', facebook: '',
    horario: [{a: '07:00', z: '19:00'}, {a: '07:00', z: '19:00'}, {a: '07:00', z: '19:00'}, {a: '07:00', z: '19:00'}, {a: '07:00', z: '19:00'}, {a: '07:00', z: '19:00'}, {a: '07:00', z: '19:00'}],
    menu: [
      {id: 'cafe', nombre: 'Café', en: 'Coffee', items: [
        {id: 'espresso', nombre: 'Espresso', en: 'Espresso', desc: 'Doble carga, grano de Huehuetenango', desc_en: 'Double shot, Huehuetenango beans', precio: 16, foto: 'u:1579992357154-faf4bde95b3d'},
        {id: 'americano', nombre: 'Americano', en: 'Americano', desc: 'Espresso con agua caliente', desc_en: 'Espresso with hot water', precio: 18, foto: 'u:1514432324607-a09d9b4aefdd'},
        {id: 'cortado', nombre: 'Cortado', en: 'Cortado', desc: 'Espresso con un poco de leche texturizada', desc_en: 'Espresso cut with a little steamed milk', precio: 20, foto: 'u:1485808191679-5f86510681a2'},
        {id: 'capuchino', nombre: 'Capuchino', en: 'Cappuccino', desc: 'Leche texturizada y espuma', desc_en: 'Steamed milk and foam', precio: 24, foto: 'u:1534778101976-62847782c213'},
        {id: 'latte', nombre: 'Latte', en: 'Latte', desc: 'Con vainilla o caramelo por Q4 más', desc_en: 'Add vanilla or caramel for Q4', precio: 26, foto: 'u:1512568400610-62da28bc8a13'},
        {id: 'mocha', nombre: 'Mocha', en: 'Mocha', desc: 'Espresso, chocolate guatemalteco y leche', desc_en: 'Espresso, Guatemalan chocolate and milk', precio: 28, foto: 'u:1542990253-0d0f5be5f0ed'},
        {id: 'v60', nombre: 'Café filtrado V60', en: 'V60 pour over', desc: 'Pregunta por el grano de la semana', desc_en: 'Ask for this week’s beans', precio: 30, foto: 'u:1759259639356-7c6e74eed1ec'}]},
      {id: 'frias', nombre: 'Bebidas frías', en: 'Cold drinks', items: [
        {id: 'coldbrew', nombre: 'Cold brew', en: 'Cold brew', desc: 'Reposado 18 horas', desc_en: 'Steeped for 18 hours', precio: 28, foto: 'u:1759259639356-6eee63241869'},
        {id: 'lattefrio', nombre: 'Latte frío', en: 'Iced latte', desc: 'Espresso, leche fría y hielo', desc_en: 'Espresso, cold milk and ice', precio: 28, foto: 'u:1461023058943-07fcbe16d735'},
        {id: 'frappe', nombre: 'Frappé de café', en: 'Coffee frappé', desc: 'Con crema batida', desc_en: 'With whipped cream', precio: 32, foto: 'u:1553787499-6f9133860278'},
        {id: 'limonada', nombre: 'Limonada con hierbabuena', en: 'Mint limeade', desc: 'Limón recién exprimido', desc_en: 'Freshly squeezed lime', precio: 20, foto: 'u:1507281549113-040fcfef650e'},
        {id: 'licuado', nombre: 'Licuado de fresa o banano', en: 'Strawberry or banana smoothie', desc: 'Con leche o bebida de avena', desc_en: 'With milk or oat milk', precio: 22, foto: 'u:1575159249868-df58bf5e09ec'}]},
      {id: 'chocolate', nombre: 'Chocolate y té', en: 'Chocolate and tea', items: [
        {id: 'chocolate-caliente', nombre: 'Chocolate caliente', en: 'Hot chocolate', desc: 'Chocolate guatemalteco batido con leche', desc_en: 'Guatemalan chocolate whisked with milk', precio: 22, foto: 'u:1762411245614-e0f145ba7183'},
        {id: 'chai', nombre: 'Chai latte', en: 'Chai latte', desc: 'Té negro con especias y leche', desc_en: 'Spiced black tea with milk', precio: 26, foto: 'u:1608651057580-4a50b2fc2281'},
        {id: 'te', nombre: 'Té de la casa', en: 'House tea', desc: 'Manzanilla, menta o té verde', desc_en: 'Chamomile, mint or green tea', precio: 15}]},
      {id: 'pan', nombre: 'Panadería', en: 'Bakery', items: [
        {id: 'banano', nombre: 'Pan de banano', en: 'Banana bread', desc: 'Sale del horno a las 8:00 y a las 15:00', desc_en: 'Out of the oven at 8:00 and 15:00', precio: 18, foto: 'p:33739660', destacado: true},
        {id: 'croissant', nombre: 'Croissant de mantequilla', en: 'Butter croissant', desc: 'Horneado cada mañana', desc_en: 'Baked every morning', precio: 20, foto: 'u:1555507036-ab1f4038808a'},
        {id: 'rol', nombre: 'Rol de canela', en: 'Cinnamon roll', desc: 'Con glaseado de queso crema', desc_en: 'With cream cheese glaze', precio: 22, foto: 'u:1783058890700-4aee307c36a9'},
        {id: 'champurradas', nombre: 'Champurradas', en: 'Champurradas', desc: 'Dos galletas tradicionales', desc_en: 'Two traditional cookies', precio: 8}]},
      {id: 'desayunos', nombre: 'Desayunos', en: 'Breakfast', nota: 'Hasta las 12:00', nota_en: 'Until 12:00', items: [
        {id: 'chapin', nombre: 'Desayuno chapín', en: 'Guatemalan breakfast', desc: 'Huevos, frijoles, plátano, crema, queso y tortillas', desc_en: 'Eggs, beans, plantain, cream, cheese and tortillas', precio: 48, foto: 'u:1524182732116-a3ad2034503c'},
        {id: 'aguacate', nombre: 'Tostadas con aguacate', en: 'Avocado toast', desc: 'Pan de masa madre y huevo pochado', desc_en: 'Sourdough and a poached egg', precio: 45, foto: 'u:1761027101486-d0403a229f88'},
        {id: 'croissant-huevo', nombre: 'Croissant con huevo y jamón', en: 'Egg and ham croissant', desc: 'Huevo revuelto, jamón y queso', desc_en: 'Scrambled egg, ham and cheese', precio: 38, foto: 'u:1550935770-d58cbf30c003'},
        {id: 'pancakes', nombre: 'Pancakes', en: 'Pancakes', desc: 'Con miel y fruta de temporada', desc_en: 'With honey and seasonal fruit', precio: 42, foto: 'u:1554520735-0a6b8b6ce8b7'},
        {id: 'yogurt', nombre: 'Bowl de yogurt', en: 'Yogurt bowl', desc: 'Granola de la casa y frutos rojos', desc_en: 'House granola and berries', precio: 35, foto: 'u:1501959915551-4e8d30928317'}]},
      {id: 'sandwiches', nombre: 'Sándwiches', en: 'Sandwiches', nota: 'Desde las 11:00', nota_en: 'From 11:00', items: [
        {id: 'caprese', nombre: 'Panini caprese', en: 'Caprese panini', desc: 'Tomate, mozzarella fresca y albahaca', desc_en: 'Tomato, fresh mozzarella and basil', precio: 45, foto: 'u:1528736235302-52922df5c122'},
        {id: 'club', nombre: 'Club sándwich', en: 'Club sandwich', desc: 'Pavo, tocino, lechuga y tomate en pan tostado', desc_en: 'Turkey, bacon, lettuce and tomato on toast', precio: 52, foto: 'u:1540713434306-58505cf1b6fc'},
        {id: 'pesto', nombre: 'Pollo al pesto', en: 'Pesto chicken', desc: 'En ciabatta, con tomate y arúgula', desc_en: 'On ciabatta with tomato and arugula', precio: 48, foto: 'u:1655279562015-047c3da9a271'}]},
      {id: 'postres', nombre: 'Postres', en: 'Desserts', items: [
        {id: 'cheesecake', nombre: 'Cheesecake de moras', en: 'Blueberry cheesecake', desc: 'La porción', desc_en: 'Per slice', precio: 30, foto: 'u:1533134242443-d4fd215305ad'},
        {id: 'pastel-chocolate', nombre: 'Pastel de chocolate', en: 'Chocolate cake', desc: 'Con ganache de chocolate oscuro', desc_en: 'With dark chocolate ganache', precio: 28, foto: 'u:1700448293876-07dca826c161'},
        {id: 'pastel-fresa', nombre: 'Pastel de fresa', en: 'Strawberry cake', desc: 'Bizcocho de vainilla con fresas y crema', desc_en: 'Vanilla sponge with strawberries and cream', precio: 28, foto: 'u:1615735487485-e52b9af610c1'}]},
      {id: 'extras', nombre: 'Extras', en: 'Add-ons', extras: true, items: [
        {id: 'leche', nombre: 'Leche de avena o almendra', en: 'Oat or almond milk', precio: 6},
        {id: 'carga', nombre: 'Carga extra de espresso', en: 'Extra espresso shot', precio: 6},
        {id: 'jarabe', nombre: 'Jarabe de vainilla, caramelo o avellana', en: 'Vanilla, caramel or hazelnut syrup', precio: 4}]}
    ]
  }
};
