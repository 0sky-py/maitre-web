// El tono de un color se adivina por su nombre; después se puede cambiar a mano.
const HEX: [RegExp, string][] = [
  [/negr|medianoche|grafito|carbon/, "#1d1d1f"],
  [/blanc|hueso|marfil/, "#f5f5f7"],
  [/plat|gris/, "#c7c7cc"],
  [/vino|corint|borgo|cereza/, "#5e1325"],
  [/roj|rubi/, "#d0021b"],
  [/rosa|fucsia|malva/, "#f2a6b8"],
  [/naranj|coral|terracota|ladrillo/, "#e0793a"],
  [/mostaza|amarill|dorad|oro/, "#e8c14b"],
  [/oliva|musgo|militar/, "#5b6236"],
  [/verde|salvia|menta|esmeralda/, "#5f8f6f"],
  [/celeste|cielo|turquesa/, "#9cc7e8"],
  [/azul|marino|mezclilla|indigo/, "#2b4c8c"],
  [/morad|lavand|lila|violeta|ciruela/, "#8f7bc4"],
  [/cafe|marron|chocolate|camel|tabaco/, "#6b4a35"],
  [/beige|crema|arena|natural|crudo|nude/, "#e3d5bf"],
  [/titanio/, "#b9b1a8"],
]

const plano = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

export const tonoDe = (nombre: string) => HEX.find(([re]) => re.test(plano(nombre)))?.[1]
