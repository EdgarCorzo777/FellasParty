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
  [
    "Lumbre",
    "Dragona farolera",
    "#f79c58",
    "Enciende los faroles del desfile con un estornudo.",
  ],
  [
    "Rizo",
    "Caracol confitero",
    "#8ddac8",
    "Lleva una espiral de caramelo en la espalda.",
  ],
  [
    "Nube",
    "Coneja trapecista",
    "#e2d6fc",
    "Cuenta los saltos con las puntas de sus orejas.",
  ],
  [
    "Cobre",
    "Cangrejo tramoyista",
    "#fa826b",
    "Ajusta hasta el último foco con sus pinzas.",
  ],
  [
    "Pipa",
    "Pingüina directora",
    "#79acc7",
    "Dirige la orquesta con un ala y pasa página con la otra.",
  ],
  [
    "Sol",
    "Leona del carrusel",
    "#eabb69",
    "Su melena guarda confeti de cada función.",
  ],
] as const;
export type Controls =
  | "move"
  | "action"
  | "pair"
  | "pick"
  | "trace"
  | "face"
  | "rub"
  | "view";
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
    "Corre al foco antes de que caiga el telón. El refugio se encoge en cada caída.",
  ),
  game(
    "flags",
    "A la orden, batuta",
    "Shy Guy Says",
    "Espera la bandera definitiva. Anticiparte gasta el turno. Una respuesta rápida vale doble.",
    "pair",
  ),
  game(
    "escape",
    "Fuga entre bastidores",
    "Dungeon Duos",
    "Alinea el puente dorado. El resto cruza con PASAR. Los roles rotan y el siguiente tramo exige más precisión.",
    "action",
    true,
    45,
    "Pasar",
  ),
  game(
    "tiles",
    "Pista de neón",
    "Hexagon Heat",
    "Busca el símbolo anunciado antes del apagón. Dos aciertos seguidos y los siguientes valen doble.",
  ),
  game(
    "soda",
    "El sifón traicionero",
    "Bowser’s Big Blast",
    "Elige una válvula. La recompensa sube con cada válvula segura, pero un estallido te quita puntos.",
    "pick",
  ),
  game(
    "cover",
    "Foto de portada",
    "Slaparazzi",
    "Busca el centro del encuadre y empuja a tus rivales antes del flash.",
    "action",
    false,
    35,
    "Empujar",
  ),
  game(
    "feast",
    "Banquete de feria",
    "Eatsa Pizza",
    "Corre a una porción de oblea y pulsa Morder. Cada mordisco alcanza también las porciones vecinas.",
    "action",
    true,
    35,
    "Morder",
  ),
  game(
    "tops",
    "Choque de peonzas",
    "Bumper Balls",
    "Acelera, toma impulso y empuja a tus rivales fuera de la peonza. Suelta el mando para frenar.",
  ),
  game(
    "bulbs",
    "La última bombilla",
    "The Final Countdown",
    "Sal de las baldosas a cero o salta cuando se apaguen. Saltar sobre un apagón vale doble.",
    "action",
  ),
  game(
    "face",
    "Muecas de cartel",
    "Face Lift",
    "Arrastra cada rasgo hacia su marca. Encajar los tres te da una máscara nueva para seguir sumando.",
    "face",
  ),
  game(
    "camera",
    "Safari de camerinos",
    "Camera Shy",
    "Busca rivales en tu visor privado y toma una foto cuando estén a tu alcance. Una foto de grupo da un punto extra. Los flashes revelan posiciones.",
    "view",
    false,
    40,
    "Foto",
  ),
  game(
    "shake",
    "Soda hasta el techo",
    "Shake It Up",
    "Alterna los dos botones para bombear. Encadena cuatro golpes seguidos sin repetir para ganar presión extra.",
    "pair",
  ),
  game(
    "parade",
    "Desfile a contramano",
    "Pushy Penguins",
    "Busca el hueco del desfile. Una carroza te empuja al chocar; pasar por el centro del hueco vale doble.",
  ),
  game(
    "wash",
    "Lavado de carrozas",
    "At the Chomp Wash",
    "Frota las manchas. Al completar tu carroza recibes una bonificación y otra carroza para lavar.",
    "rub",
    true,
  ),
  game(
    "ice",
    "Torre de helado",
    "Coney Island",
    "Atrapa la bola que cae sobre la marca. Cada cuarta bola es dorada y vale tres puntos.",
  ),
  game(
    "leap",
    "Salto de farol",
    "Leaf Leap",
    "Mira el próximo farol y salta a su lado. Cada quinto peldaño fija un punto de guardado.",
    "pair",
  ),
  game(
    "stamp",
    "Guerra de sellos",
    "Stamp Out!",
    "Corre y pulsa Sellar para pintar una cruz. Puedes repintar el color rival hasta el último segundo.",
    "action",
    true,
    35,
    "Sellar",
  ),
  game(
    "cut",
    "Pulso de papel",
    "Crazy Cutters",
    "Sigue el contorno de un trazo. Encadena puntos vecinos para mantener la precisión; puedes empezar de nuevo.",
    "trace",
  ),
  game(
    "stilts",
    "Zancos gigantes",
    "Mush Pit / Toadstool Titan",
    "Recoge los zancos dorados. Cada rival que tocas te da un punto y prolonga tu turno.",
  ),
  game(
    "cases",
    "Maletas del cielo",
    "Sandwiched",
    "Aléjate de las maletas o salta cuando toquen el suelo. Un salto dentro de la marca vale doble.",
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
  glideX?: number;
  glideY?: number;
  s: number;
  hits: number;
  last: number;
  btn: number;
  jump: number;
  step: number;
  flash: number;
  shape: number[];
  goal?: number[];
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
