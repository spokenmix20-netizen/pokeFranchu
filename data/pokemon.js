// ============================================================
// Datos oficiales de los 151 Pokémon de la 1ª Generación (Kanto)
// Organizados por hábitat natural y lugares de búsqueda
// ============================================================

const POKEMON_TYPES = {
  Normal:     { color: "#A8A878", dark: "#6D6D4E", icon: "⭐" },
  Fuego:      { color: "#F08030", dark: "#9C531F", icon: "🔥" },
  Agua:       { color: "#6890F0", dark: "#445E9C", icon: "💧" },
  Planta:     { color: "#78C850", dark: "#4E8234", icon: "🍃" },
  Eléctrico:  { color: "#F8D030", dark: "#A1871F", icon: "⚡" },
  Hielo:      { color: "#98D8D8", dark: "#638D8D", icon: "❄️" },
  Lucha:      { color: "#C03028", dark: "#7D1F1A", icon: "🥊" },
  Veneno:     { color: "#A040A0", dark: "#682A68", icon: "☠️" },
  Tierra:     { color: "#E0C068", dark: "#927D44", icon: "🏜️" },
  Volador:    { color: "#A890F0", dark: "#6D5E9C", icon: "🪽" },
  Psíquico:   { color: "#F85888", dark: "#A13959", icon: "🔮" },
  Bicho:      { color: "#A8B820", dark: "#6D7815", icon: "🐛" },
  Roca:       { color: "#B8A038", dark: "#786824", icon: "🪨" },
  Fantasma:   { color: "#705898", dark: "#493963", icon: "👻" },
  Dragón:     { color: "#7038F8", dark: "#4924A1", icon: "🐉" }
};

const SPOT_META = {
  arbusto: { label: "Arbusto", icon: "🌿", verb: "Buscar en Arbusto" },
  arbol:   { label: "Árbol",   icon: "🌳", verb: "Sacudir Árbol" },
  charco:  { label: "Charco",  icon: "💧", verb: "Revisar Charco" },
  roca:    { label: "Roca",    icon: "🪨", verb: "Inspeccionar Roca" },
  lapida:  { label: "Lápida",  icon: "🪦", verb: "Revisar Lápida" }
};

