// Escena 3D: miles de símbolos de código que cambian de forma (WebGL, sin librerías)
const Escena = (() => {
const cv = document.getElementById('c');
const gl = cv.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:false});
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = innerWidth < 700 ? 5200 : 9000, TAU = Math.PI*2, R = Math.random;
const E = {fase:'regalo', carga:0, rot:.6, vel:.22, foco:-1, m:1, dur:3, estrella:0, esferas:0, luz:[0,0,0,0,0], luna:0, pulso:0, dx:9, dy:9, toca:0};
const VERDE=[[.55,.78,.47],[.36,.62,.36],[.24,.47,.3],[.7,.85,.55]], ORO=[1,.74,.33], CREMA=[1,.94,.84],
      CORAL=[1,.45,.36], ROSA=[1,.66,.58], ROJO=[.86,.24,.22], CAFE=[.62,.38,.24];
const de = a => a[R()*a.length|0];

// tamaño > 0: símbolo. tamaño < 0: luz
function hacer(f){ const p=new Float32Array(N*3), c=new Float32Array(N*4);
  for(let i=0;i<N;i++){ const [x,y,z,k,s]=f(i/N); p.set([x,y,z],i*3); c.set([k[0],k[1],k[2],s],i*4); } return {p,c}; }

function regalo(){ return hacer(u=>{
  if(u<.13){ const a=R()*TAU, s=R()<.5?-1:1, q=R()*.08, h=.27+.25*Math.cos(a), y=.56+.16*Math.sin(a)+h*.22;
    const br=R()<.3?-.075:.056; return R()<.65 ? [s*h,y,(R()-.5)*.2,ORO,br] : [(R()-.5)*.2,y,s*h*.8+q,ORO,br]; }
  if(u<.2){ const tp=R()<.5, w=tp?.68:.6, y=tp?(R()<.5?.42:.16):-.96, e=(R()*2-1)*w, g=R()<.5?w:-w; if(R()<.3) return [g,-.96+R()*1.12,R()<.5?g:-g,CORAL,.05]; return R()<.5?[e,y,g,CORAL,.05]:[g,y,e,CORAL,.05]; }
  const tapa=u<.42, w=tapa?.68:.6, y0=tapa?.16:-.96, y1=tapa?.42:.16;
  let x=(R()*2-1)*w, z=(R()*2-1)*w, y=y0+R()*(y1-y0);
  const l=R()*(tapa?5:4)|0; if(l==0)x=w; else if(l==1)x=-w; else if(l==2)z=w; else if(l==3)z=-w; else y=y1;
  const lazo = (l<2?Math.abs(z)<.11 : l<4?Math.abs(x)<.11 : Math.abs(x)<.11||Math.abs(z)<.11);
  return [x,y,z, lazo?ORO:(R()<.25?CORAL:[.95,.27,.24]), lazo&&R()<.35?-.07:.056]; }); }

const radio = t => { const k=t*4.6; return .06+.68*((Math.floor(k)*.72+.25+(k%1)*1.25)/4.6)*1.08; };
function arbol(){ return hacer(u=>{
  if(u<.03){ const a=R()*TAU; return [.08*Math.cos(a),-.98+R()*.2,.08*Math.sin(a),CAFE,.032]; }
  if(u<.13){ const t=Math.sqrt(R()), a=t*TAU*5.2, r=radio(t)+.03; return [r*Math.cos(a),.88-1.66*t+(R()-.5)*.02,r*Math.sin(a),R()<.7?ORO:CREMA,-.05-R()*.05]; }
  const t=Math.sqrt(R())*.995, a=R()*TAU, r=radio(t)*Math.sqrt(.35+.65*R());
  return [r*Math.cos(a),.9-1.68*t-r*.08,r*Math.sin(a),de(VERDE),.026+R()*.014]; }); }

