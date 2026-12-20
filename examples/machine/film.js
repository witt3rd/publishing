import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { orbit, cinema, beat } from "../../src/publishing/theme/cinema.js";
import { pose, duration, mm } from "./model.mjs";

const brass = 0xeaa041,
  vermilion = 0xd8361e,
  navy = 0x163451,
  iron = 0x415568,
  bright = 0xbfc9c8,
  dark = 0x091722;
const guides = new T.Group(),
  base = new T.Group(),
  rotor = new T.Group(),
  pin = new T.Group(),
  yoke = new T.Group(),
  cover = new T.Group();
function mesh(parent, geometry, color, x, y, z) {
  const m = new T.Mesh(
    geometry,
    new T.MeshPhongMaterial({ color, shininess: 48, specular: 0x606769 }),
  );
  parent.add(m);
  m.position.set(x, y, z);
  return m;
}
function box(p, c, x, y, z, w, h, d, r = 0.035) {
  return mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
}
function cyl(p, c, x, y, z, r, d, axial = false) {
  const o = mesh(p, new T.CylinderGeometry(r, r, d, 96), c, x, y, z);
  if (axial) o.rotation.z = Math.PI / 2;
  else o.rotation.x = Math.PI / 2;
  return o;
}
function rim(p, c, x, y, z, r, s) {
  return mesh(p, new T.TorusGeometry(r, s, 12, 112), c, x, y, z);
}
function screw(p, x, y, z) {
  cyl(p, bright, x, y, z, 0.102, 0.07);
  box(p, dark, x, y, z + 0.036, 0.13, 0.024, 0.008, 0.001).rotation.z = 0.72;
}
function setup({ scene, renderer }) {
  renderer.setClearColor(0x081723);
  scene.add(
    guides,
    base,
    rotor,
    pin,
    yoke,
    cover,
    new T.HemisphereLight(0xfff5e6, 0xb0c2da, 1.32),
  );
  for (const [color, intensity, x, y, z] of [
    [0xffecd6, 2.2, -4, 6, 4],
    [0xb0d9ff, 1.65, 4, 1, 2],
    [0xffc58a, 3, -1, 4, -4],
  ]) {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  }
  box(base, iron, 0, 0, -0.53, 6.55, 4.25, 0.42, 0.19);
  box(base, navy, 0, 0, -0.31, 6.38, 4.09, 0.14, 0.14);
  cyl(base, dark, 0, 0, -0.17, 1.93, 0.14);
  cyl(base, bright, 0, 0, 0, 0.31, 0.6);
  for (const sign of [-1, 1]) {
    const x = sign * 2.77;
    box(guides, iron, x, 0, 0.15, 0.78, 1.68, 0.94, 0.1);
    box(guides, bright, x, 0, 0.59, 0.8, 1.34, 0.54, 0.1);
    for (const side of [-1, 1]) {
      screw(guides, x, side * 0.48, 0.87);
      screw(base, x, side * 1.73, -0.2);
      cyl(guides, brass, x + side * 0.42, 0, 0.52, 0.32, 0.1, true);
    }
  }
  cyl(rotor, iron, 0, 0, 0.07, 1.84, 0.26);
  cyl(rotor, navy, 0, 0, 0.19, 1.73, 0.09);
  rim(rotor, bright, 0, 0, 0.198, 1.77, 0.041);
  for (let k = 0; k < 60; k++) {
    const a = (k * Math.PI) / 30;
    box(
      rotor,
      k % 5 ? bright : brass,
      1.61 * Math.cos(a),
      1.61 * Math.sin(a),
      0.243,
      k % 5 ? 0.063 : 0.14,
      0.019,
      0.008,
      0.002,
    ).rotation.z = a;
    if (k % 10 === 5) {
      const x = 1.13 * Math.cos(a),
        y = 1.13 * Math.sin(a);
      cyl(rotor, dark, x, y, 0.238, 0.23, 0.015);
      rim(rotor, iron, x, y, 0.246, 0.23, 0.024);
    }
  }
  cyl(rotor, bright, 0, 0, 0.255, 0.32, 0.045);
  cyl(rotor, iron, 0, 0, 0.282, 0.245, 0.023);
  screw(rotor, 0, 0, 0.302);
  box(rotor, dark, 0.9, 0, 0.241, 1.12, 0.34, 0.014);
  for (const s of [-1, 1])
    box(rotor, bright, 0.9, s * 0.195, 0.25, 1.13, 0.055, 0.038);
  cyl(pin, brass, 0, 0, 0.55, 0.195, 0.61);
  cyl(pin, brass, 0, 0, 0.85, 0.285, 0.09);
  rim(pin, bright, 0, 0, 0.89, 0.239, 0.014);
  screw(pin, 0, 0, 0.92);
  for (const s of [-1, 1]) {
    cyl(yoke, bright, s * 2.48, 0, 0.52, 0.185, 4.25, true);
    cyl(yoke, iron, s * 4.58, 0, 0.52, 0.275, 0.21, true);
    box(yoke, vermilion, s * 0.36, 0, 0.52, 0.32, 3.13, 0.37, 0.047);
    box(yoke, brass, s * 0.218, 0, 0.52, 0.04, 2.84, 0.38, 0.012);
    box(yoke, vermilion, 0, s * 1.58, 0.52, 1.038, 0.35, 0.37, 0.061);
  }
  box(cover, iron, 0, 0, 1.1, 4.2, 4.0, 0.2, 0.15);
  box(cover, navy, 0, 0, 1.19, 4.04, 3.87, 0.16, 0.14);
  for (const x of [-1.8, 1.8])
    for (const y of [-1.7, 1.7]) screw(cover, x, y, 1.31);
  for (let i = -4; i <= 4; i++)
    box(cover, dark, 0, i * 0.2, 1.28, 2.32, 0.083, 0.04);
}
// Art direction lives here, not in the camera library. Match the projected pin
// center before changing from solid parts to drafting lines.
const track = [
  [0, 12, -28, 10.5, 0.3, 0, 0.45],
  [5, 9, -16, 10, 0, 0, 0.35],
  [8, 11, -28, 10.9, 0, 0, 0.35],
  [11, 16, -59, 12.6, 0, 0, 0.4],
  [13, 16, -59, 12.6, 0, 0, 0.4],
  [16, 0, 0, 10, 0, 0, 0.9],
  [30, 0, 0, 10, 0, 0, 0.9],
  [34, 12, -28, 10.5, 0.3, 0, 0.45],
  [36, 12, -28, 10.5, 0.3, 0, 0.45],
];
const ivory = "#fff1d3",
  yellow = "#ffc45c",
  coral = "#ff6048",
  teal = "#85d8d1",
  bg = "#081723";
