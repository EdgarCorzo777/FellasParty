import { createServer } from "node:http";
import { randomUUID, randomInt } from "node:crypto";
import { networkInterfaces } from "node:os";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { Server } from "socket.io";
import { cast, games, type Input, type State } from "../shared/catalog";
import { input, tick, visible } from "../shared/engine";
import { schedule, beginRound, finishRound, afterResult } from "./match";

const root = resolve("dist"),
  types: Record<string, string> = {
    ".js": "text/javascript",
    ".css": "text/css",
    ".html": "text/html",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".webp": "image/webp",
    ".webmanifest": "application/manifest+json",
  };
const http = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(
      new URL(req.url!, "http://localhost").pathname,
    );
    const file = resolve(
      root,
      "." + (["/", "/join", "/host"].includes(path) ? "/index.html" : path),
    );
    if (!file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    const body = await readFile(file);
    res
      .writeHead(200, {
        "Content-Type": types[extname(file)] || "application/octet-stream",
      })
      .end(body);
  } catch {
    res.writeHead(404).end("Página no encontrada");
  }
});
const io = new Server(http, { maxHttpBufferSize: 8192 });
type Room = {
  s: State;
  host: string;
  hostSocket: string;
  tokens: Map<string, string>;
  sockets: Map<string, string>;
  deck: string[];
  previous: string[];
  unsafe: number;
  lastActive: number;
};
const rooms = new Map<string, Room>();
const port = Number(process.env.PORT || 3000);
const lan = Object.values(networkInterfaces())
  .flat()
  .find((a) => a?.family === "IPv4" && !a.internal)?.address;
