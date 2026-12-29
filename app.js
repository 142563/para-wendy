// Recorrido: regalo -> árbol -> esferas -> estrella -> su nombre -> corazón
{
const {E,cv,calma}=Escena, $=i=>document.getElementById(i), txt=$('txt'), D=REGALO, vistas=new Set();
const espera=ms=>new Promise(r=>setTimeout(r,ms));
let ocupado=false, volvio=false; try{ volvio=!!localStorage.getItem('regalo-abierto'); }catch{}
const hoy=()=>{ const d=new Date(); return D.diarios[Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)%D.diarios.length]; };
const el=(n,t,c)=>{ const e=document.createElement(n); if(t)e.textContent=t; if(c)e.className=c; return e; };
function boton(t,f){ const b=el('button'); b.append(el('span',t)); if(f) b.onclick=f; return b; }
async function decir(...h){ txt.classList.add('sale'); await espera(calma?0:380); txt.replaceChildren(...h.filter(Boolean)); txt.classList.remove('sale'); }

// ---------- sonido: cajita de música, "Noche de paz" ----------
let ac,sal,mudo=false,prox=0,ni=0,sonando=false;
const F={C4:0,D4:2,E4:4,F4:5,G4:7,A4:9,B4:11,C5:12,D5:14,E5:16,F5:17};
const fr='G4 1.5 A4 .5 G4 1 E4 3 '; const alt='A4 2 A4 1 C5 1.5 B4 .5 A4 1 ';
const mel=(fr+fr+'D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 '+alt+fr+alt+fr+'D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1 G4 1 E4 1 G4 1.5 F4 .5 D4 1 C4 6').trim().split(' ');
function nota(s,t,v=.16,d=2.4){ const f=523.25*2**(s/12); [[1,1],[2,.35],[4.01,.16]].forEach(([k,a])=>{ const o=ac.createOscillator(),g=ac.createGain(); o.frequency.value=f*k; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*a,t+.006); g.gain.exponentialRampToValueAtTime(.0001,t+d/k**.5); o.connect(g).connect(sal); o.start(t); o.stop(t+d); }); }
function audio(){ if(ac){ if(ac.state!=='running') ac.resume(); return; } const A=window.AudioContext||window.webkitAudioContext; if(!A) return;
  ac=new A(); sal=ac.createGain(); sal.gain.value=mudo?0:.8; const c=ac.createConvolver(), n=ac.sampleRate*2.6|0, b=ac.createBuffer(2,n,ac.sampleRate);
  for(let k=0;k<2;k++){ const d=b.getChannelData(k); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n)**3; } c.buffer=b; const w=ac.createGain(); w.gain.value=.3; sal.connect(ac.destination); sal.connect(c); c.connect(w).connect(ac.destination); ac.resume(); }
function musica(){ if(!ac||sonando) return; sonando=true; prox=ac.currentTime+1.6;
  setInterval(()=>{ if(prox<ac.currentTime-1) prox=ac.currentTime+.1; while(prox<ac.currentTime+.6){ const s=F[mel[ni]],d=+mel[ni+1]*.62; nota(s,prox,.12); if(d>1) nota(s-12,prox,.045,3); prox+=d; ni=(ni+2)%mel.length; } },200); }
const acorde=(a,v=.1)=>{ if(ac) a.forEach((s,i)=>nota(s,ac.currentTime+i*.075,v)); };
addEventListener('pointerup',audio); addEventListener('keydown',audio);
document.addEventListener('visibilitychange',()=>{ if(ac) document.hidden?ac.suspend():ac.resume(); });
$('son').onclick=()=>{ mudo=!mudo; $('son').setAttribute('aria-pressed',!mudo); if(sal) sal.gain.setTargetAtTime(mudo?0:.8,ac.currentTime,.08); };

// ---------- regalo: mantener presionado ----------
let pres=false,bAbrir,ult=0,tic=0;
function carga(ms){ const dt=Math.min(.05,(ms-ult)/1000); ult=ms; if(E.fase!=='regalo') return;
  E.carga=Math.max(0,Math.min(1,E.carga+(pres?dt/1.35:-dt*2))); bAbrir?.style.setProperty('--c',E.carga);
  if(pres&&E.carga>tic){ tic+=.12; navigator.vibrate?.(12); if(ac) nota(tic*20-8,ac.currentTime,.05,.6); } if(!pres) tic=E.carga;
  if(E.carga>=1) abrir(); else requestAnimationFrame(carga); }
requestAnimationFrame(carga);
const suelta=()=>pres=false; addEventListener('pointerup',suelta); addEventListener('pointercancel',suelta); addEventListener('blur',suelta);
async function abrir(){ if(E.fase!=='regalo') return; pres=false; navigator.vibrate?.([30,40,90]); audio(); acorde([0,4,7,12,16,19,24],.13); musica();
  try{ localStorage.setItem('regalo-abierto','1'); }catch{}
  $('brillo').classList.add('on'); Escena.ir('arbol',3.6); const baja=setInterval(()=>{ E.carga=Math.max(0,E.carga-.06); if(!E.carga) clearInterval(baja); },16);
  setTimeout(()=>$('brillo').classList.remove('on'),1300);
  await decir(); await espera(calma?300:2500); await inicioArbol(); }