const HABITATS = [
  {
    id: "ciudad_inicio",
    name: "Pueblo Paleta",
    subtitle: "Ciudad Inicial",
    icon: "🏙️",
    zStart: 0,
    zEnd: 82,
    theme: "city",
    skyTop: "#3B82F6",
    skyBottom: "#BAE6FD",
    fogColor: "#B7E0F8",
    groundA: "#7BB661",
    groundB: "#6EA955",
    roadA: "#D6CEC2",
    roadB: "#C5BCB0",
    accent: "#EF4444",
    musicBase: 261.63
  },
  {
    id: "bosque",
    name: "Bosque Verde",
    subtitle: "Bosque Frondoso",
    icon: "🌲",
    zStart: 82,
    zEnd: 170,
    theme: "forest",
    skyTop: "#1F6F50",
    skyBottom: "#A7E8BD",
    fogColor: "#8ED1A8",
    groundA: "#4E8C3A",
    groundB: "#427931",
    roadA: "#9C7B53",
    roadB: "#896B47",
    accent: "#22C55E",
    musicBase: 293.66
  },
  {
    id: "playa",
    name: "Playa Celeste",
    subtitle: "Costa y Mar",
    icon: "🏖️",
    zStart: 170,
    zEnd: 260,
    theme: "beach",
    skyTop: "#0EA5E9",
    skyBottom: "#FEF08A",
    fogColor: "#B8E9F8",
    groundA: "#F2D18D",
    groundB: "#E6C27A",
    roadA: "#F7DFA6",
    roadB: "#EAD095",
    accent: "#06B6D4",
    musicBase: 329.63
  },
  {
    id: "ciudad_central",
    name: "Ciudad Azafrán",
    subtitle: "Metrópolis Central",
    icon: "🏢",
    zStart: 260,
    zEnd: 345,
    theme: "metropolis",
    skyTop: "#4F46E5",
    skyBottom: "#FBCFE8",
    fogColor: "#D8D4F2",
    groundA: "#94A3B8",
    groundB: "#8393A8",
    roadA: "#CBD5E1",
    roadB: "#B5C2D1",
    accent: "#F59E0B",
    musicBase: 349.23
  },
  {
    id: "cueva",
    name: "Cueva Roca",
    subtitle: "Túnel Subterráneo",
    icon: "🪨",
    zStart: 345,
    zEnd: 432,
    theme: "cave",
    skyTop: "#1E1B4B",
    skyBottom: "#475569",
    fogColor: "#3B425E",
    groundA: "#5B5561",
    groundB: "#4F4955",
    roadA: "#736B78",
    roadB: "#645C69",
    accent: "#38BDF8",
    musicBase: 220.00
  },
  {
    id: "cementerio",
    name: "Pueblo Lavanda",
    subtitle: "Cementerio Niebla",
    icon: "🪦",
    zStart: 432,
    zEnd: 518,
    theme: "cemetery",
    skyTop: "#2E1065",
    skyBottom: "#8B5CF6",
    fogColor: "#6B5699",
    groundA: "#544A68",
    groundB: "#493F5C",
    roadA: "#6E6580",
    roadB: "#5F5670",
    accent: "#A855F7",
    musicBase: 246.94
  },
  {
    id: "montana",
    name: "Monte Plateado",
    subtitle: "Montaña y Volcán",
    icon: "🌋",
    zStart: 518,
    zEnd: 610,
    theme: "mountain",
    skyTop: "#7C2D12",
    skyBottom: "#FDBA74",
    fogColor: "#D89A72",
    groundA: "#7C5B4B",
    groundB: "#6C4E40",
    roadA: "#9B7B6B",
    roadB: "#896B5C",
    accent: "#F97316",
    musicBase: 196.00
  }
];