function corazon(){ return hacer(u=>{
  const a=R()*TAU, s=Math.sqrt(R()), e=Math.sqrt(1-s*s*.96);
  const x=16*Math.sin(a)**3/17*s, y=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/17*s;
  return [x*.86,y*.86,(R()<.5?-1:1)*.34*e*(.7+.3*R()),de([CORAL,CORAL,ROSA,ROJO,CREMA]),u<.1?-.06-R()*.04:.05]; }); }

function nombre(t){ const k=document.createElement('canvas'); k.width=900; k.height=300; const g=k.getContext('2d',{willReadFrequently:true});
  let f=300; do{ f-=6; g.font=`600 ${f}px Figtree,system-ui,sans-serif`; }while(g.measureText(t).width>860);
  g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,450,150);
  const d=g.getImageData(0,0,900,300).data, q=[]; for(let y=0;y<300;y+=2)for(let x=0;x<900;x+=2) if(d[(y*900+x)*4+3]>128) q.push([x,y]);
  return hacer(u=>{ const [x,y]=de(q); return [(x-450)/450,(150-y)/450,(R()-.5)*.09,de([ORO,CREMA,CREMA,ROSA]),u<.16?-.045-R()*.04:.027]; }); }

const formas={regalo,arbol,corazon,nombre:()=>nombre(REGALO.para)};
const BOLAS=[.36,.52,.68,.82,.96].map((t,i)=>{ const a=i*2.5+.6, r=radio(t)+.06; return {x:r*Math.cos(a),y:.88-1.66*t,z:r*Math.sin(a),a}; });
const COLB=[ROJO,ORO,CORAL,CREMA,ROJO];

if(!gl) return {E, ir(f){E.fase=f}, foco(){}, tocar(){return -1}, cv, calma};

const VS=`precision highp float;attribute vec3 a,b,s;attribute vec4 ca,cb;
uniform float m,t,rot,modo,carga,px,zoom,rafaga,lat,alfa,espejo;uniform vec2 S,O,cam,dedo;uniform float asp,fz;
varying vec4 c;varying float k,g;
void main(){ float d=s.x*.42,p=clamp((m-d)/.58,0.,1.),e=p*p*p*(p*(p*6.-15.)+10.);
 vec3 q=mix(a,b,e);vec4 h=mix(ca,cb,smoothstep(.35,.65,p));float w=sin(3.14159*p);
 if(modo>1.5){ q.y=mod(q.y-t*(.05+.07*s.x)+1.6,3.2)-1.6;q.x+=sin(t*.4+s.z*6.)*.12; }
 else { vec3 v=normalize(vec3(s.x-.5,s.z-.4,fract(s.x*7.3+s.z)-.5)+.001);
  q+=v*w*rafaga*(.5+s.z);float r=w*1.8*rafaga;q.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*q.xz;
  q+=.006*sin(t*1.3+s.zxz*20.);q+=v*carga*carga*(.05+.03*sin(t*47.+s.x*40.)); q*=lat; }
 float C=cos(rot),Z=sin(rot);if(modo<1.5)q.xz=vec2(q.x*C+q.z*Z,-q.x*Z+q.z*C);
 float cp=.9925,sp=.122;vec3 n=vec3(q.x,q.y*cp-q.z*sp,q.y*sp+q.z*cp);
 if(espejo>.5)n.y=-2.0-n.y;
 float f=4./(4.-n.z);gl_Position=vec4((n.xy*zoom-cam)*f*S+O,0.,1.);
 if(modo<.5||modo>1.5){vec2 D=(gl_Position.xy-dedo)*vec2(asp,1.);float l=length(D)+.001;gl_Position.xy+=D/l*exp(-l*l*38.)*.1*fz/vec2(asp,1.);}
 float z=smoothstep(-.8,.7,n.z),sz=abs(h.w);k=h.w<0.?1.:0.;g=s.y;
 float tw=.55+.45*sin(t*(1.+s.x*2.5)+s.z*30.);
 float som=mix(.42,1.14,z)+.12*(-n.x+n.y);
 c=vec4(h.rgb*(k>.5?1.:som),alfa);
 if(k>.5)c.a*=tw*mix(.3,1.,z)*(1.+carga);
 if(modo>.5&&modo<1.5){k=s.z;c=vec4(h.rgb,alfa*(k<2.5?smoothstep(-.5,.05,n.z):1.));g=s.x;}
 if(modo>1.5)c.a=alfa*(.25+.55*s.x);
 if(espejo>.5)c.a*=.2*smoothstep(-2.,-1.,n.y);
 gl_PointSize=max(1.,sz*px*zoom*f); }`;
