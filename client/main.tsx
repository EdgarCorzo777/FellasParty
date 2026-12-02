import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { io } from "socket.io-client";
import QRCode from "qrcode";
import { cast, games, tint, type State, type Player } from "../shared/catalog";
import { carnival, sprite } from "./art";
import { Preview } from "./preview";
import { Controls, type Visor } from "./controller";
import "./style.css";

const socket = io({ autoConnect: false }),
  role = location.pathname === "/join" ? "player" : "host",
  urlCode = new URLSearchParams(location.search).get("sala") || "",
  key = "fellas:" + role + ":" + (role === "host" ? "screen" : urlCode);
type Entry = { code: string; token: string; id: string; lan?: string };
function saved(): Entry | null {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}
let audio: AudioContext | undefined;
function tone(freq: number) {
  if (!audio || audio.state !== "running") return;
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.065, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.22);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.23);
}
function Portrait({
  skin,
  size = 65,
  happy = false,
}: {
  skin: number;
  size?: number;
  happy?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    const paint = () => {
      c.clearRect(0, 0, 160, 160);
      sprite(c, skin, 80, 83, 142, performance.now() / 1000, happy);
    };
    paint();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timer = setInterval(paint, 100);
      return () => clearInterval(timer);
    }
  }, [skin, happy]);
  return (
    <canvas
      aria-label={cast[skin][0]}
      ref={ref}
      width={160}
      height={160}
      style={{ width: size, height: size }}
    />
  );
}
function Poster() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    carnival(c, 1000, 560, 0);
    [1, 6, 3, 2, 0, 9].forEach((skin, i) => {
      const x = [145, 290, 425, 556, 695, 845][i],
        y = [371, 398, 387, 411, 385, 392][i];
      sprite(c, skin, x, y, [161, 161, 173, 185, 193, 171][i], 1.1);
    });
  }, []);
  return (
    <canvas
      className="poster"
      ref={ref}
      width="1000"
      height="560"
      aria-label="Los artistas de Fellas Party delante de la rueda de la fortuna"
    />
  );
}
function Stage({ s }: { s: State }) {
  const ref = useRef<HTMLDivElement>(null),
    latest = useRef(s);
  latest.current = s;
  useEffect(() => {
    let alive = true,
      close: (() => void) | undefined;
    import("./stage").then(({ mountStage }) => {
      if (alive && ref.current)
        close = mountStage(ref.current, () => latest.current);
    });
    return () => {
      alive = false;
      close?.();
    };
  }, []);
  return <div className="stage" ref={ref} />;
}
function Clock({ seconds }: { seconds: number }) {
  return <b className="clock">{Math.ceil(Math.max(0, seconds) / 1000)} s</b>;
}
function Ranks({ s }: { s: State }) {
  return (
    <ol className="rank">
      {[...s.players]
        .sort((a, b) => b.points - a.points)
        .map((p) => (
          <li key={p.id}>
            <Portrait skin={p.skin} size={36} />
            <strong>{p.name}</strong>
            {s.phase === "result" && <small>+{p.gain}</small>}
            <b>{p.points} pts</b>
          </li>
        ))}
    </ol>
  );
}
function App() {
  const [s, setS] = useState<State | null>(null),
    [entry, setEntry] = useState<Entry | null>(null),
    [name, setName] = useState(""),
    [code, setCode] = useState(urlCode),
    [error, err] = useState(""),
    [online, on] = useState(false),
    [busy, setBusy] = useState(false),
    [tab, page] = useState("Portada"),
    [qr, setQr] = useState(""),
    [view, setView] = useState<Visor>([]),
    [remaining, setRemaining] = useState(0);
  const connect = (resume = false) => {
    err("");
    setBusy(true);
    const prior = resume ? saved() : null;
    socket
      .timeout(5000)
      .emit(
        "enter",
        {
          role,
          code: prior?.code || (role === "player" ? code : ""),
          token: prior?.token,
          name,
        },
        (timeout: Error | null, r: Entry & { error?: string }) => {
          setBusy(false);
          if (timeout) {
            err("Se perdió la conexión. Intenta otra vez.");
            return;
          }
          if (r.error) {
            err(r.error);
            if (resume) {
              sessionStorage.removeItem(key);
              setEntry(null);
              setS(null);
            }
            return;
          }
          sessionStorage.setItem(key, JSON.stringify(r));
          setEntry(r);
          page("Portada");
        },
      );
  };
  useEffect(() => {
    const up = () => {
        on(true);
        if (saved()) connect(true);
      },
      down = () => {
        on(false);
        setBusy(false);
      },
      state = (next: State, ms: number) => {
        setS(next);
        setRemaining(ms);
      },
      visor = (v: Visor) => setView(v);
    socket
      .on("connect", up)
      .on("disconnect", down)
      .on("state", state)
      .on("visor", visor);
    socket.connect();
    return () => {
      socket
        .off("connect", up)
        .off("disconnect", down)
        .off("state", state)
        .off("visor", visor);
      socket.disconnect();
    };
  }, []);
  useEffect(() => {
    if (s?.phase === "play") tone(600);
    if (s?.phase === "result" || s?.phase === "podium") {
      tone(480);
      const t = setTimeout(() => tone(720), 150);
      return () => clearTimeout(t);
    }
  }, [s?.phase]);
  const join = new URL("/join", location.origin);
  if (["localhost", "127.0.0.1", "[::1]"].includes(join.hostname) && entry?.lan)
    join.hostname = entry.lan;
  join.searchParams.set("sala", entry?.code || "");
  useEffect(() => {
    if (role === "host" && entry)
      QRCode.toDataURL(join.href, {
        width: 230,
        margin: 2,
        color: { dark: "#292537", light: "#fff3d7" },
      }).then(setQr);
  }, [entry?.code, join.href]);
  const begin = () => {
    if (!audio && typeof AudioContext !== "undefined")
      audio = new AudioContext();
    audio?.resume();
    connect();
  };
  const p = s?.players.find((p) => p.id === entry?.id),
    g = games.find((g) => g.id === s?.game);
  const teamName = (p: Player) => (p.team ? "Coral" : "Menta");
  return (
    <div className="shell">
      <header>
        <div className="brand">
          <b className="brandmark">★</b> Fellas<span>Party</span>
        </div>
        {!entry && role === "host" && (
          <nav>
            {["Portada", "Minijuegos", "Personajes"].map((k) => (
              <button
                className={tab === k ? "current" : ""}
                key={k}
                onClick={() => page(k)}
              >
                {k}
              </button>
            ))}
          </nav>
        )}
        {entry && <b className="ticket">SALA {entry.code}</b>}
      </header>
      <main>
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        {!online && <p className="notice">Conectando con la feria…</p>}
        {!entry && role === "host" && tab === "Portada" && (
          <section className="landing">
            <div className="hero">
              <div className="eyebrow">✦　LA FERIA NOCTURNA</div>
              <h1>
                Fellas
                <br />
                <em>Party</em>
                <span>★</span>
              </h1>
              <p>
                Reúne a tus amigos frente a la pantalla. Cada celular es un
                mando y cada ronda, una nueva atracción.
              </p>
              <button
                className="primary"
                disabled={!online || busy}
                onClick={begin}
              >
                Crear sala <span>→</span>
              </button>
              <a className="textlink" href="/join">
                Tengo un código de sala
              </a>
            </div>
            <div className="posterframe">
              <Poster />
              <div className="posterfoot">
                <span>ENTRADA GENERAL</span>
                <span>★ ★ ★</span>
              </div>
            </div>
          </section>
        )}
        {!entry && role === "host" && tab === "Portada" && (
          <div className="stats">
            {[
              ["2–6", "jugadores"],
              ["20", "minijuegos"],
              ["10", "personajes"],
            ].map(([v, l]) => (
              <div key={l}>
                <b>{v}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
        )}
        {!entry && role === "host" && tab === "Minijuegos" && (
          <>
            <h2>Las atracciones</h2>
            <div className="grid">
              {games.map((g) => (
                <article key={g.id}>
                  <small>{g.team ? "Por equipos" : "Todos contra todos"}</small>
                  <h3>{g.name}</h3>
                  <p>{g.help}</p>
                </article>
              ))}
            </div>
          </>
        )}
        {!entry && role === "host" && tab === "Personajes" && (
          <>
            <h2>El reparto</h2>
            <div className="grid">
              {cast.map(([n, job, , desc], i) => (
                <article key={n}>
                  <Portrait skin={i} size={84} />
                  <h3>{n}</h3>
                  <small>{job}</small>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
          </>
        )}
        {!entry && role === "player" && (
          <form
            className="card mobile"
            onSubmit={(e) => {
              e.preventDefault();
              begin();
            }}
          >
            <small>Entrada de jugadores</small>
            <h2>Únete a la sala</h2>
            <label>
              Código de sala
              <input
                required
                pattern="[0-9]{5}"
                inputMode="numeric"
                maxLength={5}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            <label>
              Tu apodo
              <input
                required
                maxLength={16}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <button disabled={!online || busy} className="primary">
              Entrar →
            </button>
          </form>
        )}
        {entry &&
          s &&
          s.phase === "lobby" &&
          (role === "host" ? (
            <>
              <h2>Sala de espera</h2>
              <div className="lobby">
                <section className="card qr">
                  <small>Entrada de jugadores</small>
                  <h3>Escanea para jugar</h3>
                  {qr && <img src={qr} alt="Código QR de la sala" />}
                  <strong>{s.code}</strong>
                  <a href={join.href}>{join.host}/join</a>
                </section>
                <section className="card">
                  <small>El reparto · {s.players.length}/6</small>
                  <div className="seats">
                    {Array.from({ length: 6 }, (_, i) => {
                      const p = s.players.find((p) => p.seat === i);
                      return (
                        <div key={i}>
                          {p ? (
                            <>
                              <Portrait
                                skin={p.skin}
                                size={44}
                                happy={p.ready}
                              />
                              <strong>{p.name}</strong>
                              <small>
                                {!p.online
                                  ? "Desconectado"
                                  : p.ready
                                    ? "Listo"
                                    : "Eligiendo"}
                              </small>
                              {!p.online && (
                                <button
                                  onClick={() =>
                                    socket.emit("lobby", { remove: p.id })
                                  }
                                >
                                  Quitar
                                </button>
                              )}
                            </>
                          ) : (
                            <span>Plaza disponible</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <button
                    className="primary"
                    disabled={
                      s.players.length < 2 ||
                      s.players.some((p) => !p.ready || !p.online)
                    }
                    onClick={() => socket.emit("start")}
                  >
                    Empezar partida →
                  </button>
                </section>
              </div>
            </>
          ) : (
            p && (
              <section className="card mobile">
                <small>{p.name}</small>
                <h2>Elige personaje</h2>
                <div className="picker">
                  {cast.map(([n], i) => (
                    <button
                      key={n}
                      className={p.skin === i ? "selected" : ""}
                      disabled={s.players.some((q) => q !== p && q.skin === i)}
                      onClick={() => socket.emit("lobby", { skin: i })}
                    >
                      <Portrait skin={i} size={50} />
                      {n}
                    </button>
                  ))}
                </div>
                <h3>{cast[p.skin][1]}</h3>
                <p>{cast[p.skin][3]}</p>
                <button
                  className="primary"
                  onClick={() => socket.emit("lobby", { ready: !p.ready })}
                >
                  {p.ready ? "Listo ✓ · Cambiar" : "Estoy listo"}
                </button>
              </section>
            )
          ))}
        {entry && s && g && ["intro", "play", "result"].includes(s.phase) && (
          <section className={role === "player" ? "card mobile" : "gameframe"}>
            <div className="round">
              <small>
                {s.tie ? "Desempate" : "Ronda " + s.round + " / " + s.total} ·{" "}
                {g.team ? "Equipos" : "Individual"}
              </small>
              <Clock seconds={remaining} />
            </div>
            {s.phase === "intro" && (
              <>
                <h2>{g.name}</h2>
                <p className="instructions">{g.help}</p>
                {g.team &&
                  [0, 1].map((i) => (
                    <p key={i}>
                      <b>{i ? "Coral" : "Menta"}</b>　
                      {s.players
                        .filter((q) => q.team === i)
                        .map((q) => q.name)
                        .join(" + ")}
                    </p>
                  ))}
                {role === "host" && <Preview initial={s} />}
                <Demo id={g.id} />
              </>
            )}
            {s.phase === "play" &&
              (role === "host" ? (
                <>
                  <h2>{g.name}</h2>
                  <Stage s={s} />
                  <div className="scorestrip">
                    {s.field!.actors.map((a) => {
                      const q = s.players.find((p) => p.id === a.id)!;
                      return (
                        <b key={a.id} style={{ borderColor: tint[q.seat] }}>
                          {q.name} {a.s}
                        </b>
                      );
                    })}
                  </div>
                </>
              ) : (
                p && (
                  <>
                    {g.team && <small>Equipo {teamName(p)}</small>}
                    <Controls
                      s={s}
                      p={p}
                      send={(d) => socket.emit("input", d)}
                      view={view}
                    />
                  </>
                )
              ))}
            {s.phase === "result" && (
              <>
                <h2>Resultado de la ronda</h2>
                <Ranks s={s} />
              </>
            )}
          </section>
        )}
        {entry && s?.phase === "podium" && (
          <section className="card podium">
            <small>★　Podio final　★</small>
            <h2>
              {s.players
                .filter((q) => s.champions.includes(q.id))
                .map((q) => q.name)
                .join(" y ")}{" "}
              gana{s.champions.length > 1 ? "n" : ""}
            </h2>
            {s.players
              .filter((q) => s.champions.includes(q.id))
              .map((q) => (
                <Portrait key={q.id} skin={q.skin} size={104} happy />
              ))}
            <Ranks s={s} />
            {role === "host" && (
              <button className="primary" onClick={() => socket.emit("again")}>
                Jugar la revancha →
              </button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
function Demo({ id }: { id: string }) {
  const g = games.find((g) => g.id === id)!;
  const icons: Record<string, string> = {
    move: "◀　●　▶",
    action: "←　→　◎",
    pair: "●　　 ▲",
    pick: "①　②　③",
    view: "◎　→　▣",
    rub: "✦　↔　✦",
    face: "●　→　◌",
    trace: "●　⋯　☆",
  };
  return (
    <div className="demo" aria-label="Ejemplo de control">
      <b>{icons[g.controls]}</b>
      <span>
        {
          {
            move: "Desliza el mando",
            action: "Mueve y pulsa",
            pair: "Toca un botón",
            pick: "Elige una válvula",
            view: "Encuadra y fotografía",
            rub: "Frota la superficie",
            face: "Arrastra los rasgos",
            trace: "Sigue el contorno",
          }[g.controls]
        }
      </span>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
