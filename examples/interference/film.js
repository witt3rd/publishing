import * as THREE from 'three';
import {cinema, orbit, beat} from '../../src/publishing/theme/cinema.js';

// Treatment: follow a disturbance, discover its twin, then invert one driver.
// Identical radial profiles, so every point equidistant from the drivers has
// exactly zero displacement at phase pi. Ideal prescribed waves, not fluid CFD.
const duration=18, D=1.65, gold='#ffc881', ivory='#fff8e8';
const uniforms={clock:{value:0}, mixB:{value:0}, phase:{value:0}, d:{value:D}};
const field=`
uniform float clock, mixB, phase, d;
varying vec3 world;
float ring(float r,float offset){return .21*sin(7.8*r-clock+offset)/(1.+.25*r);}
float surface(vec2 p){return ring(length(p+vec2(d,0)),0.) + mixB*ring(length(p-vec2(d,0)),phase);}`;
function setup({scene,renderer}){
  renderer.setClearColor(0x07141c);
  const material=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,
    vertexShader:field+`
    void main(){world=vec3(position.x,surface(position.xy),position.y);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:field+`
    // Analytic derivative of ring(): a planar triangle's normal would turn
    // the specular highlights into little mirrors, even on a dense mesh.
    vec2 slope(vec2 p,float offset){
      float radius=length(p), a=7.8*radius-clock+offset, k=1.+.25*radius;
      return .21*(7.8*cos(a)-.25*sin(a)/k)/k*p/max(radius,.0001);
    }
    void main(){
      vec2 grad=slope(world.xz+vec2(d,0.),0.) + mixB*slope(world.xz-vec2(d,0.),phase);
      vec3 n=normalize(vec3(-grad.x,1.,-grad.y));
      float height=surface(world.xz);
      vec3 v=normalize(cameraPosition-world), r=reflect(-v,n);
      float f=pow(1.-max(dot(v,n),0.),3.);
      vec3 col=mix(vec3(.012,.056,.083),vec3(.065,.41,.43),.5+.5*n.z);
      col+=vec3(.12,.26,.31)*f;
      col+=vec3(.94,.51,.18)*pow(max(0.,dot(r,normalize(vec3(.36,.31,-.75)))),12.);
      col+=vec3(.59,.86,.92)*pow(max(0.,dot(r,normalize(vec3(-.7,.53,.55)))),20.);
      col+=vec3(.15,.28,.28)*smoothstep(.06,.28,height);
      float contour=abs(fract(height*10.+.5)-.5);
      col+=vec3(.2,.46,.45)*.37*(1.-smoothstep(0.,.075+fwidth(height)*6.,contour));
      col=mix(col,vec3(.023,.062,.09),smoothstep(2.4,7.,length(world.xz)));
      gl_FragColor=vec4(col,1.);}`});
  const grid=new THREE.PlaneGeometry(19,15,760,600);
  scene.add(new THREE.Mesh(grid,material));
}
const track=[[0,22,-32,6.4,-2,0,0],[6,49,-14,8.7,-1.4,0,0],[14,86,0,9.6,-1.6,0,0],[18,89,0,8.9,-1.6,0,0]];
function paint({t,camera,ink:g,project,w,h}){
  orbit(camera,track,t);
  const b=beat(t,4,5.6), phase=Math.PI*beat(t,9.4,12.6);
  const clock=4.2*t;
  uniforms.clock.value=clock; uniforms.mixB.value=b; uniforms.phase.value=phase;
  const fade=beat(t,12.4,13.6);
  const scrim=g.createLinearGradient(0,0,w,0);
  scrim.addColorStop(0,'#041019');scrim.addColorStop(.26,'#041019f5');scrim.addColorStop(.57,'#04101900');
  g.fillStyle=scrim;g.fillRect(0,0,w,h);
  g.scale(w/1280,h/720);
  function text(s,x,y,size,color=ivory,font='Mono'){
    g.fillStyle=color;g.font=`${size}px ${font}`;g.fillText(s,x,y);
  }
  const scene=t<4.6?0:t<9.4?1:t<12.8?2:3;
  text('FIELD STUDIES     /     01',60,70,14,gold);
  const [l1,l2,detail]=[['A single','source.','A   /   radial wave'],['Two waves','in step.','A + B   /   reinforcement at center'],['Shift one','by half a turn.','B   /   phase shift'],['A line of','stillness.','Equal distance. Opposite motion.']][scene];
  g.save();const at=[0,4.6,9.4,12.8,18];
  const reveal=beat(t,at[scene],at[scene]+.55);
  g.globalAlpha=reveal*(1-beat(t,at[scene+1]-.36,at[scene+1]));
  g.translate(0,18*(1-reveal));text(l1,55,226,55,ivory,'Serif');text(l2,55,294,55,ivory,'Serif');
  text(detail,60,353,15,gold);g.restore();
  // Scope: physical displacements on the perpendicular bisector, not an unrelated animation.
  const signal=(u,p)=>.21*Math.sin(7.8*D-4.2*u+p)/(1+.25*D);
  text('MIDPOINT    /    DISPLACEMENT',60,452,13,'#a6c7c6');
  for(let j=0;j<3;j++){
    g.globalAlpha=j===0?1:b;
    const y=498+56*j,col=[ivory,'#65dbd4',gold][j];text(['A','B','Σ'][j],60,y+5,16,col);
    g.beginPath();for(let k=0;k<=280;k++){
      const u=t-(280-k)/125, a=signal(u,0), c=b*signal(u,phase);
      g.lineTo(98+k,y-78*[a,c,a+c][j]);
    }g.strokeStyle=col;g.lineWidth=2;g.stroke();
  }g.globalAlpha=1;text(`Δφ   ${Math.round(180*phase/Math.PI)}°`,60,675,16,gold);
  const xy=(x,z)=>project(x,0,z).map(a=>a*1280/w);
  g.globalAlpha=fade;g.strokeStyle=gold;g.lineWidth=2;g.setLineDash([6,6]);
  g.beginPath();g.moveTo(...xy(0,-2.55*fade));g.lineTo(...xy(0,2.55*fade));g.stroke();g.setLineDash([]);
  const [cx,cy]=xy(0,-2.55);g.textAlign='center';g.fillStyle='#041019';g.fillRect(cx-40,cy-17,80,34);text('NODE',cx,cy+5,15,gold);
  for(const [x,label,color,alpha] of [[-D,'A',ivory,1],[D,'B','#65dbd4',b],[0,'',gold,b]]){
    const [u,v]=xy(x,0);g.globalAlpha=alpha;g.beginPath();g.arc(u,v,label?17:7,0,Math.PI*2);g.fillStyle=label?'#041019':color;g.fill();g.strokeStyle=color;g.stroke();text(label,u,v+5,15,color);
  }
  // Match the midpoint to an instrument close-up. The very same two signals
  // add on the scope; cut back to see where else the cancellation occurs.
  if(t>=9.4 && t<13.25){
    g.globalAlpha=1;g.fillStyle='#041019';g.fillRect(0,0,1280,720);
    g.textAlign='left';text('02    /    MIDPOINT',60,70,16,gold);
    text('Shift one wave by half a turn.',55,165,51,ivory,'Serif');
    text(`${Math.round(180*phase/Math.PI)}°`,1090,165,48,gold);
    for(let j=0;j<3;j++){
      const y=272+j*152,col=[ivory,'#65dbd4',gold][j];
      text(['A','B','Σ'][j],61,y+9,28,col);
      g.fillStyle='#24353d';g.fillRect(125,y,1090,1);g.beginPath();
      for(let k=0;k<=1090;k++){
        const u=t-(1090-k)/270, a=signal(u,0), c=signal(u,phase);
        g.lineTo(125+k,y-216*[a,c,a+c][j]);
      }
      g.strokeStyle=col;g.lineWidth=4;g.stroke();
    }
  }
}
const {renderAt}=cinema(THREE,document.querySelector('canvas'),document.querySelector('#ink'),{duration,setup,paint});
window.ready=Promise.all(['Serif','Mono'].map(f=>document.fonts.load('16px '+f))).then(()=>{
  window.seekFilm=renderAt;renderAt(0);
  if(!location.search){const start=performance.now();function frame(now){renderAt(((now-start)/1000)%duration);requestAnimationFrame(frame)}requestAnimationFrame(frame)}
});