const FS=`precision mediump float;varying vec4 c;varying float k,g;uniform sampler2D T;
void main(){ vec2 u=gl_PointCoord;vec2 p=u*2.-1.;float r=length(p);
 if(k<.5){ float A=texture2D(T,(u+vec2(mod(g,8.),floor(g/8.)))/vec2(8.,4.)).a*c.a;gl_FragColor=vec4(c.rgb*A,A); }
 else if(k<1.5){ float A=max(0.,1.-r);A=(A*A*A*.8+smoothstep(.26,.1,r))*c.a;gl_FragColor=vec4(c.rgb*A,A*.15); }
 else if(k<2.5){ float R2=r/.5;float A=(1.-smoothstep(.94,1.,R2))*c.a;vec2 q=p/.5;float z=sqrt(max(0.,1.-R2*R2));
  float l=max(0.,dot(vec3(q.x,-q.y,z),vec3(-.45,.6,.66)));float e=pow(l,28.);
  vec3 o=c.rgb*(.28+.8*l)+vec3(1.,.9,.75)*e*.9+vec3(1.,.55,.25)*pow(1.-z,3.)*.35+c.rgb*g*.45;
  float H=pow(max(0.,1.-r),2.)*c.a*(.18+g*.9);vec3 hc=vec3(1.,.68,.32)*H*(1.-A);gl_FragColor=vec4(o*A+hc,A); }
 else { float an=atan(p.x,-p.y),se=(fract(an/1.256637+.5)-.5)*1.256637;vec2 q=r*vec2(cos(se),abs(sin(se)));float sd=(-.151*q.y-.0647*(q.x-.24))/.164;
  float A=smoothstep(-.006,.008,sd);float H=pow(max(0.,1.-r),3.)*(.12+g*.95);
  float y=max(0.,1.-abs(p.x)*26.)*max(0.,1.-abs(p.y))+max(0.,1.-abs(p.y)*26.)*max(0.,1.-abs(p.x));
  vec3 o=mix(vec3(.85,.6,.32),vec3(1.,.95,.78),g)*(se>0.?1.:.82);gl_FragColor=vec4(o*A+vec3(1.,.72,.36)*(H+y*g*.5)*(1.-A),A)*c.a; } }`;
const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
const P=gl.createProgram(); gl.attachShader(P,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(P); gl.useProgram(P);
if(!gl.getProgramParameter(P,gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(P));
const U={}; for(const n of ['m','t','rot','modo','carga','px','zoom','rafaga','lat','alfa','espejo','S','O','cam','dedo','asp','fz']) U[n]=gl.getUniformLocation(P,n);
const AT={a:3,b:3,s:3,ca:4,cb:4}, L={}; for(const n in AT){ L[n]=gl.getAttribLocation(P,n); gl.enableVertexAttribArray(L[n]); }
const buf=d=>{ const o=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,o); gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW); return o; };
const usar=v=>{ for(const n in AT){ gl.bindBuffer(gl.ARRAY_BUFFER,v[n]); gl.vertexAttribPointer(L[n],AT[n],gl.FLOAT,false,0,0); } };

{ const k=document.createElement('canvas'); k.width=512; k.height=256; const g=k.getContext('2d'); g.font='700 52px Consolas,Menlo,monospace'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#fff';
  [...'{}()<>;=+*/&|!?#01[]$%@~:^_-xyif'].slice(0,32).forEach((x,i)=>g.fillText(x,i%8*64+32,(i/8|0)*64+34));
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); }

