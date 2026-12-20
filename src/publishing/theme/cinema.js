// Peer dependency: pass the production's own THREE namespace (tested on r170).
export function beat(t, a, b) {
  if (!(b > a)) throw Error('A beat needs increasing times');
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * u * (10 + u * (6 * u - 15));
}

// Interpolate a camera track in seconds. Distance is logarithmic for long dives.
// Each key is [time, elevation degrees, azimuth degrees, distance, x, y, z].
export function orbit(camera, keys, t) {
  const i = keys.findIndex(k => k[0] > t);
  const k = i < 0 ? keys.length : i;
  const a = keys[Math.max(0, k - 1)], b = keys[Math.min(keys.length - 1, k)];
  const u = a === b ? 0 : beat(t, a[0], b[0]);
  const [, el, az, , x, y, z] = a.map((v, j) => v + (b[j] - v) * u);
  const d = a[3] * Math.pow(b[3] / a[3], u);
  const pitch = el * Math.PI / 180, yaw = az * Math.PI / 180;
  camera.position.set(x + d * Math.cos(pitch) * Math.sin(yaw), y + d * Math.sin(pitch),
                      z + d * Math.cos(pitch) * Math.cos(yaw));
  camera.lookAt(x, y, z);
  camera.updateMatrixWorld();
}

// A dedicated WebGL surface and a separate typographic plane. Never request
// a 2D context on the GPU canvas. Paint is synchronous and can seek backwards.
export function cinema(THREE, canvas, overlay, {duration, setup, paint}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, preserveDrawingBuffer:true});
  const {width:w, height:h} = canvas;
  overlay.width = w; overlay.height = h;
  const ink = overlay.getContext('2d');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(39, w / h, .05, 100);
  const project = (x, y, z) => {
    const p = new THREE.Vector3(x, y, z).project(camera);
    return [(1+p.x)*w/2, (1-p.y)*h/2];
  };
  const state = {scene, camera, renderer, ink, project, w, h};
  setup(state);
  function renderAt(seconds) {
    const t = Math.max(0, Math.min(duration, seconds));
    ink.reset();
    paint({...state, t});
    renderer.render(scene, camera);
  }
  // Standalone renderers drive renderAt directly. In HyperFrames, stage.js
  // owns the clock: mount({canvas:null, duration, paint:({t})=>renderAt(t)}).
  renderAt(0);
  return {renderAt, dispose() { renderer.dispose(); }};
}
