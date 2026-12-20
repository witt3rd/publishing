// Run from the study folder, with that study's pinned esbuild and Three.js.
import {readFileSync, writeFileSync} from 'node:fs';

export async function bundle(build, title) {
  const result = await build({entryPoints:['film.js'],bundle:true,minify:true,write:false,legalComments:'inline'});
  const fonts = '../../src/publishing/theme/fonts/';
  const font = (name,file) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFileSync(fonts+file+'-Regular.woff2','base64')})}`;
  writeFileSync('film.html',`<!doctype html><meta charset="utf-8"><title>Field studies / ${title}</title><style>
${font('Serif','NotoSerif')}${font('Mono','NotoSansMono')}
body{margin:0;background:#041019}canvas{position:absolute;inset:0;margin:auto;width:min(100vw,177.77778vh);height:auto}</style>
<canvas width="1920" height="1080"></canvas><canvas id="ink"></canvas><script>${result.outputFiles[0].text}</script>
<!-- ${readFileSync('node_modules/three/LICENSE','utf8')} -->
<!-- ${readFileSync(fonts+'OFL.txt','utf8')} -->`);
}