const sem=new Float32Array(N*3); for(let i=0;i<N;i++) sem.set([R(),R()*32|0,R()],i*3);
let act=regalo(); const V={a:buf(act.p),b:buf(act.p),s:buf(sem),ca:buf(act.c),cb:buf(act.c)};
const NN=calma?0:(innerWidth<700?130:240), np=new Float32Array(NN*3), nc=new Float32Array(NN*4), ns=new Float32Array(NN*3);
for(let i=0;i<NN;i++){ np.set([(R()*2-1)*2.8,R()*3.2-1.6,R()*3.4-1.7],i*3); nc.set([1,.88,.74,-(.02+R()**4*.13)],i*4); ns.set([R(),0,R()],i*3); }
const nieve={a:buf(np),s:buf(ns),ca:buf(nc)}; nieve.b=nieve.a; nieve.cb=nieve.ca;
const bp=new Float32Array(18), bc=new Float32Array(24), bs=new Float32Array(18);
BOLAS.forEach((b,i)=>{ bp.set([b.x,b.y,b.z],i*3); bc.set([...COLB[i],.3],i*4); bs.set([0,0,2],i*3); });
bp.set([0,.99,0],15); bc.set([1,.8,.4,.95],20); bs.set([0,0,3],15);
const bolas={a:buf(bp),s:buf(bs),ca:buf(bc)}; bolas.b=bolas.a; bolas.cb=bolas.ca;
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0,0,0,0);

// Media luna: luz suave y densa en el borde, que se deshace en símbolos hacia adentro
const NL=innerWidth<700?3000:4600, lp=new Float32Array(NL*3), lc=new Float32Array(NL*4), ls=new Float32Array(NL*3);
for(let i=0;i<NL;i++){ let x,y,q,h; do{ const a=R()*TAU, r=Math.sqrt(R()); x=r*Math.cos(a); y=r*Math.sin(a); q=Math.hypot(x-.4,y-.2)-.8; h=1-r; }while(q<0||R()>.35+q*1.6);
  const borde=Math.max(0,1-h*3.2), k=Math.min(1,q*2.4), luz=i<NL*.62, z=(R()-.5)*.3*k;
  lp.set([x,y,z],i*3); ls.set([R(),R()*32|0,R()],i*3);
  if(luz){ const b=(.1+.32*borde)*(.35+.65*k); lc.set([b,b*.86,b*.62,-(.09+R()*.12)],i*4); }
  else { const c=R()<.3?ORO:CREMA; lc.set([...c,R()<.05?-.075:.05],i*4); } }
const media={a:buf(lp),s:buf(ls),ca:buf(lc)}; media.b=media.a; media.cb=media.ca;
const lu={x:0,y:0,r:0,b:.6}; let ld=false;
function metaLuna(M){ const ancho=W>=900&&W>H;
  if(E.fase==='corazon') return [M[0]-M[2]*.2,M[1],M[2]*1.32];
  if(E.fase==='nombre') return ancho?[W*.5,H*.19,H*.13]:[W*.5,H*.27,W*.17];
  return ancho?[W*.47,H*.23,Math.min(W*.08,H*.14)]:[W*.2,H*.125,W*.125]; }

let W=1,H=1,dpr=1; const medir=()=>{ dpr=Math.min(devicePixelRatio||1,2); W=innerWidth; H=innerHeight; cv.width=W*dpr; cv.height=H*dpr; gl.viewport(0,0,cv.width,cv.height); };
addEventListener('resize',medir); medir();
const v={x:0,y:0,r:0,zoom:1,cx:0,cy:0}; let listo=false;
function meta(){ const ancho=W>=900&&W>H, nom=E.fase==='nombre';
  if(nom) return [W*.5,H*.47,Math.min(W*.45,H*.7)];
  if(ancho) return [W*(E.fase==='corazon'?.755:.69),H*.5,Math.min(H*.41,W*.27)*(E.fase==='corazon'?.58:1)];
  const h=H-document.getElementById('txt').offsetHeight-28, cor=E.fase==='corazon';
  return [W*.5,h*(cor?.54:.53),Math.min(h*.415,W*(cor?.32:.56))*(cor?.86:1)]; }
