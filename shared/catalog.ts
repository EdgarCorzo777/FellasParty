export const cast = [
  [
    "Bruna",
    "Escarabaja mecánica",
    "#e87546",
    "Aprieta un tornillo antes de salir a pista.",
  ],
  [
    "Fósforo",
    "Polilla ilusionista",
    "#c3a2ff",
    "Una bombilla basta para distraerlo en plena función.",
  ],
  [
    "Miga",
    "Paloma panadera",
    "#f0adbd",
    "Siempre guarda un pan para el segundo puesto.",
  ],
  [
    "Don Tictac",
    "Reloj regidor",
    "#efba50",
    "Hace sonar sus campanas cuando alguien llega tarde.",
  ],
  [
    "Nori",
    "Anguila acróbata",
    "#60c8cb",
    "Se hace un nudo y espera los aplausos.",
  ],
  [
    "Tula",
    "Tortuga percusionista",
    "#98be69",
    "Marca el compás sobre su propio caparazón.",
  ],
  [
    "Vera Vela",
    "Vela adivina",
    "#f4d996",
    "Su llama se encoge cuando falla un pronóstico.",
  ],
  ["Remache", "Robot taquillero", "#89b1cc", "Baila con una tira de boletos."],
  [
    "Púa",
    "Eriza vestuarista",
    "#d694bc",
    "Desenrolla una alfombra que ella misma cosió.",
  ],
  [
    "Bombo",
    "Sapo pregonero",
    "#94ce99",
    "Infla la garganta antes de anunciar su victoria.",
  ],
] as const;
export type Controls =
  "move" | "action" | "pair" | "pick" | "trace" | "face" | "rub" | "view";