const inicioArbol=()=>decir(el('h1',`Feliz Navidad, ${D.para}.`),el('p','Toca una esfera. Cada una guarda algo.'),puntos(),boton('Ver la primera',()=>esfera(0)));
function inicio(){ bAbrir=boton('Mantén presionado'); bAbrir.prepend(el('i')); bAbrir.onpointerdown=()=>{ audio(); pres=true; };
  bAbrir.onkeydown=e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); pres=true; } }; bAbrir.onkeyup=suelta; bAbrir.onclick=e=>{ if(!e.detail) abrir(); }; bAbrir.oncontextmenu=e=>e.preventDefault();
  decir(el('h1',volvio?`Volviste, ${D.para}.`:`${D.para}, esto es para ti.`),el('p',volvio?hoy():'Sube el volumen y ábrelo.'),bAbrir); }

// ---------- esferas ----------
function puntos(){ const u=el('ul','','luces'); u.setAttribute('aria-hidden','true'); D.esferas.forEach((_,i)=>u.append(el('li','',vistas.has(i)?'on':''))); return u; }
async function esfera(i){ if(ocupado) return; ocupado=true; vistas.add(i); Escena.foco(i); navigator.vibrate?.(15); acorde([[0,7,12],[2,9,14],[4,11,16],[7,12,19],[0,4,7,12,16]][i]);
  const q=D.esferas[i], c=el('code',q.codigo), s=D.esferas.findIndex((_,k)=>!vistas.has(k));
  await decir(c,el('h1',q.texto,'frase'),puntos(),s<0?boton('Encender la luna',estrella):boton('Siguiente',()=>esfera(s))); ocupado=false;
  if(!calma) for(let n=1;n<=q.codigo.length&&c.isConnected;n++){ c.textContent=q.codigo.slice(0,n)+(n<q.codigo.length?'▌':''); await espera(24); } }

// ---------- final ----------
async function estrella(){ if(ocupado) return; ocupado=true; E.foco=-1; decir(); E.estrella=1; E.luna=1; $('brillo').classList.add('on'); acorde([0,4,7,11,12,16,19,24],.12);
  await espera(calma?600:2100); navigator.vibrate?.([20,60,60]); $('velo').style.opacity=0; Escena.ir('nombre',3.4); await espera(1500); $('brillo').classList.remove('on');
  await espera(calma?1800:4700); $('velo').style.opacity=1; E.estrella=0; Escena.ir('corazon',3); acorde([5,9,12,17],.1);
  await decir(el('h1','Para que te acuerdes de mí.'),el('p',D.carta),el('p',hoy(),'hoy'),D.de&&el('p',D.de,'firma'),boton('Verlo otra vez',otra)); ocupado=false; }
async function otra(){ if(ocupado) return; ocupado=true; vistas.clear(); E.luz.fill(0); Escena.ir('arbol',3); E.luna=0; await decir(); await espera(calma?300:2200); await inicioArbol(); ocupado=false; }

// ---------- la luna escondida ----------
async function tocarLuna(){ E.pulso=1; navigator.vibrate?.([10,30,20]); acorde([12,16,19,24,28],.09); if(E.fase!=='arbol'||E.m<1||ocupado) return; ocupado=true; E.foco=-1;
  const s=D.esferas.findIndex((_,k)=>!vistas.has(k)); await decir(el('code','luna.para = "'+D.para+'";'),el('h1',D.secreto,'frase'),puntos(),s<0?boton('Encender la luna',estrella):boton('Seguir',()=>esfera(s))); ocupado=false; }
const dedo=e=>{ E.dx=e.clientX/innerWidth*2-1; E.dy=1-e.clientY/innerHeight*2; E.toca=1; };
addEventListener('pointermove',dedo); addEventListener('pointerdown',dedo); addEventListener('pointerup',e=>{ if(e.pointerType!=='mouse') E.toca=0; }); addEventListener('pointercancel',()=>E.toca=0); document.documentElement.addEventListener('pointerleave',()=>E.toca=0);

// ---------- girar y tocar ----------
let p0=null; cv.onpointerdown=e=>{ p0={x:e.clientX,y:e.clientY,l:e.clientX,m:0}; cv.setPointerCapture(e.pointerId); if(E.fase==='regalo'){ audio(); pres=true; } };
cv.onpointermove=e=>{ if(!p0) return; p0.m=Math.max(p0.m,Math.hypot(e.clientX-p0.x,e.clientY-p0.y)); if(p0.m>8){ E.arrastre=true; E.rot+=(e.clientX-p0.l)*.008; } p0.l=e.clientX; };
cv.onpointerup=cv.onpointercancel=e=>{ if(p0&&p0.m<=8&&e.type==='pointerup'){ const i=Escena.tocar(e.clientX,e.clientY); if(i===6) tocarLuna(); else if(i>=0&&i<5) esfera(i); else if(i===5&&vistas.size===5) estrella(); } p0=null; E.arrastre=false; };
inicio();
}