function proy(b){ const C=Math.cos(E.rot),Z=Math.sin(E.rot), x=b.x*C+b.z*Z, z0=-b.x*Z+b.z*C, y=b.y*.9925-z0*.122, z=b.y*.122+z0*.9925, f=4/(4-z);
  return {x:v.x+(x*v.zoom-v.cx)*f*v.r, y:v.y-(y*v.zoom-v.cy)*f*v.r, z}; }

function ir(fase,dur=3){ const n=formas[fase](); const sube=(k,d)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,V[k]); gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW); };
  sube('a',act.p); sube('ca',act.c); sube('b',n.p); sube('cb',n.c); act=n; E.fase=fase; E.foco=-1; E.m=0; E.dur=calma?.6:dur; }
function foco(i){ E.foco=i; E.luz[i]=1; }
function tocar(x,y){ if(E.fase!=='nombre'&&E.fase!=='corazon'&&Math.hypot(x-lu.x,y-lu.y)<Math.max(34,lu.r)) return 6; if(E.fase!=='arbol'||E.m<1) return -1; let g=-1,d=46;
  [...BOLAS,{x:0,y:.99,z:0}].forEach((b,i)=>{ const p=proy(b), e=Math.hypot(p.x-x,p.y-y); if(p.z>-.15&&e<d){ d=e; g=i; } }); return g; }