function paint({ ink: g, project, camera, t }) {
  const { theta, r, x, y, open, spread, stroke } = pose(t);
  orbit(camera, track, t);
  rotor.rotation.z = theta;
  rotor.position.z = -1.45 * spread;
  base.position.z = -3 * spread;
  pin.position.set(x, y, 0.15 * spread);
  yoke.position.set(x, 0, 2.45 * spread);
  guides.position.z = yoke.position.z;
  cover.position.set(0, open * 8, 1.45 * Math.sin(open * Math.PI));
  cover.visible = open < 1;
  const label = (s, u, v, size, c = ivory, font = "Mono", align = "left") => {
    g.font = `${size}px ${font}`;
    g.fillStyle = c;
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillText(s, u, v);
  };
  function line(a, b, c, w = 2) {
    g.beginPath();
    g.moveTo(...a);
    g.lineTo(...b);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function dot(p, r, c) {
    g.beginPath();
    g.arc(...p, r, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
  }
  const target = project(x, y, 0.956 + pin.position.z);
  const draft = beat(t, 16, 17) * (1 - beat(t, 29, 30));
  if (draft > 0) {
    const [u, v] = project(0, 0, 0.956),
      scale = project(1, 0, 0.956)[0] - u;
    g.save();
    g.globalAlpha = draft;
    g.fillStyle = bg;
    g.fillRect(0, 0, 1920, 1080);
    for (let i = -10; i <= 10; i++)
      line(
        [u + (i * scale) / 2, 190],
        [u + (i * scale) / 2, 892],
        "#173240",
        1,
      );
    for (let i = -4; i <= 4; i++)
      line(
        [132, v + (i * scale) / 2],
        [1788, v + (i * scale) / 2],
        "#173240",
        1,
      );
    line([132, v], [1788, v], teal, 3);
    g.beginPath();
    g.arc(u, v, r * scale, 0, Math.PI * 2);
    g.strokeStyle = yellow;
    g.lineWidth = 3;
    g.setLineDash([8, 8]);
    g.stroke();
    g.setLineDash([]);
    line([u, v], target, yellow, 10);
    dot([u, v], 11, ivory);
    const X = target[0];
    g.beginPath();
    g.roundRect(X - 36, v - 245, 72, 490, 34);
    g.strokeStyle = coral;
    g.lineWidth = 9;
    g.stroke();
    line([X + 36, v], [X + 510, v], coral, 15);
    dot(target, 27, yellow);
    dot(target, 10, bg);
    const left = u - r * scale,
      right = u + r * scale;
    for (const edge of [left, right]) line([edge, 813], [edge, 851], ivory, 3);
    line([left, 832], [right, 832], ivory, 3);
    dot([X, 832], 9, coral);
    label(
      `STROKE   ${stroke.toFixed(1)} mm`,
      960,
      894,
      29,
      ivory,
      "Mono",
      "center",
    );
    label("CRANK RADIUS", 150, 357, 25, yellow);
    label(`${(r * mm).toFixed(1)} mm`, 144, 432, 55, ivory, "Serif");
    label("SLIDER POSITION", 150, 611, 25, coral);
    label(`${Number((x * mm).toFixed(1))} mm`, 144, 687, 55, ivory, "Serif");
    label("x = r cos θ", 1490, 360, 44, teal, "Serif");
    g.restore();
  }
  function call(name, point, tx, ty, color) {
    const right = tx > 960;
    const end = [tx, ty + 24];
    line(point, [tx + (right ? -75 : 75), end[1]], color);
    line([tx + (right ? -75 : 75), end[1]], end, color);
    dot(point, 6, color);
    label(name, tx, ty, 28, color, "Mono", right ? "right" : "left");
  }
  if (t >= 5 && t < 8) call("PIN", target, 1750, 260, yellow);
  if (t >= 10.45 && t < 13.45) {
    call(
      "CRANK",
      project(-1.25, 0.77, rotor.position.z + 0.25),
      174,
      248,
      teal,
    );
    call("PIN", target, 810, 198, yellow);
    call(
      "YOKE",
      project(x + 0.36, 1.21, 0.696 + yoke.position.z),
      1740,
      274,
      coral,
    );
  }
  const parts = [
    [0, "Inside a machine", "A rotating shaft. A sliding rod."],
    [3.4, "Under the cover", "The pin travels in a circle."],
    [8, "The Scotch yoke", "Crank, pin and sliding yoke."],
    [13.5, "Follow the pin", "The slot allows vertical motion."],
    [
      17,
      "Only the horizontal motion moves the rod.",
      "One turn gives one complete stroke cycle.",
    ],
    [24, "Move the pin inward.", "What happens to the stroke?"],
    [
      27,
      "Half the radius. Half the travel.",
      "The pin still takes four seconds to go around.",
    ],
    [
      30,
      "Back together",
      "The same rotation now moves the rod only " + pose(30).stroke + " mm.",
    ],
  ];
  const [, heading, caption] = parts.findLast(([at]) => at <= t);
  label(heading, 78, 90, 54, ivory, "Serif");
  label("FIELD STUDIES   /   03", 1842, 90, 24, teal, "Mono", "right");
  g.fillStyle = bg;
  g.fillRect(0, 957, 1920, 123);
  label(caption, 960, 1007, 32, ivory, "Mono", "center");
}
const { renderAt } = cinema(
  T,
  document.querySelector("canvas"),
  document.querySelector("#ink"),
  { duration, setup, paint },
);
window.ready = Promise.all(
  ["Mono", "Serif"].map((f) => document.fonts.load("24px " + f)),
).then(() => {
  window.seekFilm = renderAt;
  renderAt(0);
  if (!location.search) {
    const start = performance.now();
    function frame(now) {
      renderAt(((now - start) / 1000) % duration);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
});
