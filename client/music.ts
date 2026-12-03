type Score = [number, number, OscillatorType, number[]];
// Tempo, tonic, voice and two-bar motifs for each attraction.
const scores: Record<string, Score> = {
  curtain: [112, 57, "triangle", [0, 3, 7, 10, 7, -1, 5, 3]],
  flags: [128, 60, "square", [7, -1, 7, 0, 5, -1, 2, 7]],
  escape: [123, 50, "sawtooth", [0, 7, 3, 10, 2, 5, 7, -1]],
  tiles: [132, 57, "square", [0, 12, 7, 3, 10, 5, 7, 2]],
  soda: [96, 55, "triangle", [0, -1, 1, -1, 7, 6, 3, -1]],
  cover: [116, 62, "sine", [7, 9, 12, -1, 7, 4, 2, 4]],
  feast: [122, 60, "triangle", [4, 7, 9, 7, 2, 4, 0, -1]],
  tops: [138, 52, "sawtooth", [0, 3, 7, 12, 10, 7, 3, 2]],
  bulbs: [136, 54, "square", [12, -1, 10, 7, 5, 3, 2, 0]],
  face: [91, 65, "sine", [4, 2, 0, 7, 4, -1, 9, 7]],
  camera: [102, 52, "triangle", [0, -1, 3, 2, -1, 7, 6, 3]],
  shake: [145, 59, "square", [0, 4, 7, 9, 7, 11, 9, 7]],
  parade: [124, 58, "triangle", [0, 0, 4, 7, 9, -1, 7, 4]],
  wash: [108, 62, "sine", [0, 7, 9, 12, 4, 2, 7, -1]],
  ice: [104, 64, "triangle", [12, 9, 7, 4, 5, 2, 0, 4]],
  leap: [130, 60, "sine", [0, 2, 4, 7, 9, 12, 14, 7]],
  stamp: [134, 53, "square", [0, 7, 0, 3, 5, 10, 7, 3]],
  cut: [97, 57, "triangle", [0, 4, 7, -1, 9, 7, 2, 4]],
  stilts: [115, 55, "sawtooth", [0, -1, 7, 3, 10, 7, 5, 3]],
  cases: [126, 58, "triangle", [12, 7, 3, 0, 2, 5, 3, -1]],
};
export function soundtrack(ctx: AudioContext, id: string) {
  const [bpm, root, voice, motif] = scores[id];
  const bus = ctx.createGain();
  bus.gain.value = 0.38;
  bus.connect(ctx.destination);
  const eighth = 30 / bpm;
  let next = ctx.currentTime + 0.035,
    step = 0;
  function note(
    pitch: number,
    type: OscillatorType,
    at: number,
    duration: number,
    level: number,
  ) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(at);
    osc.stop(at + duration + 0.015);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
  function schedule() {
    if (ctx.state !== "running") return;
    next = Math.max(next, ctx.currentTime + 0.008);
    while (next < ctx.currentTime + 0.16) {
      const chord = [0, 5, 7, 0][Math.floor(step / 8) % 4],
        melody = motif[step % 8];
      if (melody >= 0)
        note(
          root + chord + melody,
          voice,
          next,
          eighth * 0.85,
          voice === "sawtooth" || voice === "square" ? 0.065 : 0.13,
        );
      if (step % 2 === 0)
        note(
          root - 24 + chord + (step % 4 ? 7 : 0),
          "triangle",
          next,
          eighth * 1.5,
          0.18,
        );
      if (step % 4 === 2) note(root + 24, "sine", next, 0.045, 0.08);
      step++;
      next += eighth;
    }
  }
  schedule();
  const timer = setInterval(schedule, 65);
  return () => {
    clearInterval(timer);
    bus.disconnect();
  };
}