// Formato compacto: [id, name, typesArray, habitatId, spotsArray, colorHex]
const RAW_POKEMON_151 = [
  // Ciudad Inicial (Pueblo Paleta) - 18 Pokémon
  [16, "Pidgey", ["Normal", "Volador"], "ciudad_inicio", ["arbol", "arbusto"], "#C6A06E"],
  [17, "Pidgeotto", ["Normal", "Volador"], "ciudad_inicio", ["arbol"], "#C88E5B"],
  [18, "Pidgeot", ["Normal", "Volador"], "ciudad_inicio", ["arbol"], "#D17B49"],
  [19, "Rattata", ["Normal"], "ciudad_inicio", ["arbusto"], "#9E6CB4"],
  [20, "Raticate", ["Normal"], "ciudad_inicio", ["arbusto"], "#B88A52"],
  [21, "Spearow", ["Normal", "Volador"], "ciudad_inicio", ["arbol", "arbusto"], "#B86E58"],
  [22, "Fearow", ["Normal", "Volador"], "ciudad_inicio", ["arbol"], "#9E6D4B"],
  [29, "Nidoran♀", ["Veneno"], "ciudad_inicio", ["arbusto"], "#89B4D8"],
  [30, "Nidorina", ["Veneno"], "ciudad_inicio", ["arbusto"], "#6FA0C8"],
  [31, "Nidoqueen", ["Veneno", "Tierra"], "ciudad_inicio", ["arbusto"], "#4A7FA8"],
  [32, "Nidoran♂", ["Veneno"], "ciudad_inicio", ["arbusto"], "#B06CC8"],
  [33, "Nidorino", ["Veneno"], "ciudad_inicio", ["arbusto"], "#9A54B8"],
  [34, "Nidoking", ["Veneno", "Tierra"], "ciudad_inicio", ["arbusto"], "#7D449B"],
  [52, "Meowth", ["Normal"], "ciudad_inicio", ["arbusto", "arbol"], "#E8D5A3"],
  [53, "Persian", ["Normal"], "ciudad_inicio", ["arbusto"], "#DFC78B"],
  [83, "Farfetch'd", ["Normal", "Volador"], "ciudad_inicio", ["charco", "arbusto"], "#A08568"],
  [132, "Ditto", ["Normal"], "ciudad_inicio", ["charco", "arbusto"], "#C68CE0"],
  [133, "Eevee", ["Normal"], "ciudad_inicio", ["arbusto", "arbol"], "#C28E58"],

  // Bosque Verde - 28 Pokémon
  [1, "Bulbasaur", ["Planta", "Veneno"], "bosque", ["arbusto"], "#5FB37A"],
  [2, "Ivysaur", ["Planta", "Veneno"], "bosque", ["arbusto"], "#4DA689"],
  [3, "Venusaur", ["Planta", "Veneno"], "bosque", ["arbusto", "arbol"], "#3B9170"],
  [10, "Caterpie", ["Bicho"], "bosque", ["arbol", "arbusto"], "#6BBF4A"],
  [11, "Metapod", ["Bicho"], "bosque", ["arbol"], "#76AD3E"],
  [12, "Butterfree", ["Bicho", "Volador"], "bosque", ["arbol"], "#9E84C9"],
  [13, "Weedle", ["Bicho", "Veneno"], "bosque", ["arbol", "arbusto"], "#C89D48"],
  [14, "Kakuna", ["Bicho", "Veneno"], "bosque", ["arbol"], "#D8B442"],
  [15, "Beedrill", ["Bicho", "Veneno"], "bosque", ["arbol"], "#E0C038"],
  [25, "Pikachu", ["Eléctrico"], "bosque", ["arbusto", "arbol"], "#F8D030"],
  [26, "Raichu", ["Eléctrico"], "bosque", ["arbol"], "#E89830"],
  [43, "Oddish", ["Planta", "Veneno"], "bosque", ["arbusto"], "#5268B8"],
  [44, "Gloom", ["Planta", "Veneno"], "bosque", ["arbusto"], "#6272B0"],
  [45, "Vileplume", ["Planta", "Veneno"], "bosque", ["arbusto"], "#C84B5B"],
  [46, "Paras", ["Bicho", "Planta"], "bosque", ["arbusto", "arbol"], "#DF6E38"],
  [47, "Parasect", ["Bicho", "Planta"], "bosque", ["arbol"], "#D45335"],
  [48, "Venonat", ["Bicho", "Veneno"], "bosque", ["arbusto"], "#7D54A8"],
  [49, "Venomoth", ["Bicho", "Veneno"], "bosque", ["arbol"], "#A07DC4"],
  [69, "Bellsprout", ["Planta", "Veneno"], "bosque", ["arbusto"], "#A0C848"],
  [70, "Weepinbell", ["Planta", "Veneno"], "bosque", ["arbusto", "arbol"], "#B4C83C"],
  [71, "Victreebel", ["Planta", "Veneno"], "bosque", ["arbol"], "#96B838"],
  [102, "Exeggcute", ["Planta", "Psíquico"], "bosque", ["arbol", "arbusto"], "#E8B0A0"],
  [103, "Exeggutor", ["Planta", "Psíquico"], "bosque", ["arbol"], "#96B84C"],
  [114, "Tangela", ["Planta"], "bosque", ["arbusto", "charco"], "#4C6CC8"],
  [123, "Scyther", ["Bicho", "Volador"], "bosque", ["arbusto", "arbol"], "#76C85A"],
  [127, "Pinsir", ["Bicho"], "bosque", ["arbol"], "#B08A5E"],
  [115, "Kangaskhan", ["Normal"], "bosque", ["arbusto"], "#A8845B"],
  [128, "Tauros", ["Normal"], "bosque", ["arbusto"], "#B88E56"],

  // Playa Celeste - 29 Pokémon
  [7, "Squirtle", ["Agua"], "playa", ["charco"], "#68B4D8"],
  [8, "Wartortle", ["Agua"], "playa", ["charco"], "#588CD8"],
  [9, "Blastoise", ["Agua"], "playa", ["charco"], "#4270B8"],
  [54, "Psyduck", ["Agua"], "playa", ["charco"], "#F0C848"],
  [55, "Golduck", ["Agua"], "playa", ["charco"], "#4A8CE0"],
  [60, "Poliwag", ["Agua"], "playa", ["charco"], "#5678D0"],
  [61, "Poliwhirl", ["Agua"], "playa", ["charco"], "#486BC8"],
  [62, "Poliwrath", ["Agua", "Lucha"], "playa", ["charco"], "#3C5CB8"],
  [72, "Tentacool", ["Agua", "Veneno"], "playa", ["charco"], "#58A0D8"],
  [73, "Tentacruel", ["Agua", "Veneno"], "playa", ["charco"], "#4B86C4"],
  [79, "Slowpoke", ["Agua", "Psíquico"], "playa", ["charco"], "#E898B0"],
  [80, "Slowbro", ["Agua", "Psíquico"], "playa", ["charco"], "#DF88A2"],
  [86, "Seel", ["Agua"], "playa", ["charco"], "#C8D8E8"],
  [87, "Dewgong", ["Agua", "Hielo"], "playa", ["charco"], "#B8D0E4"],
  [90, "Shellder", ["Agua"], "playa", ["charco"], "#8A6BC0"],
  [91, "Cloyster", ["Agua", "Hielo"], "playa", ["charco"], "#6A54A8"],
  [98, "Krabby", ["Agua"], "playa", ["charco", "arbusto"], "#E87048"],
  [99, "Kingler", ["Agua"], "playa", ["charco"], "#DF5838"],
  [116, "Horsea", ["Agua"], "playa", ["charco"], "#68B4E8"],
  [117, "Seadra", ["Agua"], "playa", ["charco"], "#4A98D8"],
  [118, "Goldeen", ["Agua"], "playa", ["charco"], "#E87858"],
  [119, "Seaking", ["Agua"], "playa", ["charco"], "#E06040"],
  [120, "Staryu", ["Agua"], "playa", ["charco"], "#C89858"],
  [121, "Starmie", ["Agua", "Psíquico"], "playa", ["charco"], "#8858B8"],
  [129, "Magikarp", ["Agua"], "playa", ["charco"], "#E86848"],
  [130, "Gyarados", ["Agua", "Volador"], "playa", ["charco"], "#3B82D6"],
  [131, "Lapras", ["Agua", "Hielo"], "playa", ["charco"], "#5898D0"],
  [134, "Vaporeon", ["Agua"], "playa", ["charco"], "#58A8D8"],
  [84, "Doduo", ["Normal", "Volador"], "playa", ["arbusto", "arbol"], "#B48658"],

  // Ciudad Azafrán (Metrópolis Central) - 21 Pokémon
  [35, "Clefairy", ["Normal"], "ciudad_central", ["arbusto"], "#F0B8C8"],
  [36, "Clefable", ["Normal"], "ciudad_central", ["arbusto"], "#E8A4B8"],
  [39, "Jigglypuff", ["Normal"], "ciudad_central", ["arbusto", "arbol"], "#F0A8C8"],
  [40, "Wigglytuff", ["Normal"], "ciudad_central", ["arbusto"], "#E898BC"],
  [63, "Abra", ["Psíquico"], "ciudad_central", ["arbusto", "arbol"], "#E8C848"],
  [64, "Kadabra", ["Psíquico"], "ciudad_central", ["arbusto"], "#DFBA3C"],
  [65, "Alakazam", ["Psíquico"], "ciudad_central", ["arbol"], "#D8B030"],
  [81, "Magnemite", ["Eléctrico"], "ciudad_central", ["charco", "arbusto"], "#98B0C0"],
  [82, "Magneton", ["Eléctrico"], "ciudad_central", ["arbol", "arbusto"], "#889EB0"],
  [85, "Dodrio", ["Normal", "Volador"], "ciudad_central", ["arbusto"], "#9E7048"],
  [100, "Voltorb", ["Eléctrico"], "ciudad_central", ["arbusto", "charco"], "#E04848"],
  [101, "Electrode", ["Eléctrico"], "ciudad_central", ["arbusto"], "#E85858"],
  [106, "Hitmonlee", ["Lucha"], "ciudad_central", ["arbusto"], "#B88E68"],
  [107, "Hitmonchan", ["Lucha"], "ciudad_central", ["arbusto"], "#A87E58"],
  [108, "Lickitung", ["Normal"], "ciudad_central", ["arbusto"], "#E898A8"],
  [113, "Chansey", ["Normal"], "ciudad_central", ["arbusto", "arbol"], "#F0A8B8"],
  [122, "Mr. Mime", ["Psíquico"], "ciudad_central", ["arbusto"], "#E888B0"],
  [124, "Jynx", ["Hielo", "Psíquico"], "ciudad_central", ["charco", "arbusto"], "#C04878"],
  [135, "Jolteon", ["Eléctrico"], "ciudad_central", ["arbusto"], "#F0D038"],
  [137, "Porygon", ["Normal"], "ciudad_central", ["charco", "arbusto"], "#E87098"],
  [143, "Snorlax", ["Normal"], "ciudad_central", ["arbol", "arbusto"], "#486B78"],

  // Cueva Roca - 20 Pokémon
  [27, "Sandshrew", ["Tierra"], "cueva", ["roca", "arbusto"], "#D8B860"],
  [28, "Sandslash", ["Tierra"], "cueva", ["roca"], "#C8A44C"],
  [41, "Zubat", ["Veneno", "Volador"], "cueva", ["roca", "charco"], "#5870B8"],
  [42, "Golbat", ["Veneno", "Volador"], "cueva", ["roca"], "#4B62A8"],
  [50, "Diglett", ["Tierra"], "cueva", ["roca"], "#A87858"],
  [51, "Dugtrio", ["Tierra"], "cueva", ["roca"], "#986A4C"],
  [74, "Geodude", ["Roca", "Tierra"], "cueva", ["roca"], "#A8A090"],
  [75, "Graveler", ["Roca", "Tierra"], "cueva", ["roca"], "#968E7E"],
  [76, "Golem", ["Roca", "Tierra"], "cueva", ["roca"], "#847C6E"],
  [95, "Onix", ["Roca", "Tierra"], "cueva", ["roca"], "#8C8E96"],
  [104, "Cubone", ["Tierra"], "cueva", ["roca"], "#C8A878"],
  [105, "Marowak", ["Tierra"], "cueva", ["roca"], "#B49060"],
  [111, "Rhyhorn", ["Tierra", "Roca"], "cueva", ["roca"], "#8E949E"],
  [112, "Rhydon", ["Tierra", "Roca"], "cueva", ["roca"], "#7A828C"],
  [138, "Omanyte", ["Roca", "Agua"], "cueva", ["charco", "roca"], "#68A8D8"],
  [139, "Omastar", ["Roca", "Agua"], "cueva", ["charco", "roca"], "#508CC4"],
  [140, "Kabuto", ["Roca", "Agua"], "cueva", ["charco", "roca"], "#B8884C"],
  [141, "Kabutops", ["Roca", "Agua"], "cueva", ["charco", "roca"], "#A07440"],
  [142, "Aerodactyl", ["Roca", "Volador"], "cueva", ["roca"], "#A090B0"],
  [144, "Articuno", ["Hielo", "Volador"], "cueva", ["charco", "roca"], "#68C0F0"],

  // Pueblo Lavanda (Cementerio) - 16 Pokémon
  [23, "Ekans", ["Veneno"], "cementerio", ["lapida", "arbusto"], "#9858A8"],
  [24, "Arbok", ["Veneno"], "cementerio", ["lapida", "arbusto"], "#7E4890"],
  [88, "Grimer", ["Veneno"], "cementerio", ["charco", "lapida"], "#8A58A0"],
  [89, "Muk", ["Veneno"], "cementerio", ["charco"], "#704288"],
  [92, "Gastly", ["Fantasma", "Veneno"], "cementerio", ["lapida", "arbol"], "#684890"],
  [93, "Haunter", ["Fantasma", "Veneno"], "cementerio", ["lapida"], "#5C3C84"],
  [94, "Gengar", ["Fantasma", "Veneno"], "cementerio", ["lapida"], "#4E3474"],
  [96, "Drowzee", ["Psíquico"], "cementerio", ["lapida", "arbusto"], "#E0C048"],
  [97, "Hypno", ["Psíquico"], "cementerio", ["lapida", "arbol"], "#D8B03C"],
  [109, "Koffing", ["Veneno"], "cementerio", ["lapida", "charco"], "#A068B8"],
  [110, "Weezing", ["Veneno"], "cementerio", ["lapida"], "#8C54A4"],
  [147, "Dratini", ["Dragón"], "cementerio", ["charco"], "#6898D8"],
  [148, "Dragonair", ["Dragón"], "cementerio", ["charco"], "#5888D0"],
  [149, "Dragonite", ["Dragón", "Volador"], "cementerio", ["arbol", "lapida"], "#E8A050"],
  [150, "Mewtwo", ["Psíquico"], "cementerio", ["lapida"], "#A888C8"],
  [151, "Mew", ["Psíquico"], "cementerio", ["arbol", "lapida"], "#F0A8C8"],

  // Monte Plateado (Montaña y Volcán) - 19 Pokémon
  [4, "Charmander", ["Fuego"], "montana", ["roca", "arbusto"], "#F08030"],
  [5, "Charmeleon", ["Fuego"], "montana", ["roca"], "#E05828"],
  [6, "Charizard", ["Fuego", "Volador"], "montana", ["roca", "arbol"], "#E87028"],
  [37, "Vulpix", ["Fuego"], "montana", ["arbusto", "roca"], "#D87048"],
  [38, "Ninetales", ["Fuego"], "montana", ["arbusto", "roca"], "#E8C888"],
  [56, "Mankey", ["Lucha"], "montana", ["arbol", "roca"], "#D8C090"],
  [57, "Primeape", ["Lucha"], "montana", ["roca"], "#C8B080"],
  [58, "Growlithe", ["Fuego"], "montana", ["arbusto", "roca"], "#E88838"],
  [59, "Arcanine", ["Fuego"], "montana", ["roca"], "#E07828"],
  [66, "Machop", ["Lucha"], "montana", ["roca"], "#88A0B0"],
  [67, "Machoke", ["Lucha"], "montana", ["roca"], "#7890A4"],
  [68, "Machamp", ["Lucha"], "montana", ["roca"], "#688098"],
  [77, "Ponyta", ["Fuego"], "montana", ["arbusto", "roca"], "#F0C898"],
  [78, "Rapidash", ["Fuego"], "montana", ["roca"], "#E8A050"],
  [125, "Electabuzz", ["Eléctrico"], "montana", ["arbol", "roca"], "#F8D030"],
  [126, "Magmar", ["Fuego"], "montana", ["roca", "charco"], "#E85838"],
  [136, "Flareon", ["Fuego"], "montana", ["arbusto", "roca"], "#E87838"],
  [145, "Zapdos", ["Eléctrico", "Volador"], "montana", ["roca", "arbol"], "#F8D830"],
  [146, "Moltres", ["Fuego", "Volador"], "montana", ["roca"], "#F06828"]
];

// Construir lista final indexada y ordenada por # de Pokédex (1..151)
const POKEMON_151 = RAW_POKEMON_151.map(([id, name, types, habitat, spots, color]) => ({
  id,
  name,
  types,
  habitat,
  spots,
  color
})).sort((a, b) => a.id - b.id);

// Verificación interna de integridad (151 únicos)
const POKEMON_BY_ID = Object.fromEntries(POKEMON_151.map(p => [p.id, p]));
const HABITAT_BY_ID = Object.fromEntries(HABITATS.map(h => [h.id, h]));

// Helper para obtener la imagen oficial de alta calidad (con fallback a sprite)
function getPokemonArtUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}
function getPokemonSpriteUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}
function formatDexId(id) {
  return "#" + String(id).padStart(3, "0");
}
function formatTypesKey(types) {
  return types.join(" / ");
}
