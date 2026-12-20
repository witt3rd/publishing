import { createCanvas } from "@napi-rs/canvas";
import { once } from "node:events";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  direct,
  reframe,
  sequence,
} from "../../src/publishing/theme/director.mjs";

const W = 1920,
  H = 1080,
  paper = "#f3edda",
  ink = "#101727",
  orange = "#ff6739",
  blue = "#153fc3",
  ice = "#a6d9ff";
const rad = Math.PI / 180,
  n = 12,
  pitch = 360 / n,
  speed = 100,
  slow = 4,
  fast = 10;
const smooth = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x));
const xy = (deg, r) => [Math.sin(deg * rad) * r, -Math.cos(deg * rad) * r];
export function model(t) {
  return {
    angle: t * speed,
    tip: (i, r = 263) => xy(t * speed + i * pitch, r),
  };
}
export function sample(t, hz) {
  const step = speed / hz;
  return {
    time: Math.floor(t * hz) / hz,
    step,
    apparent: step - Math.round(step / pitch) * pitch,
  };
}
const slowStep = sample(0, slow);
function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function label(
  c,
  str,
  x,
  y,
  size,
  color = paper,
  face = "Noto Sans Mono",
  align = "left",
) {
  c.font = `${size}px "${face}"`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = color;
  c.fillText(str, x, y);
}
function line(c, a, b, col, w = 2) {
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke();
}
function disk(c, x, y, r, col) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fillStyle = col;
  c.fill();
}
function ring(c, r, w, col) {
  c.beginPath();
  c.arc(0, 0, r, 0, 2 * Math.PI);
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke();
}
function metal(c, r) {
  const grad = c.createLinearGradient(-r, -r, r, r);
  [
    "#25324a",
    "#faf6dd",
    "#6a889b",
    "#172432",
    "#e0eaf0",
    "#39516e",
    "#d8cba9",
  ].forEach((v, i) => grad.addColorStop(i / 6, v));
  return grad;
}
function wheel(c, state, marks = []) {
  const steel = metal(c, 340);
  disk(c, 0, 11, 335, "#040e1c");
  disk(c, 0, 0, 331, steel);
  disk(c, 0, 0, 325, "#23304b");
  ring(c, 314, 14, steel);
  ring(c, 302, 2, paper);
  disk(c, 0, 0, 296, "#080f1f");
  for (let j = 0; j < n; j++) {
    const a = state.angle + j * pitch;
    c.beginPath();
    for (const [k, r] of [
      [-12, 53],
      [-2, 298],
      [2, 298],
      [12, 53],
    ])
      c.lineTo(...xy(a + k, r));
    c.closePath();
    c.fillStyle = steel;
    c.fill();
    line(c, xy(a - 10, 55), xy(a - 1.7, 295), "#e4f4ff", 1.7);
    line(c, xy(a + 6, 55), xy(a + 1, 295), "#0f2340", 4);
    disk(c, ...state.tip(j, 284), 5, "#131f35");
  }
  for (const [i, col] of marks) {
    line(c, state.tip(i, 62), state.tip(i, 279), col, 17);
    disk(c, ...state.tip(i), 16, col);
  }
  disk(c, 0, 0, 76, metal(c, 66));
  disk(c, 0, 0, 62, ink);
  disk(c, 0, 0, 54, metal(c, 44));
  for (let r = 21; r < 50; r += 4) ring(c, r, 0.7, "#0b122688");
  disk(c, 0, 0, 18, ink);
  ring(c, 16, 2, paper);
}
function base(c, section, title, bg = ink) {
  rect(c, 0, 0, W, H, bg);
  const fg = bg === paper ? ink : paper;
  label(c, section, 93, 87, 26, bg === paper ? blue : ice);
  label(
    c,
    "FIELD STUDIES    /    02",
    1827,
    87,
    24,
    fg,
    "Noto Sans Mono",
    "right",
  );
  line(c, [93, 143], [1827, 143], bg === paper ? "#aaa897" : "#47516a");
  label(c, title, 90, 240, 66, fg, "Noto Serif");
}
function machine(c, { t, state, seconds }) {
  const sampled = t >= 5,
    zoom = smooth(t / 3.8),
    size = 2000 - 1120 * zoom;
  rect(c, 0, 0, W, H, ink);
  const center = 1170 + 145 * zoom;
  c.save();
  c.translate(center, 540);
  c.scale(size / 760, size / 760);
  for (let k = 0; k < 120; k++)
    line(
      c,
      xy(k * 3, 347),
      xy(k * 3, k % 10 ? 354 : 370),
      k % 10 ? "#546583" : orange,
      k % 10 ? 1 : 4,
    );
  wheel(c, state);
  c.restore();
  const scrim = c.createLinearGradient(0, 0, 925, 0);
  scrim.addColorStop(0, ink);
  scrim.addColorStop(0.55, ink);
  scrim.addColorStop(1, "#10172700");
  rect(c, 0, 0, 925, H, scrim);
  label(c, "FIELD STUDIES    /    02", 95, 103, 26, ice);
  label(
    c,
    sampled ? "Same wheel." : "The backward",
    89,
    379,
    89,
    paper,
    "Noto Serif",
  );
  label(c, sampled ? "Backwards?" : "wheel.", 89, 496, 89, paper, "Noto Serif");
  label(c, `${n} spokes    /    ${speed}° per second`, 95, 654, 31, ice);
  rect(c, 95, 800, 540, 2, "#5d6780");
  label(
    c,
    sampled ? `${slow} exposures per second` : "Clockwise rotation",
    95,
    866,
    33,
    orange,
  );
  if (sampled) rect(c, 95, 797, 540 * (t - seconds) * slow, 8, orange);
}
function strip(c, { local, sample: read }) {
  base(c, "01    /    CONTACT SHEET", "Which spoke did you follow?", paper);
  const times = [0, 1, 2].map((i) => i / slow),
    mark = smooth((local - 1.2) / 0.7);
  sequence(
    c,
    [90, 350, 1740, 530],
    times,
    () => [0, 0, 724],
    (g, t, i) => {
      rect(g, -400, -400, 800, 800, blue);
      wheel(g, read(t));
      g.globalAlpha = mark;
      disk(g, ...read(t).tip(0), 23, orange);
    },
    24,
  );
  times.forEach((t, i) =>
    label(
      c,
      `+${Math.round(t * 1000)} ms`,
      370 + 588 * i,
      937,
      29,
      ink,
      "Noto Sans Mono",
      "center",
    ),
  );
}
function detail(c, { local, sample: read }) {
  base(c, "02    /    ONE EXPOSURE LATER", "Two different ways to match.");
  const u = smooth((local - 0.6) / 2.3),
    s = read(u / slow);
  const project = reframe(c, [80, 320, 1120, 680], [42, -239, 375], (g) => {
    wheel(g, s, [
      [0, orange],
      [-1, ice],
    ]);
    g.setLineDash([3, 4]);
    line(g, [0, -335], [0, -98], paper, 1.2);
  });
  for (const [j, color, word, y] of [
    [0, orange, "Same spoke", 437],
    [-1, ice, "Adjacent spoke", 706],
  ]) {
    const p = project(s.tip(j));
    disk(c, ...p, 10, ink);
    line(c, [1260, y - 60], [1320, y - 60], color, 6);
    label(c, word, 1260, y, 35, color);
    const a = s.angle + j * pitch;
    label(
      c,
      `${a > 0 ? "+" : ""}${Math.round(a)}°`,
      1254,
      y + 97,
      77,
      paper,
      "Noto Serif",
    );
    if (j === -1) {
      c.save();
      c.globalAlpha = smooth((local - 2.85) / 0.5);
      label(c, "Nearest to the old position", 1258, 933, 30, ice);
      c.restore();
    }
  }
}
function ruler(c, { local }) {
  base(
    c,
    "03    /    THE ALIAS",
    "A whole spoke spacing goes unnoticed.",
    paper,
  );
  const X = (a) => 500 + a * 41;
  label(c, `Turn: ${speed}°/s ÷ ${slow} fps = ${slowStep.step}°`, 110, 337, 32, ink);
  label(c, `Spacing: 360° ÷ ${n} spokes = ${pitch}°`, 1810, 337, 32, blue, 'Noto Sans Mono', 'right');
  for (let i = -8; i <= 30; i++) {
    const x = X(i);
    line(c, [x, 525], [x, 525 + (i % 5 ? 14 : 31)], ink, 2);
    if (i % 5 === 0)
      label(c, i + "°", x, 600, 25, ink, "Noto Sans Mono", "center");
  }
  line(c, [X(-8), 525], [X(30), 525], ink);
  const a = slowStep.step,
    b = slowStep.apparent;
  const x = X(a * smooth(local / 1.2));
  line(c, [X(0), 480], [x, 480], orange, 9);
  disk(c, x, 480, 16, orange);
  const z = X(a + (b - a) * smooth((local - 1.4) / 1.5));
  line(c, [x, 394], [z, 394], blue, 6);
  disk(c, z, 394, 14, blue);
  c.save();
  c.globalAlpha = smooth((local - 2.4) / 0.8);
  label(
    c,
    `${a}°  −  ${pitch}°  =  ${b}°`,
    960,
    784,
    99,
    ink,
    "Noto Serif",
    "center",
  );
  label(
    c,
    "APPARENT TURN PER EXPOSURE",
    960,
    933,
    27,
    blue,
    "Noto Sans Mono",
    "center",
  );
  c.restore();
}
function compare(c, { local, sample: read }) {
  base(
    c,
    "04    /    CHANGE ONLY THE CAMERA",
    "One speed. Opposite directions.",
    blue,
  );
  const samples = [slow, fast].map((hz) => sample(local, hz));
  sequence(
    c,
    [90, 321, 1740, 557],
    samples.map((s) => s.time),
    () => [0, 0, 1080],
    (g, t) => {
      g.scale(0.96, 0.96);
      wheel(g, read(t));
    },
  );
  samples.forEach(({ apparent }, i) => {
    const x = 525 + i * 870,
      sign = Math.sign(apparent),
      y = 600;
    label(
      c,
      `${[slow, fast][i]} fps    /    ${apparent > 0 ? "+" : ""}${apparent}° per frame`,
      x,
      944,
      32,
      paper,
      "Noto Sans Mono",
      "center",
    );
    c.save();
    c.globalAlpha = smooth((local - 2.2) / 0.65);
    c.translate(x, y);
    c.scale(sign, 1);
    c.beginPath();
    c.arc(0, 0, 305, -2.21, -0.93);
    c.lineWidth = 5;
    c.strokeStyle = paper;
    c.stroke();
    line(c, xy(36.7, 305), xy(31, 321), paper, 5);
    line(c, xy(36.7, 305), xy(31, 289), paper, 5);
    c.restore();
  });
}
export const film = direct({
  duration: 30,
  model,
  shots: [
    { id: "establish", at: 0, draw: machine },
    { id: "sample", at: 5, time: (t) => sample(t, slow).time, draw: machine },
    { id: "exposures", at: 10, draw: strip },
    { id: "macro", at: 14, draw: detail },
    { id: "angle", at: 19, draw: ruler },
    { id: "test", at: 24, draw: compare },
  ],
});
export function events() {
  const result = [];
  let last;
  for (let i = 0; i < film.duration * 30; i++) {
    const t = i / 30,
      f = film.frame(t);
    if (last?.id !== f.id) result.push([t, "cut"]);
    if (f.id === "sample" && f.seconds !== last.seconds)
      result.push([t, "slow"]);
    if (f.id === "test")
      for (const [hz, id] of [
        [slow, "slow"],
        [fast, "fast"],
      ]) {
        if (
          last.id !== f.id ||
          sample(last.local, hz).time !== sample(f.local, hz).time
        )
          result.push([t, id]);
      }
    last = f;
  }
  return { duration: film.duration, result };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const canvas = createCanvas(W, H),
    c = canvas.getContext("2d");
  if (process.argv[2] === "film") {
    for (let i = 0; i < film.duration * 30; i++) {
      film.paint(c, i / 30);
      if (!process.stdout.write(canvas.data()))
        await once(process.stdout, "drain");
    }
  } else
    for (const t of process.argv.slice(2)) {
      film.paint(c, +t);
      writeFileSync(`frame-${t}.png`, canvas.toBuffer("image/png"));
    }
}