let fz=0,ant=0,T=0,sL=0,eA=0,lz=[0,0,0,0,0];
function cuadro(ms){ requestAnimationFrame(cuadro); const dt=Math.min(.05,(ms-ant)/1000); ant=ms; T+=calma?dt*.25:dt;
  const s=k=>1-Math.exp(-dt*k); fz+=(E.toca-fz)*s(6); E.pulso*=Math.exp(-dt*1.8); E.m=Math.min(1,E.m+dt/E.dur);
  const M=meta(), mx=M[0], my=M[1], mr=M[2]*(E.fase==='regalo'?.74:1); if(!listo){ v.x=mx;v.y=my;v.r=mr;listo=true; }
  v.x+=(mx-v.x)*s(3); v.y+=(my-v.y)*s(3); v.r+=(mr-v.r)*s(3);
  document.body.style.setProperty('--x',v.x.toFixed(0)+'px'); document.body.style.setProperty('--y',v.y.toFixed(0)+'px');
  let zz=1,cx=0,cy=0;
  if(E.foco>=0){ const b=BOLAS[E.foco]; let d=(b.a-Math.PI/2+.25-E.rot)%TAU; if(d>Math.PI)d-=TAU; if(d<-Math.PI)d+=TAU; if(!E.arrastre)E.rot+=d*s(2.6); zz=1.42; cy=b.y*.95; }
  else if(E.fase==='nombre'||E.fase==='corazon'){ const o=Math.round(E.rot/TAU)*TAU+(calma?0:Math.sin(T*.6)*.3); if(!E.arrastre)E.rot+=(o-E.rot)*s(2.4); }
  else if(!E.arrastre&&!calma) E.rot+=E.vel*dt;
  zz+=E.carga*.07; v.zoom+=(zz-v.zoom)*s(2.4); v.cx+=(cx-v.cx)*s(2.4); v.cy+=(cy-v.cy)*s(2.4);
  const enA=E.fase==='arbol'&&E.m>.8?1:0; eA+=(enA-eA)*s(enA?2.5:6); sL+=(E.estrella-sL)*s(2.5);
  lz=lz.map((l,i)=>l+(E.luz[i]*(E.foco===i?1:.55)-l)*s(4)); lz.forEach((l,i)=>bs[i*3]=l); bs[15]=sL; bc[23]=.8+sL*.9;
  gl.bindBuffer(gl.ARRAY_BUFFER,bolas.s); gl.bufferData(gl.ARRAY_BUFFER,bs,gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER,bolas.ca); gl.bufferData(gl.ARRAY_BUFFER,bc,gl.DYNAMIC_DRAW);
  let lat=1; if(E.fase==='corazon'&&!calma){ const q=T%1.25; lat=1+.05*Math.exp(-((q-.12)**2)*90)+.035*Math.exp(-((q-.4)**2)*90); }
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(U.m,E.m); gl.uniform1f(U.t,T); gl.uniform1f(U.rot,E.rot); gl.uniform1f(U.carga,calma?0:E.carga); gl.uniform1f(U.px,v.r*dpr); gl.uniform1f(U.zoom,v.zoom);
  gl.uniform1f(U.rafaga,calma?0:.9); gl.uniform1f(U.lat,lat); gl.uniform2f(U.S,v.r/W*2,v.r/H*2); gl.uniform2f(U.O,v.x/W*2-1,1-v.y/H*2); gl.uniform2f(U.cam,v.cx,v.cy);
  const dib=(b,n,modo,alfa,esp)=>{ usar(b); gl.uniform1f(U.modo,modo); gl.uniform1f(U.alfa,alfa); gl.uniform1f(U.espejo,esp); gl.drawArrays(gl.POINTS,0,n); };
  gl.uniform2f(U.dedo,E.dx,E.dy); gl.uniform1f(U.asp,W/H); gl.uniform1f(U.fz,calma?0:fz);
  { const ml=metaLuna(M); if(!ld){ [lu.x,lu.y,lu.r]=ml; ld=true; } lu.x+=(ml[0]-lu.x)*s(1.7); lu.y+=(ml[1]-lu.y)*s(1.7); lu.r+=(ml[2]-lu.r)*s(1.7); lu.b+=((E.luna?1.25:.72)-lu.b)*s(1.5);
    gl.uniform1f(U.m,1); gl.uniform1f(U.rot,calma?0:Math.sin(T*.45)*.28); gl.uniform1f(U.carga,E.pulso*2.6); gl.uniform1f(U.zoom,1); gl.uniform2f(U.cam,0,0); gl.uniform1f(U.px,lu.r*dpr); gl.uniform2f(U.S,lu.r/W*2,lu.r/H*2); gl.uniform2f(U.O,lu.x/W*2-1,1-lu.y/H*2);
    const l0=lat; gl.uniform1f(U.lat,1); dib(media,NL,0,lu.b+E.pulso*.5,0);
    gl.uniform1f(U.m,E.m); gl.uniform1f(U.rot,E.rot); gl.uniform1f(U.carga,calma?0:E.carga); gl.uniform1f(U.zoom,v.zoom); gl.uniform2f(U.cam,v.cx,v.cy); gl.uniform1f(U.px,v.r*dpr); gl.uniform2f(U.S,v.r/W*2,v.r/H*2); gl.uniform2f(U.O,v.x/W*2-1,1-v.y/H*2); gl.uniform1f(U.lat,l0); }
  if(E.fase==='regalo'||E.fase==='arbol') dib(V,N,0,1,1);
  dib(V,N,0,1,0); if(eA>.01) dib(bolas,6,1,eA,0);
  if(NN){ gl.uniform1f(U.zoom,1); gl.uniform2f(U.cam,0,0); const q=Math.max(W,H)*.5; gl.uniform2f(U.S,q/W*2,q/H*2); gl.uniform2f(U.O,0,0); gl.uniform1f(U.px,q*dpr); dib(nieve,NN,2,.8,0); } }
requestAnimationFrame(cuadro);
return {E,ir,foco,tocar,cv,calma};
})();