export interface Game {
  id: string;
  name: string;
  original: string;
  help: string;
  controls: Controls;
  team: boolean;
  sec: number;
  action: string;
}
function game(
  id: string,
  name: string,
  original: string,
  help: string,
  controls: Controls = "move",
  team = false,
  sec = 35,
  action = "Saltar",
): Game {
  return { id, name, original, help, controls, team, sec, action };
}
export const games = [
  game(
    "curtain",
    "Bajo el telón",
    "Booksquirm",
    "Busca el círculo iluminado antes de que baje el telón. Cada acierto suma un punto.",
  ),
  game(
    "flags",
    "A la orden, batuta",
    "Shy Guy Says",
    "Espera la señal definitiva. Toca el símbolo correcto antes del siguiente compás.",
    "pair",
  ),
  game(
    "escape",
    "Fuga entre bastidores",
    "Dungeon Duos",
    "El tramoyista alinea el puente con la marca usando las flechas. El resto cruza con PASAR. Los roles rotan.",
    "action",
    true,
    45,
    "Pasar",
  ),
  game(
    "tiles",
    "Pista de neón",
    "Hexagon Heat",
    "Busca la baldosa con el símbolo anunciado. Cuando se apague la pista solo esa zona puntúa.",
  ),
  game(
    "soda",
    "El sifón traicionero",
    "Bowser’s Big Blast",
    "En tu turno elige una válvula libre. Las seguras dan puntos. El sifón pierde presión tras el estallido.",
    "pick",
  ),
  game(
    "cover",
    "Foto de portada",
    "Slaparazzi",
    "Métete en el encuadre. Quien esté más cerca del objetivo cuando salte el flash gana la foto.",
  ),
  game(
    "feast",
    "Banquete de feria",
    "Eatsa Pizza",
    "Recorre con tu equipo la oblea. Cada porción que pisan por primera vez suma al equipo.",
    "move",
    true,
  ),
  game(
    "tops",
    "Choque de peonzas",
    "Bumper Balls",
    "Toma impulso y choca contra otras peonzas. Saca rivales por el borde para sumar.",
  ),
  game(
    "bulbs",
    "La última bombilla",
    "The Final Countdown",
    "Vigila las cuentas de las baldosas. Evita los apagones y salta en el último momento.",
    "action",
  ),
  game(
    "face",
    "Muecas de cartel",
    "Face Lift",
    "Arrastra los tres rasgos en el celular hasta calcar las marcas de la máscara.",
    "face",
  ),
  game(
    "camera",
    "Safari de camerinos",
    "Camera Shy",
    "Busca rivales en tu visor privado y toma una foto cuando estén a tu alcance. Los flashes revelan posiciones.",
    "view",
    false,
    40,
    "Foto",
  ),
  game(
    "shake",
    "Soda hasta el techo",
    "Shake It Up",
    "Alterna los botones para bombear. Cada pulsación alterna válida aumenta la altura de tu chorro.",
    "pair",
  ),
  game(
    "parade",
    "Desfile a contramano",
    "Pushy Penguins",
    "Esquiva las filas de carrozas. Cruzar cada fila sin chocar suma un punto.",
  ),
  game(
    "wash",
    "Lavado de carrozas",
    "At the Chomp Wash",
    "Frota todas las manchas de tu sección en el celular. Cada mancha limpia suma para tu equipo.",
    "rub",
    true,
  ),
  game(
    "ice",
    "Torre de helado",
    "Coney Island",
    "Busca la sombra de cada bola de helado. El cono más cercano en el momento de la caída la atrapa.",
  ),
  game(
    "leap",
    "Salto de farol",
    "Leaf Leap",
    "Mira el camino de tu farol y toca el lado donde está el siguiente apoyo. Un error te hace bajar.",
    "pair",
  ),
  game(
    "stamp",
    "Guerra de sellos",
    "Stamp Out!",
    "Pisa la lona para estampar el sello de tu equipo. Al cierre cuentan las casillas que conservan.",
    "move",
    true,
  ),
  game(
    "cut",
    "Pulso de papel",
    "Crazy Cutters",
    "Recorre el contorno punteado con un solo dedo. Completa el trazado evitando salirte de la línea.",
    "trace",
  ),
  game(
    "stilts",
    "Zancos gigantes",
    "Mush Pit / Toadstool Titan",
    "Recoge los zancos dorados y alcanza a otros jugadores antes de perder la ventaja.",
  ),
  game(
    "cases",
    "Maletas del cielo",
    "Sandwiched",
    "Sal de las sombras antes de que caigan las maletas. Salta sobre ellas para evitar el golpe.",
    "action",
  ),
];
export const signs = ["●", "▲", "◆", "★", "☾", "✚"];
export const tint = [
  "#ff9e77",
  "#75cfd2",
  "#edcc6b",
  "#bca7ed",
  "#b9dc87",
  "#f297b4",
];
export type Phase = "lobby" | "intro" | "play" | "result" | "podium";
export type Input = {
  x?: number;
  y?: number;
  button?: number;
  u?: number;
  v?: number;
  feature?: number;
  start?: boolean;
};
export interface Player {
  id: string;
  name: string;
  skin: number;
  seat: number;
  ready: boolean;
  online: boolean;
  points: number;
  gain: number;
  team: number;
}
export interface Actor {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  s: number;
  hits: number;
  last: number;
  btn: number;
  jump: number;
  step: number;
  flash: number;
  shape: number[];
  marks: number[];
}
export interface Field {
  actors: Actor[];
  elapsed: number;
  beat: number;
  tx: number;
  ty: number;
  sign: number;
  tiles: number[];
  used: number[];
  turn: number;
  owner: number;
  power: number;
  bridges: number[];
  stages: number[];
  target: number[];
  seed: number;
  blast: number;
  photo?: { time: number; players: { id: string; x: number; y: number }[] };
  cases?: { x: number; y: number }[];
}
export interface State {
  code: string;
  phase: Phase;
  players: Player[];
  round: number;
  total: number;
  game: string;
  ends: number;
  field: Field | null;
  tie: boolean;
  finalists: string[];
  champions: string[];
}
export const clamp = (n: number, a: number, b: number) =>
  Math.min(b, Math.max(a, n));
export const distance = (x: number, y: number, a: number, b: number) =>
  Math.hypot(x - a, y - b);
export function cell(x: number, y: number, cols: number, rows: number) {
  return (
    clamp(Math.floor((y / 560) * rows), 0, rows - 1) * cols +
    clamp(Math.floor((x / 1000) * cols), 0, cols - 1)
  );
}
export const outline = Array.from({ length: 40 }, (_, i) => {
  const a = (i * Math.PI) / 20 - Math.PI / 2,
    r = 0.29 + 0.075 * Math.cos(5 * (a + Math.PI / 2));
  return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)];
});
export function lane(seed: number, index: number) {
  return Math.floor(Math.abs(Math.sin(seed + index * 17.31) * 13577)) % 2;
}
export function panelCount(index: number, elapsed: number) {
  return (
    4 - ((Math.floor(elapsed / 1000) + index * 3 + Math.floor(index / 4)) % 5)
  );
}
export function bridgeTarget(stage: number) {
  return [0.72, 0.25, 0.57, 0.83, 0.38][stage % 5];
}