function publicState(r: Room) {
  const s = r.s;
  if (s.game !== "camera" || !s.field || s.phase !== "play") return s;
  return {
    ...s,
    field: {
      ...s.field,
      actors: s.field.actors.map((a) =>
        s.field!.elapsed - a.flash < 600
          ? a
          : { ...a, x: -999, y: -999, vx: 0, vy: 0 },
      ),
    },
  };
}
function broadcast(r: Room, frame = false, hostOnly = false) {
  if (hostOnly && !r.hostSocket) return;
  const target = io.to(hostOnly ? r.hostSocket : r.s.code);
  (frame ? target.volatile : target).emit(
    "state",
    publicState(r),
    Math.max(0, r.s.ends - Date.now()),
  );
  if (!hostOnly && r.s.game === "camera" && r.s.phase === "play") {
    for (const a of r.s.field!.actors) {
      const sid = r.sockets.get(a.id);
      if (sid)
        io.to(sid).emit(
          "visor",
          r.s
            .field!.actors.filter((b) => a === b || visible(a, b, 180))
            .map((b) => ({ id: b.id, x: b.x, y: b.y })),
        );
    }
  }
}
io.on("connection", (socket) => {
  let room: Room | undefined,
    player = "",
    events = 0,
    windowStart = Date.now();
  socket.on("latency", (ack) => {
    if (typeof ack === "function") ack();
  });
  socket.on("enter", (raw, ack) => {
    if (typeof ack !== "function") return;
    if (room || !raw || typeof raw !== "object")
      return ack({ error: "Abre otra pestaña para entrar a otra sala." });
    const { role, token } = raw;
    let code = String(raw.code || "")
        .toUpperCase()
        .slice(0, 5),
      r = rooms.get(code);
    if (role === "host") {
      if (!code) {
        do {
          code = randomInt(10000, 100000).toString();
        } while (rooms.has(code));
        r = {
          s: {
            code,
            phase: "lobby",
            players: [],
            round: 0,
            total: 8,
            game: "",
            field: null,
            ends: 0,
            tie: false,
            finalists: [],
            champions: [],
          },
          host: randomUUID(),
          hostSocket: "",
          tokens: new Map(),
          sockets: new Map(),
          deck: [],
          previous: [],
          unsafe: 0,
          lastActive: Date.now(),
        };
        rooms.set(code, r);
      } else if (!r || r.host !== token)
        return ack({ error: "La sala ha caducado." });
      if (r!.hostSocket && r!.hostSocket !== socket.id)
        io.sockets.sockets.get(r!.hostSocket)?.disconnect();
      r!.hostSocket = socket.id;
    } else if (role === "player" && r) {
      const old = typeof token === "string" ? r.tokens.get(token) : undefined;
      if (old) {
        player = old;
        const oldSid = r.sockets.get(old);
        if (oldSid) io.sockets.sockets.get(oldSid)?.disconnect();
        r.s.players.find((p) => p.id === old)!.online = true;
      } else {
        if (r.s.phase !== "lobby")
          return ack({ error: "La partida ya comenzó." });
        if (r.s.players.length >= 6)
          return ack({ error: "La sala está llena (6 de 6)." });
        const name = String(raw.name || "")
          .trim()
          .slice(0, 16);
        if (!name) return ack({ error: "Escribe un apodo." });
        player = randomUUID();
        const seat = [0, 1, 2, 3, 4, 5].find(
          (i) => !r!.s.players.some((p) => p.seat === i),
        )!;
        r.s.players.push({
          id: player,
          name,
          skin: cast.findIndex(
            (_, i) => !r!.s.players.some((p) => p.skin === i),
          ),
          seat,
          ready: false,
          online: true,
          points: 0,
          gain: 0,
          team: 0,
        });
        r.tokens.set(randomUUID(), player);
      }
      r.sockets.set(player, socket.id);
    } else return ack({ error: "No encontramos esa sala." });
    room = r!;
    socket.join(code);
    room.lastActive = Date.now();
    ack({
      code,
      id: player,
      token:
        role === "host"
          ? room.host
          : [...room.tokens].find(([, id]) => id === player)![0],
      lan: role === "host" ? lan : undefined,
    });
    broadcast(room);
  });
  socket.on("lobby", (data) => {
    if (!room || room.s.phase !== "lobby" || !data) return;
    const p = room.s.players.find((p) => p.id === player);
    if (p) {
      if (
        Number.isInteger(data.skin) &&
        cast[data.skin] &&
        !room.s.players.some((q) => q !== p && q.skin === data.skin)
      ) {
        p.skin = data.skin;
        p.ready = false;
      }
      if (typeof data.ready === "boolean") p.ready = data.ready;
    }
    if (socket.id === room.hostSocket && typeof data.remove === "string") {
      const id = data.remove,
        p = room.s.players.find((p) => p.id === id);
      if (p && !p.online) {
        room.s.players = room.s.players.filter((q) => q !== p);
        for (const [key, val] of room.tokens)
          if (val === id) room.tokens.delete(key);
      }
    }
    broadcast(room);
  });
  socket.on("start", () => {
    if (
      !room ||
      room.hostSocket !== socket.id ||
      room.s.phase !== "lobby" ||
      room.s.players.length < 2 ||
      room.s.players.some((p) => !p.ready || !p.online)
    )
      return;
    room.deck = schedule(room.s.players.length);
    room.previous = [];
    room.unsafe = randomInt(6);
    beginRound(room.s, room.deck[0], Date.now(), room.previous);
    broadcast(room);
  });
  socket.on("again", () => {
    if (!room || room.hostSocket !== socket.id || room.s.phase !== "podium")
      return;
    Object.assign(room.s, {
      phase: "lobby",
      round: 0,
      game: "",
      ends: 0,
      field: null,
      tie: false,
      champions: [],
      finalists: [],
    });
    for (const p of room.s.players)
      Object.assign(p, { points: 0, gain: 0, ready: false });
    broadcast(room);
  });
  socket.on("input", (data: Input) => {
    if (
      !room ||
      !player ||
      room.s.phase !== "play" ||
      !data ||
      typeof data !== "object"
    )
      return;
    if (Date.now() - windowStart >= 1000) {
      events = 0;
      windowStart = Date.now();
    }
    if (++events > 120 && !(data.x === 0 && data.y === 0)) return;
    if (input(room.s, player, data, room.unsafe)) room.unsafe = randomInt(6);
  });
  socket.on("disconnect", () => {
    if (!room) return;
    if (room.hostSocket === socket.id) room.hostSocket = "";
    if (player && room.sockets.get(player) === socket.id) {
      room.sockets.delete(player);
      const p = room.s.players.find((p) => p.id === player);
      if (p) {
        p.online = false;
        if (room.s.phase === "lobby") p.ready = false;
      }
      const a = room.s.field?.actors.find((a) => a.id === player);
      if (a) {
        a.vx = 0;
        a.vy = 0;
      }
    }
    room.lastActive = Date.now();
    broadcast(room);
  });
});
let last = Date.now(),
  frames = 0;
setInterval(() => {
  const now = Date.now(),
    dt = Math.min(150, now - last);
  last = now;
  frames++;
  for (const [code, r] of rooms) {
    const s = r.s;
    if (
      !r.hostSocket &&
      !r.sockets.size &&
      now - r.lastActive > 10 * 60 * 1000
    ) {
      rooms.delete(code);
      continue;
    }
    if (!["play", "intro", "result"].includes(s.phase)) continue;
    if (s.phase === "play") tick(s, dt);
    if (now >= s.ends) {
      if (s.phase === "intro") {
        s.phase = "play";
        s.ends =
          now + (s.tie ? 12 : games.find((g) => g.id === s.game)!.sec) * 1000;
      } else if (s.phase === "play") finishRound(s, now);
      else afterResult(s, r.deck, now, r.previous);
      broadcast(r);
    } else if (s.phase === "play" || frames % 10 === 0)
      broadcast(r, true, s.phase === "play" && frames % 3 !== 0);
  }
}, 32);
http.listen(port, "0.0.0.0", () =>
  console.log(
    "Fellas Party · http://localhost:" +
      port +
      " · LAN http://" +
      (lan || "localhost") +
      ":" +
      port,
  ),
);
