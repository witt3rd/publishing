import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
const js=(await build({entryPoints:['film.js'],bundle:true,minify:true,write:false,legalComments:'inline'})).outputFiles[0].text;
const font=(name,file)=>`@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFileSync('../../src/publishing/theme/fonts/'+file+'-Regular.woff2','base64')})}`;
writeFileSync('film.html',`<!doctype html><meta charset="utf-8"><title>Field studies / Interference</title><style>
${font('Serif','NotoSerif')}${font('Mono','NotoSansMono')}
body{margin:0;background:#041019}canvas{position:absolute;inset:0;margin:auto;width:min(100vw,177.77778vh);height:auto}</style>
<canvas width="1920" height="1080"></canvas><canvas id="ink"></canvas><script>${js}</script>
<!-- ${readFileSync('node_modules/three/LICENSE','utf8')} -->`);
