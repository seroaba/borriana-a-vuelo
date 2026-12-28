// Borriana a vuelo. Unidades en metros; origen en el Templat; x = este, z = sur.
{
const T = window.THREE, $ = s => document.querySelector(s);
const NEAR = {x:-1330.36, z:-900.48, w:2500, h:2470, s:2}, FAR = {x:-9502.96, z:-5105.29, w:2566, h:1712, s:8};
const CL = {aigua:0,arena:1,taronger:2,matoll:3,urba:4,indus:5,cami:6,casa:7,parc:8,pista:9,roca:10,canyes:11,terra:12,bosc:13,piscina:14};
const COL = [[30,110,140],[236,212,160],[112,112,66],[140,146,92],[186,178,164],[178,174,168],[150,148,146],[150,136,122],[122,158,80],[86,140,92],[126,122,116],[118,134,74],[206,192,162],[70,104,58],[64,190,208]];
const LLOCS = [
 ['templat','El Templat','El campanario: 51 metros y 228 escalones.',0,0,58],
 ['pont','Pont de Sant Blai','El puente sobre el río Anna, junto a la iglesia de Sant Blai.',188,-187,12],
 ['merce','La Mercé','El antiguo convento, hoy casa de cultura.',234,134,26],
 ['llombai','Llombai','El polideportivo, entre naranjos.',-803,1320,14],
 ['clot','Clot de la Mare de Déu','El paraje natural donde el Anna se remansa antes del mar.',2298,1072,16],
 ['torre','Torre del Mar','Vigilaba la costa contra los piratas.',2591,1233,26],
 ['gregori','Sant Gregori','Restos de una villa romana junto a la playa.',2904,887,10],
 ['grau','El Grau','El barrio marinero.',2300,1560,26],
 ['arenal','Platja de l’Arenal','Dos kilómetros de arena.',1690,2600,10],
 ['port','Port de Borriana','Barcas de pesca y veleros.',905,3010,24],
 ['far','El Far Verd','La luz verde en la punta del dique.',1431,3563,24],
 ['marjal','La Marjal','El humedal entre Borriana y Nules.',-1173,3916,10]
];
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let sem=1234567; const rnd=()=>{sem=(sem*1664525+1013904223)>>>0;return sem/4294967296};
const mobil=matchMedia('(pointer:coarse)').matches,ple=!mobil||(navigator.deviceMemory||4)>=8;
const ls={get(k){try{return JSON.parse(localStorage.getItem('borriana-'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('borriana-'+k,JSON.stringify(v))}catch(e){}}};
if(!T){$('#vola').textContent='No ha cargado del todo. Recarga la página';throw Error('sin three.js')}
const boto=$('#vola'), progres=p=>boto.style.setProperty('--p',p+'%');

// ---------- luz del día ----------
const V=(a)=>new T.Vector3(...a);
const sol=(b,e)=>{b*=Math.PI/180;e*=Math.PI/180;return[Math.sin(b)*Math.cos(e),Math.sin(e),-Math.cos(b)*Math.cos(e)]};
const HORES=[
 {n:'Tarde',   f:3},{n:'Atardecer',f:4.35},{n:'Noche',f:6.5},{n:'Mañana',f:1},{n:'Mediodía',f:2}
];
// el día es un anillo de momentos; la luz pasa de uno a otro sin saltos
const DIA_=[
 {uSun:sol(98,3),  uSunC:[1.02,.50,.24],uAmb:[.33,.35,.45],uHor:[1.00,.70,.50],uZen:[.25,.36,.58],uGlow:[.55,.24,.05],uFog:1/6800,uNit:.12,uOmb:.26},
 {uSun:sol(112,20),uSunC:[1.02,.80,.55],uAmb:[.38,.43,.52],uHor:[.90,.86,.82],uZen:[.27,.48,.72],uGlow:[.34,.22,.08],uFog:1/7600,uNit:0,uOmb:.40},
 {uSun:sol(172,58),uSunC:[.72,.69,.61],uAmb:[.38,.43,.50],uHor:[.76,.85,.91],uZen:[.20,.43,.72],uGlow:[.12,.1,.05],uFog:1/11500,uNit:0,uOmb:.22},
 {uSun:sol(244,27),uSunC:[1.10,.86,.58],uAmb:[.36,.41,.50],uHor:[.86,.86,.85],uZen:[.23,.42,.68],uGlow:[.38,.23,.07],uFog:1/8800,uNit:0,uOmb:.44},
 {uSun:sol(254,9), uSunC:[1.26,.74,.38],uAmb:[.41,.37,.41],uHor:[.98,.72,.50],uZen:[.25,.35,.58],uGlow:[.55,.27,.05],uFog:1/7000,uNit:.12,uOmb:.36},
 {uSun:sol(261,-4),uSunC:[.10,.05,.05],uAmb:[.29,.29,.41],uHor:[.80,.46,.42],uZen:[.13,.18,.38],uGlow:[.50,.16,.04],uFog:1/7000,uNit:.75,uOmb:.10},
 {uSun:sol(140,14),uSunC:[.24,.32,.48],uAmb:[.25,.31,.48],uHor:[.20,.28,.46],uZen:[.03,.06,.17],uGlow:[.05,.06,.08],uFog:1/9000,uNit:1,uOmb:.20},
 {uSun:sol(200,14),uSunC:[.13,.17,.26],uAmb:[.24,.28,.43],uHor:[.36,.32,.42],uZen:[.06,.10,.24],uGlow:[.10,.08,.08],uFog:1/7500,uNit:.9,uOmb:.10}
];
let fase=3.35,faseU=3.35;
const nomFase=()=>{const f=faseU%8;return f<.5||f>7.6?'Amanecer':f<1.5?'Mañana':f<2.5?'Mediodía':f<3.7?'Tarde':f<4.7?'Atardecer':f<5.4?'Crepúsculo':'Noche'};
const U={uT:{value:0},uFog:{value:0},uNit:{value:0},uOmb:{value:.5},uRnd:{value:null},uNoise:{value:null}};
for(const k of['uSun','uSunC','uAmb','uHor','uZen','uGlow'])U[k]={value:new T.Vector3()};
let hora=0;
function llum(k){const ob=J_()?HORES[hora].f:fase;let d=((ob-faseU+12)%8)-4;if(d<-3.9)d+=8;faseU=(faseU+d*k+8)%8;const i=Math.floor(faseU),t=faseU-i,a=DIA_[i%8],b=DIA_[(i+1)%8];
 for(const n in a){if(Array.isArray(a[n])){const o=U[n].value;if(n==='uSun'&&(i===5||i===7)){const m=t<.5?a:b;o.set(...m[n]);continue}o.set(lerp(a[n][0],b[n][0],t),lerp(a[n][1],b[n][1],t),lerp(a[n][2],b[n][2],t))}else U[n].value=lerp(a[n],b[n],t)}
 // al cambiar el sol por la luna, la luz directa se apaga un instante
 if(i===5||i===7)U.uSunC.value.multiplyScalar(Math.min(1,Math.abs(t-.5)*4));U.uSun.value.normalize()}
let J_=()=>false;
llum(1);
const GL=`
uniform vec3 uSun,uSunC,uAmb,uHor,uZen,uGlow;uniform float uT,uFog,uNit,uOmb;uniform sampler2D uRnd,uNoise;
vec3 boira(vec3 d){float s=max(dot(normalize(d),uSun),0.);return uHor+uGlow*(pow(s,5.)*.75+pow(s,60.)*.5);}
vec3 amb(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float l=length(d);float f=1.-exp(-pow(l*uFog,1.18));vec3 b=boira(d);return mix(c,mix(b*.94,mix(b,uZen,.45),.55*exp(-l*uFog*1.1)),f);}
vec3 il(vec3 c,vec3 n){float k=max(dot(n,uSun),0.);float b=max(uSun.y,0.)*.5+.12;return c*(uAmb*(.80+.30*n.y)+uSunC*vec3(1.,.86,.66)*b*.42*(1.-n.y)*.5+uSunC*k*.95);}
`;
const mat=(vs,fs,o={})=>new T.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,o.u||{}),vertexShader:GL+vs,fragmentShader:GL+fs},(({u,...r})=>r)(o)));

// ---------- escena ----------
const tela=$('#cel');
let R;
try{R=new T.WebGLRenderer({canvas:tela,antialias:false,stencil:false,depth:false,powerPreference:'high-performance'})}
catch(e){boto.textContent='Este navegador no puede mostrar 3D';throw e}
R.autoClear=true;R.outputColorSpace=T.LinearSRGBColorSpace;
const S=new T.Scene(), cam=new T.PerspectiveCamera(62,1,1.2,70000);
let dpr=Math.min(devicePixelRatio||1,mobil?1.6:1.75);
function mida(){const w=innerWidth,h=innerHeight;R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const W=Math.floor(w*dpr),H=Math.floor(h*dpr);esc.setSize(W,H);bl.forEach((b,i)=>{const k=i<2?4:14;b.setSize(Math.max(2,W/k|0),Math.max(2,H/k|0))})}
const RT=o=>new T.WebGLRenderTarget(4,4,Object.assign({type:mitja,depthBuffer:false,generateMipmaps:false},o));
const mitja=R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float')?T.HalfFloatType:T.UnsignedByteType;
const esc=RT({depthBuffer:true,stencilBuffer:true,samples:mobil?2:4}),bl=[RT(),RT(),RT(),RT()];
const qg=new T.BufferGeometry();qg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const pas2=(fs,u)=>{const m=new T.Mesh(qg,new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fs}));m.frustumCulled=false;const s=new T.Scene();s.add(m);return{s,u}},cq=new T.Camera();
const pB=pas2(`uniform sampler2D t;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)/9.);vec3 s=min(texture2D(t,u+d*float(i)).rgb,vec3(6.));if(k>.5){float l=max(s.r,max(s.g,s.b));s*=smoothstep(1.02,1.7,l);}c+=s*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`,{t:{value:null},d:{value:new T.Vector2()},k:{value:0}});
const pF=pas2(`uniform sampler2D t,a,b;uniform vec2 r;uniform float T0,N,X;
 float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
 void main(){vec3 c=texture2D(t,u).rgb;
 vec3 n1=texture2D(t,u+vec2(r.x,0.)).rgb,n2=texture2D(t,u-vec2(r.x,0.)).rgb,n3=texture2D(t,u+vec2(0.,r.y)).rgb,n4=texture2D(t,u-vec2(0.,r.y)).rgb;
 vec3 m=(n1+n2+n3+n4)*.25;float lm=L(m),d=L(c)-lm;c+=clamp(d,-.10,.10)*.35*X;
 c+=texture2D(a,u).rgb*.35+texture2D(b,u).rgb*.60;
 c*=1.05;vec3 x=max(c-.60,0.);c=min(c,vec3(.60))+.40*(1.-exp(-x/.46));
 float l=L(c);c=mix(c,c*c*(3.-2.*c),.16);c=mix(c,c*vec3(.96,1.,1.07)+vec3(0.,.004,.014),(1.-l)*.45*(1.-N));c=mix(c,c*vec3(1.03,1.,.95),l*.6*(1.-N));c=mix(vec3(L(c)),c,1.06);
 vec2 q=u-.5;c*=1.-dot(q,q)*.26;c+=(fract(sin(dot(gl_FragCoord.xy+T0,vec2(12.98,78.23)))*43758.5)-.5)*.010;gl_FragColor=vec4(c,1.);}`,{t:{value:null},a:{value:null},b:{value:null},r:{value:new T.Vector2()},T0:{value:0},N:{value:0},X:{value:1}});
function dibuixa(){
 R.setRenderTarget(esc);R.clear();R.render(S,cam);
 const f=(d,o,dx,dy,k)=>{pB.u.t.value=o.texture;pB.u.d.value.set(dx/o.width,dy/o.height);pB.u.k.value=k;R.setRenderTarget(d);R.render(pB.s,cq)};
 f(bl[0],esc,2.2,0,1);f(bl[1],bl[0],0,1.3,0);f(bl[2],bl[1],2.6,0,0);f(bl[3],bl[2],0,1.6,0);
 pF.u.t.value=esc.texture;pF.u.a.value=bl[1].texture;pF.u.b.value=bl[3].texture;pF.u.r.value.set(1/esc.width,1/esc.height);pF.u.T0.value=(U.uT.value*7)%1;pF.u.N.value=U.uNit.value;R.setRenderTarget(null);R.render(pF.s,cq)}
addEventListener('resize',mida);mida();
const posa=(m,ordre=0)=>{m.frustumCulled=false;m.renderOrder=ordre;S.add(m);return m};

{ // texturas de azar
 const a=new Uint8Array(64*64*4);for(let i=0;i<a.length;i++)a[i]=rnd()*256;
 U.rndData=a;const t=new T.DataTexture(a,64,64);t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;U.uRnd.value=t;
 const N=128,b=new Uint8Array(N*N*4),g=[];
 for(let c=0;c<4;c++){const f=new Float32Array(N*N);let am=1;for(let p=8;p<=64;p*=2){const q=new Float32Array(p*p).map(rnd);am*=.55;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*p,v=y/N*p,i=u|0,j=v|0,fu=sm(0,1,u-i),fv=sm(0,1,v-j);
   f[y*N+x]+=am*lerp(lerp(q[j*p+i],q[j*p+(i+1)%p],fu),lerp(q[(j+1)%p*p+i],q[(j+1)%p*p+(i+1)%p],fu),fv)}}g.push(f)}
 for(let i=0;i<N*N;i++)for(let c=0;c<4;c++)b[i*4+c]=clamp((g[c][i]-.18)/.88*255*1.02,0,255);
 const n=new T.DataTexture(b,N,N);n.wrapS=n.wrapT=T.RepeatWrapping;n.minFilter=T.LinearMipmapLinearFilter;n.magFilter=T.LinearFilter;n.generateMipmaps=true;n.needsUpdate=true;U.uNoise.value=n;
}
delete U.rndData;

// cielo
const cel=posa(new T.Mesh(new T.SphereGeometry(60000,32,20),mat(`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,`
varying vec3 d;void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(boira(v),uZen,1.-exp(-h*4.2));
 vec2 q=v.xz/(h+.16);float n=texture2D(uNoise,q*.045+uT*.0004).r*.6+texture2D(uNoise,q*vec2(.21,.09)-uT*.0006).g*.4;
 float n3=texture2D(uNoise,vec2(q.x*.9+q.y*.35,q.y*.16)+n*.22).b;float ci=smoothstep(.44,.95,n*.62+n3*.42)*smoothstep(.02,.26,h);c=mix(c,mix(uHor,uAmb*.9+uSunC*.62,.55),ci*.62*(1.-uNit*.75));
 float s=dot(v,uSun);c+=uSunC*(smoothstep(.99955,.9998,s)*2.4*(1.-uNit*.35)+pow(max(s,0.),700.)*.55+pow(max(s,0.),40.)*.10)*(1.+uNit*3.);
 if(uNit>.1){vec3 g=floor(v*190.);float r=fract(sin(dot(g,vec3(12.98,78.23,37.71)))*43758.5);vec3 f=fract(v*190.)-.5;c+=smoothstep(.994,1.,r)*smoothstep(.35,.0,length(f))*smoothstep(.05,.3,h)*uNit*(.6+.4*sin(uT*2.+r*900.));}
 gl_FragColor=vec4(c,1.);}`,{side:T.BackSide,depthWrite:false})),-10);

// montañas: Espadà al oeste, el Desert de les Palmes al norte
{
 const pos=[],h=[],idx=[],n1=(x,s)=>{let v=0,a=1,per=58;for(let o=0;o<7;o++){const i=Math.floor(x),f=x-i,q=k=>{const t=Math.sin((k%per+s*17.3+o*3.1)*127.1)*43758.5453;return t-Math.floor(t)};v+=a*lerp(q(i),q(i+1),f*f*(3-2*f));x*=2;per*=2;a*=.5}return v/2};
 const pic=(b,c,w)=>Math.exp(-((((b-c+540)%360-180)/w)**2));
 const capes=[[34000,.55,b=>1500*pic(b,318,16)+900*pic(b,290,30)+800*pic(b,215,14)+500*pic(b,350,20),3],[21000,.7,b=>1000*pic(b,248,24)+760*pic(b,275,22)+720*pic(b,18,16)+420*pic(b,320,34),7],[15000,.85,b=>430*pic(b,262,30)+330*pic(b,300,28)+300*pic(b,8,18)+260*pic(b,232,16),11]];
 for(const[r,k,f,s]of capes){const N=900,b0=pos.length/3;for(let i=0;i<=N;i++){const b=i/N*360,ra=b*Math.PI/180,al=f(b)*(.45+1.0*n1(b*58/360,s));
   const al2=f(b)*(.45+1.0*n1((b+.7)*58/360,s)),ll=clamp((al-al2)/140,-1,1);
   for(const y of[-60,al]){pos.push(Math.sin(ra)*r+1000,y*1.25,-Math.cos(ra)*r+1500);h.push(y/900,ll,k)}
   if(i<N){const a=b0+i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aH',new T.Float32BufferAttribute(h,3));g.setIndex(idx);
 posa(new T.Mesh(g,mat(`attribute vec3 aH;varying vec3 h,w;void main(){h=aH;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying vec3 h,w;void main(){
  float an=atan(w.x-1000.,w.z-1500.);float n=texture2D(uNoise,vec2(an*5.3+w.y*.0002,w.y*.0005)).r*.45+texture2D(uNoise,vec2(an*13.7-w.y*.0004,w.y*.0012+an)).g*.35+texture2D(uNoise,vec2(an*37.+w.y*.001,w.y*.003-an*2.)).b*.2;
  vec3 c=mix(vec3(.17,.23,.13),vec3(.36,.33,.27),smoothstep(.35,.75,n+h.x*.18))*(uAmb+uSunC*(.55+.45*h.y+1.1*(n-.47)))*1.2;
  vec3 d=w-cameraPosition;gl_FragColor=vec4(mix(boira(d)*vec3(.93,.96,1.02),c,h.z*.52*(1.-.35*smoothstep(500.,0.,w.y))),1.);}`,{side:T.DoubleSide})),-9);
}

const VIES=[[[319.9,825.8],[383.5,998.2],[431.9,1113.2],[462.1,1210.0],[541.6,1433.8],[582.7,1536.7],[639.6,1666.8],[706.2,1821.1],[773.9,1997.7],[831.8,2118.7],[866.9,2204.7],[910.5,2316.6],[949.2,2429.7],[945.8,2417.8],[1015.3,2605.4]],[[1057.7,2626.6],[1148.4,2561.8],[1357.0,2398.3],[1417.5,2343.8],[1532.4,2259.1],[1731.7,2110.5],[1937.4,1977.4],[2094.7,1850.3],[2300.4,1671.8],[2284.1,1681.5],[2399.1,1572.6],[2468.6,1500.0]],[[-808.1,-477.9],[-729.4,-424.7],[-626.5,-367.2],[-469.2,-296.4],[-330.1,-235.9],[-281.7,-218.9]]],PASSEIG=[[1895.5,2151.2],[1847.1,2217.8],[1786.6,2302.5],[1695.8,2417.4],[1635.3,2508.2],[1571.8,2617.1],[1538.5,2669.7],[1573.2,2618.9],[1524.8,2694.5],[1503.6,2752.0],[1458.2,2785.3],[1437.1,2842.8]],PESCA=[[1228.3,2917.2],[1244.6,2939.6],[1258.6,2962.6],[1284.0,2989.8],[1305.8,3016.4],[1255.5,3092.7],[1225.3,3131.4]];
let sol3;
// ---------- mapas ----------
let near,far,alt;   // clases del suelo y altura de los edificios
const claseN=(x,z)=>{const i=(x-NEAR.x)/NEAR.s|0,j=(z-NEAR.z)/NEAR.s|0;return i>=0&&j>=0&&i<NEAR.w&&j<NEAR.h&&x>=NEAR.x&&z>=NEAR.z?near[j*NEAR.w+i]:-1};
const altura=(x,z)=>{const i=(x-NEAR.x)/NEAR.s|0,j=(z-NEAR.z)/NEAR.s|0;return i>=0&&j>=0&&i<NEAR.w&&j<NEAR.h?alt[j*NEAR.w+i]/8:0};
const clase=(x,z)=>{const n=claseN(x,z);if(n>=0)return n;const i=clamp((x-FAR.x)/FAR.s|0,0,FAR.w-1),j=clamp((z-FAR.z)/FAR.s|0,0,FAR.h-1);return far[j*FAR.w+i]};
let baixat=0,total=1;
async function baixa(f){const r=await fetch(f);if(!r.ok)throw Error(f);if(!r.body)return r.blob();const l=r.body.getReader(),t=[];for(;;){const{done,value}=await l.read();if(done)break;t.push(value);baixat+=value.length;progres(Math.min(88,baixat/total*88))}return new Blob(t)}
const bmp=async(b,o={})=>{try{return await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none',...o})}catch(e){return createImageBitmap(b)}};
async function pixels(f){const im=await bmp(await baixa(f)),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height)}
const classes=d=>{const o=new Uint8Array(d.data.length/4);for(let i=0;i<o.length;i++)o[i]=(d.data[i*4]+8)>>4;return o};
const bytes=d=>{const n=d.data.length/4*3,o=new Uint8Array(n);for(let i=0,j=0;i<d.data.length;i+=4){o[j++]=d.data[i];o[j++]=d.data[i+1];o[j++]=d.data[i+2]}return o.subarray(3,3+o[0]*65536+o[1]*256+o[2])};
const gris=(d)=>{const o=new Uint8Array(d.data.length/2);for(let i=0;i<o.length/2;i++){o[i*2]=d.data[i*4];o[i*2+1]=d.data[i*4+1]}const t=new T.DataTexture(o,d.width,d.height,T.RGFormat);t.magFilter=t.minFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
let fotoMapa;
async function foto(f,mapa){const im=await bmp(await baixa(f));if(mapa){const c=$('#mapa canvas');c.getContext('2d').drawImage(im,0,0,c.width,c.height);fotoMapa=document.createElement('canvas');fotoMapa.width=1400;fotoMapa.height=1384;fotoMapa.getContext('2d').drawImage(im,0,0,1400,1384)}
 const t=new T.Texture(im);t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(mobil?6:16,R.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.onUpdate=()=>{im.close?.();t.onUpdate=null};return t}
const UF={tH:{value:null},tP:{value:null},tG:{value:null},tF:{value:null},tC:{value:null},tL:{value:null}};
// la foto aérea, de lejos a cerca. Con conexión, la de máxima resolución llega en directo del IGN; sin ella, la que viene con el juego
const BASE=`
uniform sampler2D tH,tF,tC,tL;
vec4 caixa(vec2 p,vec4 r){vec2 u=(p-r.xy)/r.zw;vec2 e=min(u,1.-u)*r.zw;return vec4(u,smoothstep(2.,45.,min(e.x,e.y)),0.);}
const vec4 rH=vec4(-1330.36,-900.48,5000.,4941.4),rP=vec4(-1336.,-680.,2457.6,1996.8),rG=vec4(300.,1190.,2457.6,2380.8),rF=vec4(-9502.96,-5105.29,20528.,13696.);
vec3 grad(vec3 c){c*=vec3(1.045,1.,.955);c=pow(max(c-.02,0.),vec3(1.30))*1.04;float l=dot(c,vec3(.3,.59,.11));return max(mix(vec3(l),c,1.10),0.);}
`;
const FB=`vec3 fotoB(vec2 p){vec4 h=caixa(p,rH);return mix(texture2D(tF,clamp((p-rF.xy)/rF.zw,.001,.999)).rgb,texture2D(tH,h.xy).rgb,h.z);}
`,FC=FB.replace('fotoB','foto0')+`uniform sampler2D tP,tG;vec3 fotoB(vec2 p){vec3 c=foto0(p);vec4 a=caixa(p,rP);c=mix(c,texture2D(tP,a.xy).rgb,a.z);a=caixa(p,rG);return mix(c,texture2D(tG,a.xy).rgb,a.z);}
`;
const FVERT=BASE+FB+'vec3 fotoV(vec2 p){return grad(fotoB(p));}\n';
let FOTO='';
function triaFoto(){
 if(!VIVA.on){FOTO=BASE+FC+'vec3 fotoV(vec2 p){return grad(fotoB(p));}\n';return}
 let d='',c='';VIVA.L.forEach((L,i)=>{Object.assign(UF,{['tV'+i]:{value:L.t},['tM'+i]:{value:L.m},['uV'+i]:{value:L.v},['uW'+i]:{value:L.w}});d+=`uniform sampler2D tV${i},tM${i};uniform vec3 uV${i};uniform vec4 uW${i};\n`;c+=`{vec2 e=abs(p-uW${i}.xy);float k=1.-smoothstep(uW${i}.z*.80,uW${i}.z*.97,max(e.x,e.y));if(k>0.&&uW${i}.w>0.){vec2 u=p*uV${i}.z+uV${i}.xy;c=mix(c,textureGrad(tV${i},u,dx*uV${i}.z,dy*uV${i}.z).rgb,k*uW${i}.w*smoothstep(.55,1.,textureLod(tM${i},u,0.).r));}}\n`});
 FOTO=BASE+FC+d+'vec3 fotoV(vec2 p){vec2 dx=dFdx(p),dy=dFdy(p);vec3 c=fotoB(p);\n'+c+'return grad(c);}\n'}
const VIVA={on:false,L:[],cua:0,fets:[],K:.7674449639791253,W:40075016.68,ox:-9345.06790779888,oz:-4849911.594937945,
 url:(z,x,y)=>`https://www.ign.es/wmts/pnoa-ma?layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg&TileMatrix=${z}&TileCol=${x}&TileRow=${y}`,
 url2:(z,x,y)=>`https://tms-pnoa-ma.idee.es/1.0.0/pnoa-ma/${z}/${x}/${(1<<z)-1-y}.jpeg`,
 async baixa(z,x,y,o,n=0){const r=await fetch(z<20&&(x+y+n)%2?this.url2(z,x,y):this.url(z,x,y),o);if(!r.ok)throw Error(r.status);const b=await r.blob();if(!/image/.test(b.type))throw Error('no es imagen');const m=[await bmp(b)];
  for(let k=1;k<6;k++){const w=256>>k;try{m.push(await createImageBitmap(m[k-1],{resizeWidth:w,resizeHeight:w,resizeQuality:'medium'}))}catch(e){const c=document.createElement('canvas');c.width=c.height=w;c.getContext('2d').drawImage(m[k-1],0,0,w,w);m.push(c)}}return m},
 async prova(){if(navigator.onLine===false||!R.capabilities.isWebGL2)return;try{const a=new AbortController(),t=setTimeout(()=>a.abort(),5000);await this.baixa(17,65505,49673,{signal:a.signal});clearTimeout(t);this.on=true}catch(e){return}
  const gran=Math.min(R.capabilities.maxTextureSize/256,16),N=mobil?((navigator.deviceMemory||6)>=6?12:10):gran;
  for(const[z,n]of [[15,8],[17,N],[19,N]])this.L.push(this.nivell(z,n))},
 nivell(z,N){const g=R.getContext(),n=2**z,s=n/(this.W*this.K),cx=(this.ox/this.W+.5)*n,cz=(.5+this.oz/this.W)*n,bx=Math.floor(cx/N)*N,bz=Math.floor(cz/N)*N;
  const t=new T.Texture(),p=R.properties.get(t),id=g.createTexture();R.state.bindTexture(g.TEXTURE_2D,id);g.texStorage2D(g.TEXTURE_2D,6,g.RGBA8,N*256,N*256);
  for(const[a,b]of[[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.REPEAT],[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);
  const an=R.extensions.get('EXT_texture_filter_anisotropic');if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(mobil?6:16,R.capabilities.getMaxAnisotropy()));
  p.__webglTexture=id;p.__webglInit=true;
  const d=new Uint8Array(N*N*4),m=new T.DataTexture(d,N,N);m.wrapS=m.wrapT=T.RepeatWrapping;m.minFilter=m.magFilter=T.LinearFilter;m.needsUpdate=true;
  return{z,N,s,cx,cz,id,t,m,d,mida:1/s,slot:Array.from({length:N*N},()=>({x:-1,y:-1,e:0,f:0,n:0})),v:new T.Vector3((cx-bx)/N,(cz-bz)/N,s/N),w:new T.Vector4(0,0,0,1),k:''}},
 mou(dt){if(!this.on)return;const g=R.getContext();
  this.L.forEach((L,i)=>{const mig=L.N/2*L.mida,av=mig*(L.z>18?.42:.30),x=cam.position.x+Math.sin(E.h)*av,z=cam.position.z-Math.cos(E.h)*av,tx=Math.round(x*L.s+L.cx),ty=Math.round(z*L.s+L.cz);
   if(L.z===20)L.w.w=clamp(L.w.w+(P.y<115?dt:-dt),0,1);
   if(L.k!==tx+','+ty&&(L.z!==20||P.y<130)){L.k=tx+','+ty;L.w.x=(tx-L.cx)/L.s;L.w.y=(ty-L.cz)/L.s;L.w.z=mig;
    for(let b=ty-L.N/2;b<ty+L.N/2;b++)for(let a=tx-L.N/2;a<tx+L.N/2;a++){const q=L.slot[(b%L.N+L.N)%L.N*L.N+(a%L.N+L.N)%L.N];if(q.x!==a||q.y!==b){q.c?.abort();Object.assign(q,{x:a,y:b,e:1,f:0,n:0,c:null,t:0})}}L.brut=true}
   for(let k=0;k<L.slot.length;k++){const q=L.slot[k];if(q.e===3&&q.f<1){q.f=Math.min(1,q.f+dt*2.2);L.brut=true}const v=q.f*255|0;if(L.d[k*4]!==v){L.d[k*4]=v;L.brut=true}}
   if(L.brut){L.m.needsUpdate=true;L.brut=false}});
  // sube a la gráfica unas pocas por fotograma
  for(let u=0;u<(viu?2:99)&&this.fets.length;u++){const{L,q,k,x,y,m}=this.fets.shift();if(q.x===x&&q.y===y){R.state.bindTexture(g.TEXTURE_2D,L.id);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,4);const X=k%L.N,Y=k/L.N|0;m.forEach((b,l)=>g.texSubImage2D(g.TEXTURE_2D,l,X*(256>>l),Y*(256>>l),g.RGBA,g.UNSIGNED_BYTE,b));R.state.unbindTexture();q.e=3;if(!viu)q.f=1}for(const b of m)b.close?.()}
  // pide las que faltan, primero las más cercanas
  if(this.cua<20&&(this.rel=(this.rel||0)-dt)<0){this.rel=.08;const l=[];this.L.forEach((L,i)=>L.slot.forEach((q,k)=>{if(q.e===1&&(q.t||0)<temps){const dx=(q.x+.5-L.cx)/L.s-cam.position.x,dz=(q.y+.5-L.cz)/L.s-cam.position.z;const D_=Math.hypot(dx,dz);l.push([D_/L.mida*(1.45-.45*(dx*Math.sin(E.h)-dz*Math.cos(E.h))/(D_+1))+(L.z===20?5:L.z===19?1:0),L,q,k])}}));l.sort((a,b)=>a[0]-b[0]);
   for(const[,L,q,k]of l.slice(0,20-this.cua)){const{x,y}=q,c=q.c=new AbortController();q.e=2;this.cua++;this.baixa(L.z,x,y,{signal:c.signal},q.n).then(m=>this.fets.push({L,q,k,x,y,m})).catch(()=>{if(q.x===x&&q.y===y){q.n++;q.e=q.n>4?4:1;q.t=temps+q.n*2}}).finally(()=>this.cua--)}}},
 falten(){return this.on?this.fets.length+this.cua+this.L.reduce((s,L)=>s+L.slot.filter(q=>q.e===1||q.e===2).length,0):0}};
function terreny(){
 const rs=[0,60,160,400,1000,2600,6500,16000,42000],N=40,p=[],ix=[];
 rs.forEach((r,j)=>{for(let i=0;i<N;i++){const a=i/N*Math.PI*2;p.push(Math.cos(a)*r,0,Math.sin(a)*r);if(j){const A=(j-1)*N,B=j*N,k=(i+1)%N;ix.push(A+i,A+k,B+i,A+k,B+k,B+i)}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
 sol3=posa(new T.Mesh(g,mat(`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,FOTO+`
 varying vec3 w;
 void main(){
  float px=max(length(dFdx(w.xz)),length(dFdy(w.xz)));vec3 vd=cameraPosition-w;float l=length(vd);vd/=l;
  vec4 h=caixa(w.xz,rH);float ob=mix(.6,texture2D(tC,h.xy).g,h.z);float d=(texture2D(tL,clamp((w.xz-rF.xy)/rF.zw,.001,.999)).r*255.-100.);d=mix(d,texture2D(tC,h.xy).r*255.-100.,smoothstep(0.,.4,h.z));
  vec2 eF=abs((w.xz-rF.xy)/rF.zw-.5)-.5;float forav=smoothstep(0.,.05,max(eF.x,eF.y));
  vec3 n1=texture2D(uNoise,w.xz*.0021).rgb,n2=texture2D(uNoise,w.xz*.031).rgb;
  vec3 f=fotoV(w.xz);vec3 c;
  float ona=sin(uT*.55+n2.g*5.+w.x*.03)*1.6;float mar=smoothstep(-1.2,1.2,d-ona*.5);
  vec3 te=f;
  float ve=smoothstep(.0,.10,2.*f.g-f.r-f.b);float a=smoothstep(.22,.03,px)*.62;
  if(a>0.){float q=texture2D(uNoise,w.xz*.19).r*.5+texture2D(uNoise,w.xz*.73).g*.5;float q2=texture2D(uNoise,w.xz*2.1).b;te*=mix(1.,mix(.72+.56*q,.52+.72*q+.24*q2,ve),a);}
  te=mix(te,vec3(.21,.29,.16),forav);
  te*=mix(1.,.74,smoothstep(-7.,-.5,d)*(1.-mar)*step(-9.,d));
  te=il(te,vec3(0.,1.,0.))*mix(1.42,1.12,smoothstep(.1,.5,uSun.y));
  float ur=smoothstep(.10,.0,abs(f.r-f.b)-.02)*smoothstep(.36,.5,f.r);te+=uNit*ur*vec3(.20,.115,.04)*(.2+1.1*n2.r*n1.g);
  c=te;
  if(mar>0.){
   vec2 q=w.xz;
   vec2 A=texture2D(uNoise,q*.0105+vec2(uT*.006,uT*.004)).rg-.5,B=texture2D(uNoise,q*.043+vec2(-uT*.012,uT*.016)).ba-.5,C=texture2D(uNoise,q*.17+vec2(uT*.03,-uT*.024)).rg-.5,M=texture2D(uNoise,q*.0014+uT*.0008).rg-.5;
   vec2 k=A*.20+B*.24*exp(-px*.10)+C*.20*exp(-px*.55)+M*.10;vec3 n=normalize(vec3(k.x,1.,k.y));
   float fr=.02+.98*pow(1.-max(dot(n,vd),0.),5.);vec3 r=reflect(-vd,n);r.y=abs(r.y)+.02;
   float fo=max(d,0.)+n1.r*26.-12.;
   vec3 fons=mix(vec3(.045,.17,.27),vec3(.06,.36,.42),exp(-max(fo,0.)/34.));fons=mix(fons,f*.9+vec3(0.,.03,.03),.55*h.z);fons=mix(fons,vec3(.34,.52,.47),exp(-max(d,0.)/5.)*.5*ob);
   vec3 base=fons*(uAmb*1.35+uSunC*(.38+.62*max(uSun.y,0.)));
   base+=vec3(.02,.10,.09)*uSunC*pow(max(dot(-vd.xz,uSun.xz),0.),2.)*(.4+A.x*1.5);
   vec3 ce=mix(boira(r),uZen,1.-exp(-r.y*3.2));c=mix(base,ce,clamp(fr,0.,.9));
   float sp=max(dot(normalize(r),uSun),0.);float gl=texture2D(uNoise,q*.31+uT*.05).a;c+=uSunC*(pow(sp,420.)*7.*smoothstep(.35,.75,gl)+pow(sp,60.)*.35+pow(sp,9.)*.06);
   float on=sin(d*.30+uT*.75+n2.r*3.+n1.g*7.);
   float es=smoothstep(.80,1.,on)*smoothstep(24.,6.,d)*smoothstep(.35,.7,n2.g+.08)*.8+smoothstep(3.6,.4,d-ona)*.9*smoothstep(.2,.55,n2.b+.15);es*=ob;
   float qu=texture2D(uNoise,q*.11).r;c=mix(c,(uAmb+uSunC*.85)*vec3(1.),clamp(es*(.35+1.1*qu),0.,1.)*.8);
   c=mix(te,c,mar);
  }
  gl_FragColor=vec4(amb(c,w),1.);}`,{u:UF})),-8);
 sol3.material.side=T.DoubleSide;
}

// ---------- edificios del Catastro ----------
const OMBRA={transparent:true,depthWrite:false,stencilWrite:true,stencilFunc:T.EqualStencilFunc,stencilRef:0,stencilZPass:T.IncrementStencilOp,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
const TIRA=`vec3 tira(vec3 p){float y=max(uSun.y,.24);p.xz-=uSun.xz/length(uSun.xz)*p.y*min(sqrt(1.-y*y)/y,3.2);p.y=.12;return p;}`;
const FOSC=`varying vec3 w;void main(){float f=length(w-cameraPosition);gl_FragColor=vec4(uZen*.10,uOmb*exp(-f*.00016));}`;
let casesOmbra;
function edificis(b){
 const L=[];let i=0;const u=()=>{const v=b[i]*256+b[i+1];i+=2;return v},s8=v=>v>127?v-256:v;
 while(i<b.length){const n=b[i]&127,t=b[i]>>7,h=b[i+1]/8*.86,lu=b[i+2],sa=b[i+3];i+=4;let x=u(),z=u();const p=[x/5-2000,z/5-2000];
  for(let k=1;k<n;k++){if(b[i]===128&&b[i+1]===128){i+=2;x=u();z=u()}else{x+=s8(b[i]);z+=s8(b[i+1]);i+=2}p.push(x/5-2000,z/5-2000)}L.push({p,t,h,lu,sa,r:rnd()})}
 const c=document.createElement('canvas');c.width=NEAR.w;c.height=NEAR.h;const g=c.getContext('2d',{willReadFrequently:true});g.setTransform(.5,0,0,.5,-NEAR.x/2,-NEAR.z/2);
 for(const e of[...L].sort((a,b)=>a.h-b.h)){const v=e.h*8|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();for(let k=0;k<e.p.length;k+=2)g.lineTo(e.p[k],e.p[k+1]);g.fill()}
 const d=g.getImageData(0,0,c.width,c.height).data;alt=new Uint8Array(c.width*c.height);for(let k=0;k<alt.length;k++)alt[k]=d[k*4];
 const po=[],no=[],uv=[],q=[],ix=[];let nv=0;
 const V4=(P,N,W,Q)=>{for(let k=0;k<P.length;k+=3){po.push(P[k],P[k+1],P[k+2]);no.push(N[0]*127,N[1]*127,N[2]*127);uv.push(W[k/3*2],W[k/3*2+1]);q.push(...Q)}const a=nv;nv+=P.length/3;return a};
 const quad=a=>ix.push(a,a+1,a+2,a,a+2,a+3);
 for(const e of L){const p=e.p,n=p.length/2,r=e.r*255|0;let A=0;for(let k=0;k<n;k++){const j=(k+1)%n;A+=p[k*2]*p[j*2+1]-p[j*2]*p[k*2+1]}A=Math.abs(A/2);
  const nau=A>420&&e.h<13?1:0,Qw=[r,nau?200:0,clamp(e.lu,0,255),Math.min(255,e.h*8)],Qr=[r,100,e.sa,0];
  let top=[],eb=e.h;
  if(e.t){const dp=Math.hypot(p[2]-p[4],p[3]-p[5]),ri=nau?Math.min(3.2,dp*.07):Math.min(1.9,dp*.15);eb=e.h-ri*.45;const y1=eb+ri,m=[(p[2]+p[4])/2,(p[3]+p[5])/2,(p[6]+p[0])/2,(p[7]+p[1])/2];
   const f=(a,b,c2,d2)=>{const e1=[p[b*2]-p[a*2],p[b*2+1]-p[a*2+1]],l=Math.hypot(...e1)||1,nx=e1[1]/l,nz=-e1[0]/l,s=Math.atan2(ri,dp/2);quad(V4([p[a*2],eb,p[a*2+1],p[b*2],eb,p[b*2+1],c2[0],y1,c2[1],d2[0],y1,d2[1]],[nx*Math.sin(s),Math.cos(s),nz*Math.sin(s)],[0,0,l,0,l,dp/2,0,dp/2],Qr))};
   f(0,1,[m[0],m[1]],[m[2],m[3]]);f(2,3,[m[2],m[3]],[m[0],m[1]]);
   for(const[a,b,x,z]of[[1,2,m[0],m[1]],[3,0,m[2],m[3]]]){const l=dp,nx=(p[b*2+1]-p[a*2+1])/l,nz=-(p[b*2]-p[a*2])/l,k=V4([p[a*2],eb,p[a*2+1],p[b*2],eb,p[b*2+1],x,y1,z],[nx,0,nz],[0,eb,l,eb,l/2,y1],[Qw[0],Qw[1],Qw[2],0]);ix.push(k,k+1,k+2)}
  }else{const v=[];for(let k=0;k<n;k++)v.push(new T.Vector2(p[k*2],p[k*2+1]));let tr;try{tr=T.ShapeUtils.triangulateShape(v,[])}catch(x){tr=[]}
   const P=[],W=[];for(const a of v){P.push(a.x,e.h,a.y);W.push(a.x,a.y)}const a=V4(P,[0,1,0],W,Qr);for(const t of tr)ix.push(a+t[0],a+t[1],a+t[2])}
  const cim=e.t?eb:e.h+(nau?.3:.45);
  for(let k=0;k<n;k++){const j=(k+1)%n,x0=p[k*2],z0=p[k*2+1],x1=p[j*2],z1=p[j*2+1],l=Math.hypot(x1-x0,z1-z0);if(l<.35)continue;const nx=(z1-z0)/l,nz=-(x1-x0)/l;
   let baix=99;for(const f of l<4?[.5]:[.15,.5,.85])for(const o of[1.6,2.6])baix=Math.min(baix,altura(lerp(x0,x1,f)+nx*o,lerp(z0,z1,f)+nz*o));if(baix>=cim-.4)continue;if(baix<2.4)baix=0;
   quad(V4([x0,baix,z0,x1,baix,z1,x1,cim,z1,x0,cim,z0],[nx,0,nz],[0,baix,l,baix,l,cim,0,cim],[Qw[0],Qw[1],Qw[2],Math.min(255,l*4)]))}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(new Float32Array(po),3));G.setAttribute('aN',new T.BufferAttribute(new Int8Array(no),3,true));G.setAttribute('aU',new T.BufferAttribute(new Float32Array(uv),2));G.setAttribute('aQ',new T.BufferAttribute(new Uint8Array(q),4,true));G.setIndex(new T.BufferAttribute(new Uint32Array(ix),1));
 posa(new T.Mesh(G,mat(`attribute vec3 aN;attribute vec2 aU;attribute vec4 aQ;varying vec3 w,N;varying vec2 U;varying vec4 Q;void main(){w=position;N=aN;U=aU;Q=aQ;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,FOTO+`
 varying vec3 w,N;varying vec2 U;varying vec4 Q;
 float H(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
 vec3 pal(float q){if(q<.26)return vec3(.93,.91,.86);if(q<.44)return vec3(.90,.83,.70);if(q<.56)return vec3(.86,.72,.55);if(q<.63)return vec3(.80,.64,.53);if(q<.655)return vec3(.68,.47,.37);if(q<.82)return vec3(.84,.85,.83);if(q<.92)return vec3(.91,.87,.75);return vec3(.76,.74,.70);}
 void main(){vec3 n=normalize(N);float px=max(length(dFdx(U)),length(dFdy(U)));vec3 c;float em=0.;
  if(Q.y>.3&&Q.y<.5){ // tejado: la foto
   c=fotoV(w.xz);c=min(c,vec3(.80,.78,.74));c=mix(c,c*vec3(1.02,.95,.88),smoothstep(.02,.12,c.r-c.b));float te=smoothstep(.45,.75,Q.z)*step(n.y,.9995);
   float a=smoothstep(.16,.03,px);if(a>0.){float o=n.y<.9995?.93+.12*sin(U.x*24.):1.;c*=mix(1.,o*(.90+.20*texture2D(uNoise,w.xz*.6).r),a);}
   c=il(c,normalize(n+vec3(0.,.35,0.)))*mix(1.30,1.06,smoothstep(.1,.5,uSun.y));}
  else{
   float nau=step(.7,Q.y),r=Q.x;vec3 p=mix(pal(fract(r*7.31)),vec3(.80,.79,.76)*(.92+.16*r),nau);c=p;
   float amp=Q.w*63.75;float mit=step(5.,amp);
   float nf=max(1.,floor(amp/2.9+.3)),pas=max(amp,.5)/nf;vec2 g=vec2(U.x/pas,(U.y-.15)/3.);vec2 f=fract(g),id=floor(g);float h=H(id+floor(r*913.)),h2=H(id.yx+r*77.);
   float ok=step(2.2,amp)*(1.-nau);float pb=step(id.y,.5);
   vec2 aa=vec2(px/pas,px/3.)*.7+.008;float al=pb>.5?.02:(h2>.55?.05:.28),am=(pb>.5?.30:.21)*min(1.,2.9/pas);
   float v=smoothstep(.5-am-aa.x,.5-am+aa.x,f.x)*smoothstep(.5+am+aa.x,.5+am-aa.x,f.x)*smoothstep(al-aa.y,al+aa.y,f.y)*smoothstep(.76+aa.y,.76-aa.y,f.y)*ok;
   float mk=smoothstep(.5-am-.05-aa.x,.5-am-.05+aa.x,f.x)*smoothstep(.5+am+.05+aa.x,.5+am+.05-aa.x,f.x)*smoothstep(al-.03-aa.y,al-.03+aa.y,f.y)*smoothstep(.80+aa.y,.80-aa.y,f.y)*ok;
   float ll=smoothstep(.5,1.7,px);
   c*=.90+.16*texture2D(uNoise,vec2(U.x*.07+r*9.,U.y*.05)).r+.05*texture2D(uNoise,U*.5).g;
   c*=1.-.16*smoothstep(1.6,.0,U.y)-.10*smoothstep(.6,.9,texture2D(uNoise,vec2(U.x*.35,U.y*.02+r)).b);
   c=mix(c,c*1.10+.02,(mk-v)*(1.-ll));
   vec3 vi=h<.34?mix(vec3(.15,.18,.21),uHor*.62,.25+.35*max(0.,1.-abs(dot(n,normalize(cameraPosition-w))))):(h<.56?p*vec3(.66,.60,.54):(h<.86?p*.84:vec3(.30,.37,.31)));
   vi*=pb>.5?.8:1.;if(h>=.34)vi*=.88+.12*sin(f.y*90.)*(1.-smoothstep(.02,.1,px));
   float ombr=smoothstep(.76,.66,f.y);v*=1.-.0*ombr;c=mix(c,vi,mix(v*.74,.14*ok,ll));
   float bal=step(.55,h2)*(1.-pb)*ok*(1.-ll);float bx=smoothstep(.5-am-.1,.5-am-.08,f.x)*smoothstep(.5+am+.1,.5+am+.08,f.x);
   c=mix(c,c*.55,bal*bx*smoothstep(.0,.03,f.y)*smoothstep(.36,.33,f.y)*(.45+.4*step(.5,fract(U.x*7.))));c=mix(c,p*1.02,bal*bx*smoothstep(.04,.02,f.y));
   c=mix(c,p*.78,step(f.y,.035)*(1.-pb)*(1.-ll)*.5*ok);
   em=(h<.34?1.:.0)*v;em=mix(em*step(.35,h2),.10*ok,ll);
   if(nau>.5){c*=.93+.07*step(.12,fract(U.x*.8))*(1.-smoothstep(.1,.5,px));float po=step(abs(fract(U.x/14.)-.5),.16)*step(U.y,3.6);c=mix(c,vec3(.36,.42,.46),po*.8*(1.-ll));}
   float oc=mix(.66,1.,smoothstep(0.,8.,U.y));c=il(c*.98,n)*oc;}
  c+=uNit*em*mix(vec3(1.4,.82,.34),vec3(1.2,1.,.72),fract(Q.x*17.));
  gl_FragColor=vec4(amb(c,w),1.);}`,{u:UF,side:T.DoubleSide})),1);
 casesOmbra=posa(new T.Mesh(G,mat(TIRA+`varying vec3 w;void main(){w=tira(position);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,FOSC,OMBRA)),-2)}
function veins(){ // volúmenes sencillos en los pueblos de alrededor
 const A=[],B=[];let t=0;for(let i=0;i<60000&&t<2600;i++){const x=FAR.x+rnd()*FAR.w*FAR.s,z=FAR.z+rnd()*FAR.h*FAR.s;if(x>NEAR.x-20&&x<NEAR.x+5020&&z>NEAR.z-20&&z<NEAR.z+4960)continue;const c=clase(x,z);if(c!==4&&c!==7)continue;t++;A.push(x,z,5+rnd()*9,rnd());B.push(10+rnd()*10,10+rnd()*10,.7+rnd()*.2)}
 const g=new T.InstancedBufferGeometry(),b=new T.BoxGeometry(1,1,1);b.translate(0,.5,0);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.normal=b.attributes.normal;g.setAttribute('iA',new T.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('iB',new T.InstancedBufferAttribute(new Float32Array(B),3));g.instanceCount=t;
 posa(new T.Mesh(g,mat(`attribute vec4 iA;attribute vec3 iB;varying vec3 w,N;varying float r;void main(){float c=cos(iB.z),s=sin(iB.z);vec3 p=position*vec3(iB.x,iA.z,iB.y);w=vec3(iA.x+p.x*c-p.z*s,p.y,iA.y+p.x*s+p.z*c);N=vec3(normal.x*c-normal.z*s,normal.y,normal.x*s+normal.z*c);r=iA.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,FOTO+`varying vec3 w,N;varying float r;void main(){vec3 c=N.y>.5?fotoV(w.xz)*1.3:mix(vec3(.86,.80,.70),vec3(.74,.58,.48),r);gl_FragColor=vec4(amb(il(c,N),w),1.);}`,{u:UF})),1)}

// ---------- modelos de color liso ----------
class Peça{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 v(p,n,c){this.p.push(...p);this.n.push(...n);this.c.push(...c);return this.p.length/3-1}
 geo(g,m,c){const N=new T.Matrix3().getNormalMatrix(m),P=g.attributes.position,Q=g.attributes.normal,b=this.p.length/3,v=new T.Vector3();const k=c.length>3?c:[...c,0];
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(Q,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);this.c.push(...k)}
  const I=g.index?g.index.array:[...Array(P.count).keys()];for(const i of I)this.i.push(b+i);return this}
 m(x,y,z,ry=0,rx=0,rz=0,s=[1,1,1]){return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(...s))}
 caixa(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return this.geo(CX,this.m(x,y,z,ry,rx,rz,[w,h,d]),c)}
 tub(x,y,z,r0,r1,h,c,n=8,ry=0,rx=0,rz=0){return this.geo(new T.CylinderGeometry(r1,r0,h,n),this.m(x,y,z,ry,rx,rz),c)}
 bola(x,y,z,rx,ry,rz,c,n=8,rot=0){return this.geo(new T.SphereGeometry(1,n,Math.max(5,n*.7|0)),this.m(x,y,z,0,rot,0,[rx,ry,rz]),c)}
 fi(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('aC',new T.Float32BufferAttribute(this.c,4));g.setIndex(this.i);return g}}
const CX=new T.BoxGeometry(1,1,1);
const LLIS=()=>mat(`attribute vec4 aC;varying vec3 w,N;varying vec4 C;void main(){C=aC;w=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `varying vec3 w,N;varying vec4 C;void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 cb=C.rgb;if(C.a<.05){vec3 q=abs(n);vec2 g=q.y>.6?w.xz:(q.x>q.z?w.zy:w.xy);cb*=.80+.26*texture2D(uNoise,g*.085).r+.16*texture2D(uNoise,g*.6).g;}vec3 c=il(cb,n);if(C.a>.75)c=C.rgb*(uAmb*1.05+uSunC*(.42+.42*abs(dot(n,uSun))))+C.rgb*uNit*.20;else c+=C.rgb*uNit*C.a*2.;gl_FragColor=vec4(amb(c,w),1.);}`,{side:T.DoubleSide});
const ombraM=()=>mat(TIRA+`varying vec3 w;void main(){w=tira((modelMatrix*vec4(position,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,FOSC,OMBRA);


function monuments(barques){
 const o=new Peça(),pedra=[.80,.70,.54],clar=[.88,.80,.65],teula=[.70,.52,.36],blau=[.16,.27,.50],fosc=[.22,.19,.17];
 // Templat: base cuadrada, caña octogonal, campanas y remate
 o.caixa(0,6,0,10.4,12,10.4,pedra);o.caixa(0,12.3,0,11.2,.7,11.2,clar);
 const oc=(y,r,h,c)=>o.tub(0,y+h/2,0,r,r,h,c,8,Math.PI/8);
 oc(12.6,5.2,11,pedra);oc(23.6,5.7,.7,clar);oc(24.3,5.1,9,pedra);oc(33.3,5.8,.9,clar);oc(34.2,4.8,8,pedra);oc(42.2,5.7,.9,clar);oc(43.1,3.2,3.4,clar);oc(46.5,3.7,.4,pedra);oc(46.9,2.1,2.2,pedra);
 o.tub(0,50,0,2.1,.2,1.9,teula,8);o.tub(0,51.6,0,.08,.08,1.8,fosc,4);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;o.caixa(Math.sin(a)*4.45,38,Math.cos(a)*4.45,1.7,4.6,.5,[.14,.11,.09,.25],a);o.tub(Math.sin(a)*5.4,44,Math.cos(a)*5.4,.35,.1,1.9,clar,5)}
 for(const a of[Math.PI,0])o.tub(Math.sin(a)*4.8,29,Math.cos(a)*4.8,1.5,1.5,.4,[.95,.93,.85,.4],16,a,Math.PI/2);
 // basílica del Salvador, con las medidas de la foto y la altura del LiDAR
 const by=-.035;o.caixa(22,8.6,-.4,32,17.2,18.4,pedra,by);for(const s of[1,-1])o.caixa(22,17.7,-.4+s*4.7,32.6,.5,9.9,teula,by,s*.16);
 const ab=(r,h,c)=>o.geo(new T.CylinderGeometry(r,r,h,16,1,false,-.1,Math.PI+.2),o.m(38,h/2,-1.4),c);ab(9,17.2,pedra);o.geo(new T.CylinderGeometry(.5,9.4,1.8,16,1,true,-.1,Math.PI+.2),o.m(38,18.1,-1.4),teula);
 ab(14.6,8.6,clar);for(let i=0;i<7;i++){const a=.15+i*.47;o.caixa(38+Math.sin(a)*13.6,7.5,-1.4+Math.cos(a)*13.6,1.3,15,4.4,pedra,a)}
 for(let i=0;i<5;i++)o.caixa(9+i*7.4,6.5,-10.6+i*.25,1.4,13,3,pedra,by);
 o.caixa(38,4.6,13.4,40,9.2,8.2,clar,by);o.caixa(9.5,6.4,18,19,12.8,18.4,clar,by);
 o.tub(9,14.4,13.8,5.4,5.4,3.4,clar,8,Math.PI/8);o.bola(9,16,13.8,5.3,4.9,5.3,blau,18);for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let k=0;k<5;k++){const e=.12+k*.29;o.caixa(9+Math.sin(a)*Math.cos(e)*5.36,16+Math.sin(e)*4.98,13.8+Math.cos(a)*Math.cos(e)*5.36,.28,.25,1.5,[.86,.88,.92],a,-(Math.PI/2-e)+Math.PI/2)}}o.tub(9,21.6,13.8,.7,.5,1.8,clar,8);o.tub(9,23,13.8,.06,.06,1.6,fosc,4);
 // Torre del Mar
 o.caixa(2591,7,1233,6.4,14,6.4,pedra,.7);o.caixa(2591,14.2,1233,7.2,.9,7.2,clar,.7);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1],[1,0],[-1,0]])o.caixa(2591+(a*Math.cos(.7)+b*Math.sin(.7))*3.1,15.2,1233+(-a*Math.sin(.7)+b*Math.cos(.7))*3.1,1.1,1.2,1.1,pedra,.7);
 // faros
 const far=(x,z,h,c)=>{o.tub(x,1.6,z,3.4,3.2,3.2,[.85,.84,.80],10);o.tub(x,3+h/2,z,1.5,1.05,h,c,12);o.tub(x,3.2+h,z,1.7,1.7,.5,[.9,.9,.88],12);o.tub(x,4.3+h,z,.8,.8,1.8,[Math.min(1,c[0]+.2),Math.min(1,c[1]+.2),Math.min(1,c[2]+.2),.7],8);o.tub(x,5.6+h,z,1,.1,.8,c,8)};
 far(1431,3563,10,[.08,.50,.27]);far(1272,3448,9,[.78,.14,.11]);far(1818,3196,7,[.16,.16,.17]);
 // rocas de espigones y diques, sólo donde la foto tiene tierra
 const gro=[[[2387,1792],[2530,1925],[-1,-.4,.4,1]],[[1984,2250],[2229,2378],[-1,-.4,.4,1]],[[2550,1508],[2603,1544],[-.8,0,.8]],[[1488,3149],[1498,3454],[-1.5,-1.1,-.7]],[[1498,3454],[1429,3578],[-1.5,-1.1,-.7]],[[1508,3149],[1832,3200],[-1,-.3,.4,1]],[[680,3062],[1152,3452],[1.5,1.1,.8]],[[1152,3452],[1278,3462],[1.4,1]]];
 gro.forEach(([a,b,f])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;for(let s=0;s<L;s+=2.7)for(const k of f){const t=(s+rnd()*2)/L,x=lerp(a[0],b[0],t)+nx*(k*7+rnd()*2-1),z=lerp(a[1],b[1],t)+nz*(k*7+rnd()*2-1);if(claseN(x,z)===0&&rnd()<.75)continue;const r=1.1+rnd()*1.4,g=.55+rnd()*.17;o.caixa(x,r*.35,z,r*1.7,r*1.3,r*1.5,[g,g*.97,g*.90],rnd()*3,rnd(),rnd())}});
 // barcos en su amarre de la foto
 const vaixell=(x,z,a,l,w,c,tipus)=>{const N=9,ca=Math.cos(a),sa=Math.sin(a),pt=(X,Y,Z)=>[x+X*ca-Z*sa,Y,z+X*sa+Z*ca],am=t=>w/2*(t<.35?.80+.57*t:Math.sqrt(Math.max(0,1-((t-.35)/.65)**2.4))),h=t=>l*.075+.35+l*.035*t*t;
  const cara=(q,C)=>{const A=V(q[0]),n=V(q[2]).sub(A).cross(V(q[1]).sub(A)).normalize(),k=q.map(p=>o.v(p,[n.x,n.y,n.z],[...C,0]));for(let i=2;i<q.length;i++)o.i.push(k[0],k[i-1],k[i])};
  for(let i=0;i<N;i++){const t=i/N,u=(i+1)/N,X=(t-.5)*l,Y=(u-.5)*l;for(const s of[1,-1]){cara([pt(X,-.2,s*am(t)*.72),pt(Y*.97,-.2,s*am(u)*.72),pt(Y,h(u),s*am(u)),pt(X,h(t),s*am(t))],i%1?c:c);cara([pt(X,h(t)*.98,0),pt(Y,h(u)*.98,0),pt(Y,h(u)*.98,s*am(u)),pt(X,h(t)*.98,s*am(t))],[.78,.70,.58])}}
  cara([pt(-l/2,-.2,-am(0)*.72),pt(-l/2,-.2,am(0)*.72),pt(-l/2,h(0),am(0)),pt(-l/2,h(0),-am(0))],c);
  const bx=(X,Y,Z,L,H,W,C)=>{const p=pt(X,Y,Z);o.caixa(p[0],p[1],p[2],L,H,W,C,-a)};
  if(tipus===0){bx(.02*l,h(.5)+.28,0,l*.36,.55,w*.52,[.93,.93,.91]);bx(.02*l,h(.5)+.34,0,l*.30,.24,w*.54,[.12,.16,.2]);const m=pt(.1*l,0,0);o.tub(m[0],l*.62+.5,m[2],.09,.06,l*1.18,[.84,.85,.87],5);bx(-.12*l,h(.4)+1.25,0,l*.42,.26,.30,[.16,.30,.48]);bx(.1*l,l*.75,0,.05,.05,w*.7,[.84,.85,.87])}
  else if(tipus===1){bx(-.02*l,h(.5)+.55,0,l*.42,1.1,w*.66,[.95,.95,.94]);bx(.0,h(.5)+.72,0,l*.40,.42,w*.68,[.10,.14,.18]);bx(-.06*l,h(.5)+1.35,0,l*.30,.14,w*.62,[.95,.95,.94]);if(l>16){bx(-.08*l,h(.5)+2,0,l*.26,1.1,w*.5,[.95,.95,.94]);bx(-.07*l,h(.5)+2.1,0,l*.25,.4,w*.52,[.1,.14,.18])}}
  else{bx(.18*l,h(.6)+1.3,0,l*.18,2.6,w*.55,[.94,.93,.88]);bx(.19*l,h(.6)+1.8,0,l*.185,.6,w*.57,[.12,.15,.18]);const m=pt(-.05*l,0,0);o.tub(m[0],3.6,m[2],.11,.07,6.6,[.55,.42,.28],5);bx(-.32*l,h(.2)+1.6,0,.2,3.2,w*.7,[.5,.45,.4]);bx(-.2*l,h(.2)+.4,0,l*.18,.7,w*.5,[.15,.42,.40])}};
 for(const[x,z,l,w,a]of barques){const d=claseN(x+Math.cos(a)*l*.75,z+Math.sin(a)*l*.75)===0;vaixell(x,z,d?a:a+Math.PI,l,Math.max(w,l*.26),rnd()<.86?[.95,.95,.94]:[.10,.19,.33],l>14?1:(rnd()<.72?0:1))}
 PESCA.forEach(([x,z],i)=>vaixell(x,z,i<5?-.86+Math.PI:-.93,i<5?16+rnd()*4:22,5.4,[[.13,.36,.55],[.90,.90,.86],[.14,.42,.36],[.74,.18,.14],[.93,.92,.88],[.16,.40,.52],[.88,.88,.85]][i],2));
 // sombrillas del Arenal
 const pl=[[2363,1742],[2166,1890],[2029,2126],[1891,2283],[1753,2519],[1665,2696],[1586,2873]],cs=[[.95,.58,.13],[.93,.93,.88],[.10,.42,.60],[.82,.22,.18],[.95,.80,.28]];
 for(let i=0;i<900;i++){const t=rnd()*(pl.length-1.001),k=t|0,f=t-k,x=lerp(pl[k][0],pl[k+1][0],f)-rnd()*50+34,z=lerp(pl[k][1],pl[k+1][1],f)-rnd()*36+24;if(claseN(x,z)===0||claseN(x-3,z-2)===0||claseN(x+24,z+13)!==0)continue;const c=cs[rnd()*5|0];o.tub(x,2.2,z,1.3,.12,.55,c,10);o.tub(x,1,z,.04,.04,2,[.9,.9,.9],4);if(rnd()<.8)o.caixa(x+1.3,.12,z+.8,.9,.06,1.9,cs[rnd()*5|0],rnd()*3)}
 // las palmeras del paseo
 const palm=(x,z)=>{const h=6+rnd()*3,a=rnd()*6;o.tub(x,h/2,z,.26,.17,h,[.46,.38,.29],6);for(let i=0;i<11;i++){const b=a+i*.571,e=.25+.35*((i*7)%3)/2;let R0=0,y=h;for(let k=0;k<4;k++){const an=e-k*.42,L=.95,R1=R0+Math.cos(an)*L,y1=y+Math.sin(an)*L;o.caixa(x+Math.sin(b)*(R0+R1)/2,(y+y1)/2,z+Math.cos(b)*(R0+R1)/2,.72-.13*k,.05,1.05,[.21+.05*rnd(),.36,.14],b,-an);R0=R1;y=y1}}};
 for(let j=0;j<PASSEIG.length-1;j++){const[a,b]=[PASSEIG[j],PASSEIG[j+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<L;s+=11)for(const of of[-5,5]){const t=s/L;palm(lerp(a[0],b[0],t)+(b[1]-a[1])/L*of,lerp(a[1],b[1],t)-(b[0]-a[0])/L*of)}}
 const g=o.fi();posa(new T.Mesh(g,LLIS()),1);posa(new T.Mesh(g,ombraM()),-2)}

// ---------- coches ----------
let cotxes;
function transit(){
 const N=84,A=[],K=[];const vies=VIES.map(p=>{const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,s,L:s[s.length-1]}});
 const g=new T.InstancedBufferGeometry(),o=new Peça(),c=[1,1,1,.9],v=[.08,.10,.12,0];o.caixa(0,.62,0,1.78,.62,4.2,c);o.caixa(0,1.16,.15,1.55,.52,2.2,v);o.caixa(0,1.44,.15,1.5,.06,1.9,c);for(const a of[-1.35,1.35])o.caixa(0,.32,a,1.86,.6,.62,[.05,.05,.05,0]);const b=o.fi();for(const k of['position','normal','aC'])g.setAttribute(k,b.attributes[k]);g.setIndex(b.index);
 const M=new T.InstancedBufferAttribute(new Float32Array(N*4),4),C=new T.InstancedBufferAttribute(new Float32Array(N*3),3);M.setUsage(T.DynamicDrawUsage);const cc=[[.92,.92,.92],[.75,.77,.79],[.12,.13,.15],[.45,.06,.05],[.10,.20,.38],[.30,.32,.34],[.92,.92,.9]];
 for(let i=0;i<N;i++){const w=vies[i%vies.length];K.push({w,d:rnd()*w.L,s:rnd()<.5?1:-1,v:9+rnd()*6});C.setXYZ(i,...cc[rnd()*cc.length|0])}
 g.setAttribute('iM',M);g.setAttribute('iC',C);g.instanceCount=N;
 posa(new T.Mesh(g,mat(`attribute vec4 aC,iM;attribute vec3 iC;varying vec3 w,N,C;varying float L;void main(){float c=iM.z,s=iM.w;vec3 p=position;w=vec3(iM.x+p.x*c+p.z*s,p.y,iM.y-p.x*s+p.z*c);N=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);C=aC.a>.5?iC:aC.rgb;L=abs(normal.z)>.5&&aC.a>.5&&abs(p.x)<2.?sign(normal.z):0.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,N,C;varying float L;void main(){vec3 n=normalize(N),v=normalize(cameraPosition-w);vec3 r=reflect(-v,n);vec3 c=il(C,n)+uSunC*pow(max(dot(r,uSun),0.),60.)*1.2+boira(r)*.12;c+=uNit*(L<-.5?vec3(1.6,1.4,1.):L>.5?vec3(1.2,.1,.05):vec3(0.));gl_FragColor=vec4(amb(c,w),1.);}`)),1);
 cotxes=dt=>{K.forEach((k,i)=>{k.d+=k.s*k.v*dt;const{p,s,L}=k.w;if(k.d>L)k.d-=L;if(k.d<0)k.d+=L;let j=1;while(s[j]<k.d&&j<s.length-1)j++;const t=(k.d-s[j-1])/(s[j]-s[j-1]),dx=(p[j][0]-p[j-1][0])/(s[j]-s[j-1]),dz=(p[j][1]-p[j-1][1])/(s[j]-s[j-1]);M.setXYZW(i,lerp(p[j-1][0],p[j][0],t)-dz*2*k.s,lerp(p[j-1][1],p[j][1],t)+dx*2*k.s,-dz*k.s,-dx*k.s)});M.needsUpdate=true}}

// ---------- árboles: uno por cada copa que se ve en la foto ----------
let arbres,arbA,arbC=[1e9,1e9],cel3,arb,celI;const NA=mobil?5200:9000;
const FULLA=`float tz=0.;vec4 hu=vec4(1.);if(L.z>.5){hu=texture2D(uFu,L.xy);float lv=log2(max(max(length(dFdx(L.xy*vec2(1024.,512.))),length(dFdy(L.xy*vec2(1024.,512.)))),1.));if(hu.a*(1.+lv*.28)<.45)discard;}`;
function fulles(){ // dibuja las ramas: a la izquierda naranjo, a la derecha árbol grande
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d',{willReadFrequently:true});
 for(const g of[0,1]){x.save();x.beginPath();x.rect(g*512,0,512,512);x.clip();const N=g?760:470,l=[];for(let i=0;i<N;i++){const a=rnd()*6.283,q=Math.pow(rnd(),.56)*(.70+.30*Math.sin(a*3+g)*Math.sin(a*5+1));l.push([256+g*512+Math.cos(a)*q*232,256+Math.sin(a)*q*232,a+(rnd()-.5)*2.2,g?9+rnd()*8:15+rnd()*10,i/N])}
  l.forEach(([X,Y,a,m,k],i)=>{x.save();x.translate(X,Y);x.rotate(a);const v=.42+.58*k+rnd()*.22-.10,y=rnd()*.10;const f=t=>`rgb(${[(g?82:76)*v*t+y*230,(g?104:112)*v*t+y*190,(g?56:42)*v*t].map(q=>Math.min(255,q|0)).join()})`;x.fillStyle=f(1);x.beginPath();x.moveTo(-m,0);x.quadraticCurveTo(0,-m*.62,m,0);x.quadraticCurveTo(0,m*.62,-m,0);x.fill();x.fillStyle=f(1.28);x.beginPath();x.moveTo(-m,0);x.quadraticCurveTo(0,-m*.62,m,0);x.quadraticCurveTo(0,-m*.05,-m,0);x.fill();x.restore();
   if(!g&&i%47===30){const G=x.createRadialGradient(X-4,Y-5,1,X,Y,15);G.addColorStop(0,'#ffc25a');G.addColorStop(.45,'#f58a16');G.addColorStop(1,'#b3520a');x.fillStyle=G;x.beginPath();x.arc(X,Y,14,0,7);x.fill()}});x.restore()}
 const d=x.getImageData(0,0,1024,512).data,o=new Uint8Array(d);for(let i=0;i<o.length;i+=4)if(o[i+3]<8){const g=(i/4%1024)>511;o[i]=g?58:52;o[i+1]=g?76:80;o[i+2]=g?38:28}
 const t=new T.DataTexture(o,1024,512);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
function arboleda(b){
 celI=new Uint32Array(54*51+1);for(let i=0;i<54*51;i++)celI[i+1]=celI[i]+b[i*2]*256+b[i*2+1];arb=b.subarray(54*51*2);
 const ps=[],uv=[],id=[],co=new T.IcosahedronGeometry(.66,1).attributes.position;for(let i=0;i<co.count;i++){ps.push(co.getX(i),co.getY(i),co.getZ(i));uv.push(0,0,0);id.push(i)}
 const Q=mobil?12:16;for(let k=0;k<Q;k++){const y=1-(k+.5)/Q*1.45,ra=Math.sqrt(Math.max(0,1-y*y)),a=k*2.39996,n=V([Math.cos(a)*ra,y,Math.sin(a)*ra]),q=new T.Quaternion().setFromUnitVectors(V([0,0,1]),n.clone().add(V([0,.25,0])).normalize()),gi=k*1.7,b=ps.length/3;
  for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=V([(x*Math.cos(gi)-z*Math.sin(gi))*.74,(x*Math.sin(gi)+z*Math.cos(gi))*.74,.10]).applyQuaternion(q).addScaledVector(n,.52);ps.push(v.x,v.y,v.z);uv.push((x+1)/2,(z+1)/2,1)}id.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('aV',new T.Float32BufferAttribute(uv,3));g.setIndex(id);arbA=new T.InstancedBufferAttribute(new Float32Array(NA*4),4);arbA.setUsage(T.DynamicDrawUsage);g.setAttribute('iA',arbA);g.instanceCount=0;
 const base=`attribute vec4 iA;attribute vec3 aV;varying vec3 w,L;uniform float uR;`,calc=`float al=abs(iA.z);float gran=step(iA.z,0.);float s=smoothstep(uR,uR*.80,distance(iA.xy,cameraPosition.xz));float a=iA.w*6.283;vec3 q=vec3(position.x*cos(a)-position.z*sin(a),position.y,position.x*sin(a)+position.z*cos(a));
  vec3 e=gran>.5?vec3(al*.44,al*.44,al*.44):vec3(al*.66,al*.50,al*.66);float yc=gran>.5?al*.56:al*.42;q.xz*=1.+.10*q.y*(gran-.5);q.xz+=gran*.04*sin(uT*.9+iA.x)*q.y;w=vec3(iA.x,yc*s,iA.y)+q*e*s;L=vec3((aV.x+gran)*.5,aV.y,aV.z);`;
 const uR={uR:{value:mobil?320:460},uFu:{value:fulles()}};
 arbres=posa(new T.Mesh(g,mat(base+FVERT+`varying vec3 N,C;varying float TI,Y,K;void main(){${calc}N=normalize(vec3(q.x,q.y+.25,q.z));TI=gran;Y=q.y;K=fract(iA.w*7.);C=fotoV(iA.xy);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`uniform sampler2D uFu;
 varying vec3 w,N,C,L;varying float TI,Y,K;void main(){${FULLA} vec3 n=normalize(N),v=normalize(cameraPosition-w);
  vec3 c;if(L.z>.5){float hg=dot(hu.rgb,vec3(.33));vec3 ta=hu.rgb;if(hu.r<hu.g*1.15)ta=mix(ta,ta*C/max(dot(C,vec3(.333)),.06),.55)*(.30+2.1*hg);c=ta*vec3(.92,.80,.80)*(.72+.42*K);n=normalize(n+(hg-.27)*vec3(1.4,.5,-1.2));}else c=mix(vec3(.05,.08,.03),C*.45,.35);
  c*=.34+.80*smoothstep(-.8,.95,Y);float tr=pow(max(dot(-v,uSun),0.),3.);vec3 o=il(c,n)*1.12+c*uSunC*tr*1.1*L.z;gl_FragColor=vec4(amb(o,w),1.);}`,{u:{...UF,...uR},side:T.DoubleSide})),1);
 posa(new T.Mesh(g,mat(base+TIRA+`void main(){${calc}w=tira(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,'uniform sampler2D uFu;'+FOSC.replace('varying vec3 w;','varying vec3 w,L;').replace('{','{'+FULLA),{...OMBRA,u:uR})),-2)}
function planta(x0,z0){
 if(Math.hypot(x0-arbC[0],z0-arbC[1])<28)return;arbC=[x0,z0];let n=0;const a=arbA.array,RR=mobil?320:455,f=[Math.sin(E.h)*RR*.35,-Math.cos(E.h)*RR*.35];
 if(P.y<620){const R2=RR*RR,i0=Math.floor((x0-RR+1500)/100),i1=Math.floor((x0+RR+1500)/100),j0=Math.floor((z0-RR+1000)/100),j1=Math.floor((z0+RR+1000)/100),L=[];
  for(let j=Math.max(0,j0);j<=Math.min(50,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(53,i1);i++)L.push([Math.hypot(i*100-1450-x0-f[0],j*100-950-z0-f[1]),i,j]);L.sort((a,b)=>a[0]-b[0]);
  for(const[,i,j]of L){const k=j*54+i;for(let t=celI[k];t<celI[k+1]&&n<NA;t++){const x=i*100-1500+arb[t*3]/2.55,z=j*100-1000+arb[t*3+1]/2.55,dx=x-x0,dz=z-z0,d2=dx*dx+dz*dz;if(d2>R2)continue;const s=arb[t*3+2],g=s>127,v=(s&127)/20*(g?1.45:1);if(!g&&d2>R2*.45&&(t&1))continue;a[n*4]=x;a[n*4+1]=z;a[n*4+2]=g?-v:v;a[n*4+3]=(t*.6180339)%1;n++}}}
 arbres.geometry.instanceCount=n;arbA.needsUpdate=true}

// ---------- farolas ----------
let fanals;
function llums(){const p=[];for(let z=NEAR.z;z<NEAR.z+4940;z+=17)for(let x=NEAR.x;x<NEAR.x+5000;x+=17){const X=x+rnd()*15,Z=z+rnd()*15,c=claseN(X,Z);if(c===6&&(claseN(X+16,Z)===4||claseN(X-16,Z)===4||claseN(X+16,Z)===7||claseN(X,Z+16)===7||claseN(X,Z-16)===4)||c===12&&Z>2500&&rnd()<.2)p.push(X,7,Z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 fanals=posa(new T.Points(g,mat(`varying float a;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float l=length(v.xyz);gl_PointSize=clamp(5200./l,2.4,46.);a=clamp(2400./l,.25,1.);}`,`varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.70,.34)*uNit*a*(exp(-d*d*5.)-.007)*step(d,1.),1.);}`,{blending:T.AdditiveBlending,transparent:true,depthWrite:false})),5)}


// ---------- térmicas, nubes, azahar y pájaros ----------
const TERM=[[60,60],[-420,120],[430,640],[-700,900],[-880,1330],[250,1350],[900,1100],[1450,1350],[1000,2150],[1900,1750],[2420,1420],[1250,2650],[640,2750],[1730,2560],[2500,700],[3050,650],[1100,250],[-200,2350],[-700,3000],[200,3350],[-900,-300],[2050,900]].map(([x,z],i)=>({x,z,r:120+((i*37)%50),f:5.1+((i*13)%7)*.28}));
const SOSTRE=760;
function lift(x,y,z){let v=0;for(const t of TERM){const d=Math.hypot(x-t.x-(y*.05),z-t.z)/t.r;if(d<2.2)v+=t.f*(Math.exp(-d*d*1.6)*1.12-.10)}return v*sm(5,60,y)*(1-sm(SOSTRE-120,SOSTRE,y))}
let nuvols;
function cels(){
 const A=[],B=[];const nub=(x,y,z,s,n)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*s,k=1-r/s;A.push(x+Math.cos(a)*r,y+rnd()*s*.42*k+s*.05,z+Math.sin(a)*r*.8,s*(.42+rnd()*.35)*(.65+.45*k));B.push(rnd(),y,s)}};
 for(const t of TERM)nub(t.x+42,SOSTRE+60,t.z,90+t.r*.5,15);
 for(let i=0;i<34;i++){const a=rnd()*6.28,r=4200+rnd()*11000;nub(1000+Math.cos(a)*r,900+rnd()*700,1500+Math.sin(a)*r,260+rnd()*380,15)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iA',new T.InstancedBufferAttribute(new Float32Array(A),4));g.setAttribute('iB',new T.InstancedBufferAttribute(new Float32Array(B),3));g.instanceCount=A.length/4;
 nuvols=posa(new T.Mesh(g,mat(`attribute vec4 iA;attribute vec3 iB;varying vec2 q;varying vec3 w,b;varying float r;void main(){q=position.xy;b=iB;r=iB.x;vec3 c=iA.xyz;vec3 f=normalize(c-cameraPosition),R=normalize(cross(f,vec3(0.,1.,0.))),Uu=cross(R,f);w=c+(R*q.x+Uu*q.y*.72)*iA.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`
 varying vec2 q;varying vec3 w,b;varying float r;void main(){float d=length(q);float n=texture2D(uNoise,q*.33+r*7.).r*.65+texture2D(uNoise,q*.9+r*3.).g*.35;float a=smoothstep(1.,.25,d+(n-.5)*.95);
  float base=smoothstep(b.y-.12*b.z,b.y+.10*b.z,w.y);a*=base;float l=length(w-cameraPosition);a*=smoothstep(12.,130.,l)*.80;if(a<.01)discard;
  float h=clamp((w.y-b.y)/(b.z*.6),0.,1.);float s=.5+.5*dot(normalize(w-cameraPosition),uSun);vec3 c=mix(uAmb*1.12+uSunC*.18,uAmb*.85+uSunC*.66,clamp(h*.75+n*.45-.06,0.,1.))+uGlow*.55*pow(s,4.);
  gl_FragColor=vec4(amb(c,w),a);}`,{transparent:true,depthWrite:false})),6);
 // azahar que sube
 const N=130,s=[];for(let i=0;i<N*3;i++)s.push(rnd(),rnd(),rnd());
 for(let k=0;k<3;k++){const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(s.slice(0,N*3),3));
  const m=posa(new T.Points(g2,mat(`uniform vec4 uC;varying float a;void main(){float h=fract(position.y+uT*.011*(1.+position.z*.4));float y=h*700.+15.;float r=uC.z*(.18+.72*sqrt(position.x));float g=position.z*6.283+uT*(.24+.12*position.x)+h*5.;
   vec3 p=vec3(uC.x+y*.05+cos(g)*r,y,uC.y+sin(g)*r);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float l=length(v.xyz);gl_PointSize=clamp(420./l*(1.+position.x),1.6,6.);a=smoothstep(0.,.05,h)*smoothstep(1.,.86,h)*smoothstep(1700.,900.,l)*smoothstep(4.,16.,l);}`,
   `varying float a;void main(){vec2 p=gl_PointCoord-.5;float g=atan(p.y,p.x);float d=length(p)*2.;float f=smoothstep(.62+.36*abs(cos(g*2.5+uT)),.45+.3*abs(cos(g*2.5+uT)),d);vec3 c=mix(vec3(1.,.82,.35),vec3(1.),smoothstep(.12,.3,d));gl_FragColor=vec4(c*mix(uAmb*.6+uSunC*.75,vec3(.8),.45),f*a*.95);}`,{transparent:true,depthWrite:false,u:{uC:{value:new T.Vector4()}}})),7);petals.push(m)}
 // gaviotas
 const G=[];for(let i=0;i<54;i++)G.push(i,rnd(),rnd(),rnd());const gg=new T.InstancedBufferGeometry();
 gg.setAttribute('position',new T.Float32BufferAttribute([0,.05,-.62,-.07,0,-.30,.07,0,-.30, -.07,0,-.30,-.09,0,.12,.07,0,-.30, .07,0,-.30,-.09,0,.12,.09,0,.12, -.09,0,.12,0,.02,.62,.09,0,.12, 0,.10,-.30,-.09,0,.12,.09,0,.12, -.06,.04,-.24,-.95,.04,-.16,-.06,.04,.12, -.95,.04,-.16,-.95,.04,.10,-.06,.04,.12, .06,.04,-.24,.95,.04,-.16,.06,.04,.12, .95,.04,-.16,.95,.04,.10,.06,.04,.12, -.95,.04,-.16,-1.95,.04,.22,-.95,.04,.10, .95,.04,-.16,1.95,.04,.22,.95,.04,.10],3));gg.setAttribute('iA',new T.InstancedBufferAttribute(new Float32Array(G),4));gg.setAttribute('iC',gavC=new T.InstancedBufferAttribute(new Float32Array(54*3),3));gg.instanceCount=54;
 posa(new T.Mesh(gg,mat(`attribute vec4 iA;attribute vec3 iC;varying vec3 w,pp;void main(){pp=position;float t=uT*(.32+.1*iA.y)+iA.z*6.283;float r=28.+iA.w*55.;float al=max(sin(uT*7.+iA.y*30.),0.)*step(.72,fract(uT*.07+iA.z));vec3 p=position*.62;float ab=abs(position.x);p.y+=min(ab,1.)*.62*(.20+al*.55*sin(uT*9.+iA.x))+max(ab-1.,0.)*.62*(-.10+al*.35*sin(uT*9.+iA.x-.9));float b=.45;p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;
  float c=cos(t),s=sin(t);w=iC+vec3(c*r,sin(t*.7+iA.w*6.)*9.+iA.y*46.,s*r)+vec3(-p.x*c-p.z*-s,p.y,-p.x*s+p.z*-c);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,pp;void main(){if(distance(w,cameraPosition)<16.)discard;vec3 c=mix(vec3(.96),vec3(.66,.69,.72),smoothstep(.12,.3,abs(pp.x)));c=mix(c,vec3(.10),smoothstep(1.5,1.7,abs(pp.x)));gl_FragColor=vec4(amb(c*(uAmb*1.1+uSunC*.55),w),1.);}`,{side:T.DoubleSide})),2)}
const petals=[];let gavC;

// ---------- el parapente ----------
const G=new T.Group();G.rotation.order='YXZ';let vela,pilot,cabina;
function parapent(){
 const o=new Peça(),N=44,M=9,Ra=7.1,W=1.06;const tar=[1,.53,.08],cre=[1,.95,.82],ver=[.07,.33,.2];
 const punt=(i,j,baix)=>{const u=i/N*2-1,a=u*W,c=2.75*Math.sqrt(1-(u*.955)**2)+.12,t=j/M,x=-.42*2.75+(2.75-c)*.40+t*c,cel=Math.abs(Math.sin(i/N*N*Math.PI/2))*.05;
  const e=c*.62*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4)*(baix?-.38:1.1)+(baix?-cel:cel*.7)*Math.sin(Math.PI*Math.min(1,t*1.1));const r=Ra+e;return[Math.sin(a)*r,Math.cos(a)*r+.35,x]};
 for(const baix of[0,1])for(let i=0;i<N;i++)for(let j=0;j<M;j++){const q=[punt(i,j,baix),punt(i+1,j,baix),punt(i+1,j+1,baix),punt(i,j+1,baix)],a=V(q[0]),e1=V(q[1]).sub(a),e2=V(q[3]).sub(a),n=e2.cross(e1).normalize();if(n.y*(baix?-1:1)<0)n.negate();
  const u=Math.abs((i+.5)/N*2-1);let c=tar;if(u>.86)c=ver;else if(u>.70&&u<.80)c=cre;if(j<1)c=cre;if(!baix&&u<.17&&j>1&&j<7)c=cre;if(baix)c=c.map(v=>v*.92);
  const k=q.map(p=>o.v(p,[n.x,n.y,n.z],[...c,.9]));o.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
 vela=new T.Mesh(o.fi(),LLIS());G.add(vela);
 const l=[];for(let i=2;i<N;i+=3)for(const j of[1,4,7]){const p=punt(i,j,1),s=Math.sign(i-N/2)||1;l.push(...p,s*.34,1.05,-.05+j*.02)}
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(l,3));
 G.add(new T.LineSegments(lg,mat(`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w;void main(){gl_FragColor=vec4(amb(vec3(.93,.9,.82)*(uAmb+uSunC*.5),w),.42);}`,{transparent:true})));
 const p=new Peça(),blau=[.07,.24,.36],pell=[.80,.58,.45];
 p.bola(0,.02,.12,.33,.38,.42,blau,10);p.bola(0,-.10,-.62,.24,.22,.72,blau,10);p.bola(0,-.08,-1.28,.17,.17,.22,tar,8);p.bola(0,.42,.05,.25,.34,.21,[.93,.55,.14],10);p.bola(0,.86,0,.16,.18,.18,cre,12);p.bola(0,.84,-.09,.12,.09,.12,[.1,.13,.16],8);
 for(const s of[1,-1]){p.tub(s*.33,.74,-.03,.07,.055,.62,[.93,.55,.14],6,0,0,-s*.28);p.bola(s*.42,1.06,-.04,.07,.08,.07,pell,6);p.tub(s*.33,.6,.05,.02,.02,1,[.15,.15,.17],4,0,0,-s*.05)}
 p.caixa(0,.18,.5,.5,.6,.34,[.05,.18,.27],0,.2);
 pilot=new T.Mesh(p.fi(),LLIS());G.add(pilot);G.traverse(m=>m.frustumCulled=false);S.add(G);
 // lo que se ve desde el arnés
 const k=new Peça(),pod=[.045,.075,.10],gr=[.16,.17,.18];k.bola(0,-2.95,-3.2,.46,.40,1.75,pod,28);k.bola(0,-2.88,-4.72,.30,.30,.34,gr,20);for(const s of[1,-1])k.bola(s*.30,-2.74,-3.3,.05,.10,1.25,[.80,.36,.05],12);k.caixa(0,-2.50,-2.75,.44,.05,.34,[.03,.04,.05],0,.22);
 for(const s of[1,-1]){k.caixa(s*1.17,1.4,-3.1,.045,5.6,.012,[.10,.11,.12],0,.05,s*.05);k.caixa(s*1.27,1.4,-2.95,.045,5.6,.012,[.55,.12,.07],0,.05,s*.05);k.tub(s*1.0,1.9,-3.1,.007,.007,3.2,[.85,.80,.70],4,0,.04,s*.03);k.tub(s*1.0,.27,-3.12,.028,.028,.26,[.80,.36,.05],10,0,0,Math.PI/2)}
 cabina=new T.Mesh(k.fi(),LLIS());cabina.frustumCulled=false;cabina.position.set(0,1,-.12);cabina.visible=false;G.add(cabina);
 const om=ombraM();for(const m of[vela,pilot]){const s=new T.Mesh(m.geometry,om);s.frustumCulled=false;s.renderOrder=-2;G.add(s)}}

// ---------- vuelo ----------
const P={x:-760,y:330,z:-260},E={h:1.95,b:0,v:17,vz:0,p:0,estat:'espera',t:0};
const ctl={x:0,y:0,puja:false},tecles={};let vista=0,orb=[.6,.35],temps=0,vistos=new Set(ls.get('vistos')||[]),avisT=0,liftA=0;
const NOMV=['Desde atrás','Desde el arnés','Alrededor'];
function avis(a,b,s=5){$('#avis h2').textContent=a;$('#avis p').textContent=b||'';$('#avis').classList.add('on');avisT=s}
function sota(x,z){const d=Math.hypot(x,z);if(d<11)return 57;if(d<30)return lerp(57,24,(d-11)/19);if(x>0&&x<56&&z>-14&&z<28)return 25;const h=Math.max(altura(x,z),altura(x+6,z),altura(x-6,z),altura(x,z+6),altura(x,z-6));if(h>2)return Math.max(h+3,6);const c=clase(x,z);if(c===13)return 9;if(c===2||c===11)return 3.6;return 1.0}
let pend=0,terraS=0;const sua={x:0,y:0};
function fisica(dt){
 if(J.pausa)return;
 if(J.mode==='reto'&&E.estat!=='terra'){if(J.fase==='joc'){fisicaRepte(dt);regles(dt)}else if(J.fase==='fi'){E.b*=Math.exp(-dt*2);E.v=lerp(E.v,20,1-Math.exp(-dt));P.y+=(Math.max(surf(P.x,P.z)+22,P.y)-P.y+1)*dt;P.x+=Math.sin(E.h)*E.v*dt;P.z-=Math.cos(E.h)*E.v*dt}return}
 if(J.mode==='lliure')regles(dt);
 let[sx,sy]=entrades();sy=-sy;
 if(vista===2)sx=tecles.ArrowRight||tecles.KeyD?1:tecles.ArrowLeft||tecles.KeyA?-1:0,sy=0;
 const s=E.estat;
 if(s==='espera')sx=0,sy=0;
 if(s==='terra'){E.v=lerp(E.v,0,1-Math.exp(-dt*1.6));E.b*=Math.exp(-dt*3);E.vz=0;E.p*=Math.exp(-dt*3);P.x+=Math.sin(E.h)*E.v*dt;P.z-=Math.cos(E.h)*E.v*dt;P.y=lerp(P.y,terraS+.55,1-Math.exp(-dt*4));return}
 // si se aleja mucho, la brisa le devuelve
 const dx=1000-P.x,dz=1500-P.z,D=Math.hypot(dx,dz);if(D>5200&&s==='vol'){let a=Math.atan2(dx,-dz)-E.h;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>.5)sx=clamp(a,-.8,.8);if(!E.lluny){E.lluny=1;avis('Media vuelta','La brisa te devuelve a Borriana.')}}else if(D<4700)E.lluny=0;
 sy=-sy;sua.x=lerp(sua.x,sx,1-Math.exp(-dt*11));sua.y=lerp(sua.y,sy,1-Math.exp(-dt*6));sx=sua.x;sy=sua.y;
 const bt=sx*(.62+.38*Math.abs(sx))*.74+(s==='espera'?.05:0),w0=4.6;E.bv=(E.bv||0)+((bt-E.b)*w0*w0-2*w0*.92*(E.bv||0))*dt;E.b+=E.bv*dt;
 E.h+=9.8*Math.tan(E.b)/13.5*dt;
 const vt=s==='espera'?11:15.5+(sy<0?-sy*11:-sy*3.5);E.v=lerp(E.v,vt,1-Math.exp(-dt*1.1));
 liftA=lerp(liftA,s==='espera'?.6:lift(P.x,P.y,P.z)*.62,1-Math.exp(-dt*1.2));
 const aire=(Math.sin(temps*.53)+Math.sin(temps*1.17+1.3)*.6)*.16;
 let vz=liftA-.55+aire+(sy>0?sy*5.4*(1-sm(SOSTRE-160,SOSTRE,P.y)):sy*9)-E.b*E.b*1.0;
 const fx0=Math.sin(E.h),fz0=-Math.cos(E.h),so0=sota(P.x,P.z),min=Math.max(so0,sota(P.x+fx0*14,P.z+fz0*14),sota(P.x+fx0*32,P.z+fz0*32)),pla=min>5;
 if(pla){if(P.y<min+20)vz=Math.max(vz,(min+11-P.y)*.9)}else if(P.y<min+9)vz=Math.max(vz,sy<-.45?-1.7:(min+4.5-P.y)*.7);
 E.vz=lerp(E.vz,vz,1-Math.exp(-dt*2.1));P.y+=E.vz*dt;if(P.y>SOSTRE+40)P.y=lerp(P.y,SOSTRE+40,dt);
 P.x+=fx0*E.v*dt;P.z+=fz0*E.v*dt;
 E.p=lerp(E.p,E.vz*.026-(E.v-15.5)*.006,1-Math.exp(-dt*2.4));
 E.t-=dt;if(E.t>0&&P.y<26)E.vz=Math.max(E.vz,5);if(P.y<so0+.9&&!pla&&E.t<=0){E.estat='terra';terraS=so0>2?so0-1:0;const c=clase(P.x,P.z);const on={0:['En remojo','Has amerizado. El agua está buena.'],1:['En la arena','Aterrizaje suave en la playa.'],2:['Entre naranjos','Has aterrizado sobre un huerto.'],6:['En el camino','Aterrizaje de precisión.'],11:['Entre cañas','Has bajado junto al agua.'],8:['En la hierba','Aterrizaje suave.']}[c]||['En tierra','Aterrizaje suave.'];avis(...on,6);$('#terra').hidden=false;so1(330,.5)}
}
const cp=new T.Vector3(),ct=new T.Vector3(),tmp=new T.Vector3(),up=new T.Vector3();let camOk=false,camH=0;
function camara(dt){
 if(!camOk)camH=E.h;if(J.mode==='reto')camH=lerp(camH,E.h,1-Math.exp(-dt*7));else camH=lerp(camH,E.h+E.b*.34,1-Math.exp(-dt*3.4));const gi=J.fase==='compte'&&vista===0?Math.pow(clamp(J.compte/3.4,0,1),1.6)*2.5:0,hh=camH+gi,f=[Math.sin(hh),-Math.cos(hh)],r=[-f[1],f[0]],vert=cam.aspect<.8;G.visible=true;pilot.visible=vista!==1;cabina.visible=vista===1;
 let k=1-Math.exp(-dt*(J.mode==='reto'?4.6:3.2)),mou=!J.pausa&&J.fase!=='compte';up.set(0,1,0);sacse=Math.max(0,sacse-dt*1.4);
 if(vista===1){const c=new T.Vector3(0,1.0,-.12).applyEuler(G.rotation).add(G.position);cam.position.copy(c);tmp.set(f[0]*30+r[0]*ctl.x*4,-9+E.p*22,f[1]*30+r[1]*ctl.x*4).add(c);up.set(Math.sin(E.b)*r[0]*.8,1,Math.sin(E.b)*r[1]*.8);cam.up.copy(up);cam.lookAt(tmp);camOk=false}
 else{
  if(vista===2){const a=orb[0]+E.h,d=vert?27:22,e=orb[1];tmp.set(P.x-Math.sin(a)*Math.cos(e)*d,P.y+3+Math.sin(e)*d,P.z+Math.cos(a)*Math.cos(e)*d);ct.set(P.x,P.y+3.4,P.z);k=1-Math.exp(-dt*9)}
  else if(J.mode==='reto'){const d=vert?24:18.5;tmp.set(P.x-f[0]*d+r[0]*E.b*5,P.y+(vert?8.4:7.2)-E.vz*.25,P.z-f[1]*d+r[1]*E.b*5);ct.set(P.x+f[0]*24+r[0]*E.b*9,P.y-(vert?4.2:2.2),P.z+f[1]*24+r[1]*E.b*9)}
  else{const d=vert?22:19;tmp.set(P.x-f[0]*d,P.y+(vert?4.4:4.6)-E.vz*.30,P.z-f[1]*d);ct.set(P.x+f[0]*30+r[0]*E.b*5,P.y-(vert?5.6:2.6)+E.vz*.35,P.z+f[1]*30+r[1]*E.b*5)}
  tmp.y=Math.max(tmp.y,2.2);if(gi>.01){const q=gi/2.5;tmp.y+=q*5;ct.lerp(new T.Vector3(P.x,P.y+2,P.z),Math.min(1,q*2.5))}if(!camOk){cp.copy(tmp);camOk=true}
  // seguir sin quedarse atrás: se suaviza el desfase, no la posición
  if(mou){cp.x+=Math.sin(E.h)*E.v*dt;cp.z-=Math.cos(E.h)*E.v*dt;cp.y+=E.vz*dt}cp.lerp(tmp,gi>.01?1:k);cam.position.copy(cp);if(sacse>0){cam.position.x+=(Math.random()-.5)*sacse;cam.position.y+=(Math.random()-.5)*sacse}
  up.set(r[0]*E.b*(J.mode==='reto'?.22:.34),1,r[1]*E.b*(J.mode==='reto'?.22:.34));cam.up.copy(vista===2?new T.Vector3(0,1,0):up);cam.lookAt(ct)}
 const fv=(vert?70:56)+(J.mode==='reto'?(E.v-24)*.62:(E.v-15.5)*.5)+(vista===1?8:0);if(Math.abs(cam.fov-fv)>.05){cam.fov=lerp(cam.fov,fv,.08);cam.updateProjectionMatrix()}}

// ---------- sonido ----------
let AC,so=null,mut=ls.get('mut')||false;
function encen(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const mas=AC.createGain();mas.gain.value=mut?0:.8;const lim=AC.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;lim.release.value=.18;mas.connect(lim).connect(AC.destination);const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<d.length;i++){q=q*.97+(Math.random()*2-1)*.03;d[i]=q*7}
 const canal=(t,f,Q)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=rnd();const l=AC.createBiquadFilter();l.type=t;l.frequency.value=f;l.Q.value=Q;const g=AC.createGain();g.gain.value=0;s.connect(l).connect(g).connect(mas);s.start();return{l,g}};
 const eco=AC.createDelay(2),re=AC.createGain(),ef=AC.createBiquadFilter();eco.delayTime.value=.62;re.gain.value=.48;ef.type='lowpass';ef.frequency.value=1500;eco.connect(ef).connect(re).connect(eco);re.connect(mas);
 const bb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),bd=bb.getChannelData(0);for(let i=0;i<bd.length;i++)bd[i]=Math.random()*2-1;const mus=AC.createGain();mus.gain.value=.42;mus.connect(mas);
 so={mas,eco,mus,soroll:b,blanc:bb,vent:canal('bandpass',420,.7),mar:canal('lowpass',520,.3),seg:AC.currentTime+1.5};carregaSo()}
function nota(f,g=.07,d=3.4,t=0,tipus='sine'){if(!so||mut)return;const a=AC.currentTime+t,o=AC.createOscillator(),v=AC.createGain();o.type=tipus;o.frequency.value=f;v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(g,a+.05+(tipus==='sine'?.25:0));v.gain.exponentialRampToValueAtTime(.0004,a+d);o.connect(v);v.connect(so.mas);v.connect(so.eco);o.start(a);o.stop(a+d+.1)}
const so1=(f,g)=>{nota(f,g*.2,2.6);nota(f*1.5,g*.14,2.8,.16)};
const campana=()=>{for(let i=0;i<3;i++)for(const[m,g]of[[1,.10],[2.01,.055],[2.41,.05],[3.02,.028],[4.6,.014]])nota(196*m,g,5/m**.5,i*1.5+.02,'triangle')};
const ESC=[293.7,329.6,370,440,493.9,587.3,659.3,740,880];
function sona(){if(!so)return;const t=AC.currentTime,c=clase(P.x+Math.sin(E.h)*60,P.z-Math.cos(E.h)*60);
 so.vent.g.gain.setTargetAtTime(E.estat==='terra'?.03:.10+Math.max(E.v-14,0)*.014,t,.3);so.vent.l.frequency.setTargetAtTime(260+E.v*22+Math.abs(E.b)*180,t,.3);
 so.mar.g.gain.setTargetAtTime((c<=1?.42:0)*Math.exp(-P.y/170)*(.6+.4*Math.sin(t*.75)),t,.5);
 if(t>(so.cx||0)&&J.mode!=='reto'){const A=[[146.8,220,277.2,329.6],[123.5,185,220,293.7],[98,196,246.9,293.7],[110,164.8,246.9,293.7]][so.ci=((so.ci??-1)+1)%4];A.forEach((f,i)=>coixi(f,.020-.002*i,t+i*.35));so.cx=t+8.6}
 if(t>so.seg&&J.mode!=='reto'){const pj=clamp(E.vz/5,-1,1),i=clamp(Math.round(3+pj*3+Math.random()*3-1),0,8);nota(ESC[i],.030,4.5);if(Math.random()<.35)nota(ESC[Math.min(8,i+2)],.018,4,.62);so.seg=t+(E.vz>1.5?1.6:3.2)+Math.random()*4}}
function coixi(f,g,t){if(mut)return;const l=AC.createBiquadFilter(),v=AC.createGain();l.type='lowpass';l.frequency.setValueAtTime(320,t);l.frequency.linearRampToValueAtTime(980,t+4);l.frequency.linearRampToValueAtTime(300,t+10);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+3.4);v.gain.setValueAtTime(g,t+5.5);v.gain.linearRampToValueAtTime(0,t+11);for(const d of[-3,4]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d*2.2;o.connect(l);o.start(t);o.stop(t+11.2)}l.connect(v);v.connect(so.mas);v.connect(so.eco)}

// ---------- pantalla ----------
const noms=[...Array(4)].map(()=>{const s=document.createElement('span');$('#noms').append(s);return s});
function hud(dt,n){
 if(avisT>0&&(avisT-=dt)<=0)$('#avis').classList.remove('on');
 hudRepte(dt,n);if(J.mode==='lliure')for(const l of LLOCS)if(E.estat==='vol'&&!vistos.has(l[0])&&Math.hypot(P.x-l[3],P.z-l[4])<230&&P.y<560){vistos.add(l[0]);ls.set('vistos',[...vistos]);avis(l[1],l[2],6);pins[l[0]]?.classList.add('si');l[0]==='templat'?campana():so1(440,.5);if(vistos.size===LLOCS.length)setTimeout(()=>avis('Borriana entera','Has visto los doce lugares. El cielo sigue abierto.',8),7000)}
 if(n%6===0){$('#alt span').textContent=Math.max(0,Math.round(P.y-(E.estat==='terra'?P.y:0)));$('#vel').textContent=Math.round(E.v*3.6)+' km/h';
  const v=clamp(E.vz/6,-1,1)*50,i=$('#var i');i.style.top=(v>0?50-v:50)+'%';i.style.height=Math.abs(v)+'%';i.style.background=v>0?'var(--tar)':'#7cc3e6';
  const mx=clamp((P.x-NEAR.x)/5000,.03,.97)*100,mz=clamp((P.z-NEAR.z)/4940,.03,.97)*100;const f=$('#mapa b');f.style.left=mx+'%';f.style.top=mz+'%';f.style.transform=`rotate(${E.h}rad)`}
 if(J.mode!=='lliure'){for(const s of noms)s.hidden=true;return}
 const L=LLOCS.map(l=>[l,Math.hypot(P.x-l[3],P.z-l[4])]).filter(a=>a[1]>70&&a[1]<(vistos.has(a[0][0])?700:2600)).sort((a,b)=>a[1]-b[1]);let k=0;
 const oc=[];for(const[l,d]of L){if(k>3)break;tmp.set(l[3],l[5],l[4]).project(cam);if(tmp.z>1||Math.abs(tmp.x)>.92||Math.abs(tmp.y)>.9)continue;const x=Math.min((tmp.x+1)/2*innerWidth,innerWidth-l[1].length*8-34),y=(1-tmp.y)/2*innerHeight;if(oc.some(o=>Math.abs(o[0]-x)<130&&Math.abs(o[1]-y)<30)||y<70&&x<140||x>innerWidth-l[1].length*8-60&&y<140||avisT>0&&y<260)continue;oc.push([x,y]);const s=noms[k++];s.hidden=false;s.textContent=l[1];s.classList.toggle('feta',!!D.post[l[0]]);s.style.transform=`translate(${x.toFixed(1)}px,${(y-28).toFixed(1)}px)`;s.style.opacity=sm(2600,1500,d)*.95||0}
 for(;k<4;k++)noms[k].hidden=true}
const pins={};
function mapeta(){
 for(const l of LLOCS){const u=document.createElement('u');u.style.left=clamp((l[3]-NEAR.x)/50,3,97)+'%';u.style.top=clamp((l[4]-NEAR.z)/49.4,3,97)+'%';if(vistos.has(l[0]))u.className='si';$('#mapa').insertBefore(u,$('#mapa b'));pins[l[0]]=u}}
function llista(){const u=$('#llocs ul');u.textContent='';for(const l of LLOCS){const li=document.createElement('li');if(vistos.has(l[0]))li.className='si';const d=document.createElement('div'),s=document.createElement('strong'),p=document.createElement('p'),b=document.createElement('button');s.textContent=l[1];p.textContent=l[2];b.textContent='Volar aquí';b.setAttribute('aria-label','Volar a '+l[1]);b.onclick=()=>{const cx=1000-l[3],cz=1500-l[4],a=Math.hypot(cx,cz)>900?Math.atan2(cx,-cz):2.2;enlaira(l[3]+Math.sin(a)*420,190,l[4]-Math.cos(a)*420,a+Math.PI);obre(false)};d.append(s,p);li.append(d,b);u.append(li)}}
const obre=v=>{if(v)llista();$('#llocs').classList.toggle('on',v);(v?$('#tanca'):$('#bllocs')).focus({preventScroll:true})};
function enlaira(x,y,z,h){if(x!==undefined){Object.assign(P,{x,y,z});E.h=h;arbC=[1e9,1e9]}else P.y+=5;E.v=17;E.vz=x===undefined?9:0;E.t=x===undefined?4:0;E.b=0;E.estat='vol';camOk=false;$('#terra').hidden=true}

// ---------- mandos ----------
let dit=null;const pal=$('#palanca');
tela.addEventListener('pointerdown',e=>{if(E.estat==='espera'||dit)return;dit={id:e.pointerId,x:e.clientX,y:e.clientY,o:[...orb]};tela.setPointerCapture(e.pointerId);if(vista!==2){pal.style.left=e.clientX+'px';pal.style.top=e.clientY+'px';pal.style.opacity=1;pal.firstElementChild.style.transform=''}});
tela.addEventListener('pointermove',e=>{if(!dit||e.pointerId!==dit.id)return;const dx=e.clientX-dit.x,dy=e.clientY-dit.y;if(vista===2){orb[0]=dit.o[0]+dx*.008;orb[1]=clamp(dit.o[1]+dy*.006,-.5,1.35);return}
 const zona=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.08)/.92;{const m=Math.hypot(dx,dy),L=66;if(m>L){dit.x+=dx*(1-L/m);dit.y+=dy*(1-L/m);pal.style.left=dit.x+'px';pal.style.top=dit.y+'px'}}ctl.x=zona(clamp(dx/60,-1,1));ctl.y=zona(clamp(-dy/62,-1,1));const m=Math.hypot(dx,dy),k=m>46?46/m:1;pal.firstElementChild.style.transform=`translate(${dx*k}px,${dy*k}px)`});
const amolla=e=>{if(dit&&e.pointerId===dit.id){dit=null;ctl.x=ctl.y=0;pal.style.opacity=0}};tela.addEventListener('pointerup',amolla);tela.addEventListener('pointercancel',amolla);
const pj=$('#puja'),pu=v=>e=>{e.preventDefault();if(v&&J.mode==='reto'&&J.r.t==='reparto'){solta();return}ctl.puja=v;pj.classList.toggle('on',v)};pj.addEventListener('pointerdown',e=>{pj.setPointerCapture(e.pointerId);pu(true)(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])pj.addEventListener(t,pu(false));pj.addEventListener('contextmenu',e=>e.preventDefault());
pj.addEventListener('keydown',e=>{if(e.code==='Enter')ctl.puja=true});pj.addEventListener('keyup',()=>ctl.puja=false);
{const b=$('#imp2');b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);ctl.imp=true});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>ctl.imp=false);b.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea'))return;if($('#llocs').classList.contains('on')){if(e.code==='Escape')obre(false);return}if(full.classList.contains('on')){if((e.code==='Escape'||e.code==='KeyP')&&J.pausa)tanca();else if(e.code==='KeyR'&&J.mode==='reto')prepara(J.r,J.rival);return}if(E.estat==='espera')return;if(e.code==='Escape'||e.code==='KeyP')return pausa();if(e.code==='KeyR'&&J.mode==='reto')return prepara(J.r,J.rival);if(e.code==='Space'&&!e.repeat&&J.mode==='reto'&&J.r.t==='reparto'){e.preventDefault();solta();return}if(/Arrow|Space/.test(e.code)&&!(e.code==='Space'&&e.target.closest?.('button')))e.preventDefault();tecles[e.code]=true;if(e.repeat)return;if(e.code==='KeyC')$('#bcam').click();if(e.code==='KeyL')$('#bhora').click();if(e.code==='KeyM')$('#bso').click();if(e.code==='KeyH')$('#bnet').click()});
addEventListener('keyup',e=>{tecles[e.code]=false});addEventListener('blur',()=>{for(const k in tecles)tecles[k]=false;ctl.puja=ctl.imp=false});
$('#bcam').onclick=()=>{vista=(vista+1)%(J.mode==='reto'?2:3);camOk=false;ctl.x=ctl.y=0;avis(NOMV[vista],vista===2?'Desliza para mirar; el parapente sigue recto.':'',2.4)};
const canviaHora=()=>{fase=[1,2,3.3,4.3,5.1,6.4,8][[1,2,3.3,4.3,5.1,6.4,8].findIndex(f=>f>fase%8+.05)]%8};$('#bhora').onclick=canviaHora;
$('#bllocs').onclick=()=>obre(true);$('#tanca').onclick=()=>obre(false);$('#terra').onclick=()=>enlaira();
const pintaSo=()=>{$('#ones').style.display=mut?'none':'';$('#bso').setAttribute('aria-pressed',String(!mut))};pintaSo();
const canviaSo=$('#bso').onclick=()=>{mut=!mut;ls.set('mut',mut);pintaSo();encen();if(so)so.mas.gain.setTargetAtTime(mut?0:.8,AC.currentTime,.1)};
$('#bpausa').onclick=()=>pausa();$('#bret').onclick=()=>{encen();reptes()};$('#blli').onclick=()=>{encen();album()};$('#btal').onclick=()=>{encen();taller()};
$('#bnet').onclick=()=>$('#hud').classList.toggle('net');
document.addEventListener('visibilitychange',()=>{if(document.hidden&&J.mode==='reto'&&J.fase!=='fi')pausa();if(AC)document.hidden?AC.suspend():AC.resume()});

// ====================================================================
//  LA PARTIDA: retos, impulso, estrellas, naranjas, velas y desafíos
// ====================================================================
const ENLLAC=location.origin+location.pathname;
const surf=(x,z)=>{const d=Math.hypot(x,z);if(d<7)return 52;if(x>4&&x<54&&z>-12&&z<26)return 19;return altura(x,z)};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};

// ---------- los retos ----------
// carrera: aros [x,altura,z] · cosecha: camino de naranjas · reparto: dianas [x,z] · ras: volar bajo · toma: aterrizar
const RETOS=[
 {id:'arenal',n:'Primer vuelo',t:'carrera',hora:0,d:'Ocho aros sobre la orilla del Arenal.',e:[78,55,45],p:[[1700,58,2930],[1745,50,2760],[1850,44,2560],[1930,52,2420],[2090,40,2270],[2190,54,2080],[2370,44,1930],[2470,30,1740]],ajuda:['Desliza a los lados para girar','Hacia abajo picas y corres más','Hacia arriba frenas y te elevas','Mantén Impulso para subir de golpe','Por el centro recargas impulso']},
 {id:'cosecha',n:'La cosecha',t:'cosecha',hora:3,s:75,d:'Recoge naranjas en cadena entre los huertos.',e:[1500,4500,8000],p:[[-420,24,1480],[-300,18,1650],[-120,26,1760],[80,18,1820],[250,30,1960],[180,20,2150],[-40,26,2240],[-260,18,2150],[-430,28,1960],[-520,20,1720]]},
 {id:'templat',n:'Vuelta al Templat',t:'carrera',hora:0,d:'Un giro completo al campanario y salida por los tejados.',e:[76,60,49],p:[[-300,58,-120],[-190,56,-20],[-90,54,70],[15,52,96],[95,54,40],[96,58,-50],[15,62,-98],[-84,60,-50],[-90,54,60],[0,50,150],[130,48,210],[290,44,250]]},
 {id:'lonja',n:'Reparto en el puerto',t:'reparto',hora:4,s:90,d:'Suelta cajas de naranjas sobre las barcas y el muelle.',e:[130,400,750],ini:[1560,60,2700,4.065],p:[[1244,2939],[1284,2990],[1255,3093],[1203,3353],[1231,3418],[1010,3097],[840,3074]]},
 {id:'toma',n:'Toma en la arena',t:'toma',hora:0,d:'Sin impulso: posa los pies en el centro de la diana.',e:[35,70,88],ini:[1960,150,2010,3.75],p:[[1705,2600]]},
 {id:'anna',n:'El río Anna',t:'carrera',hora:3,d:'Sigue el cauce hasta el mar, casi tocando las cañas.',e:[190,130,105],p:[[300,40,-205],[430,30,-120],[548,26,10],[700,24,150],[860,22,262],[985,20,420],[1140,22,470],[1300,20,405],[1410,22,290],[1590,20,285],[1705,22,420],[1700,20,590],[1880,22,640],[1950,20,800],[2060,22,1020],[2220,20,1085],[2400,18,1130],[2570,20,1120],[2700,16,1230],[2860,12,1330]]},
 {id:'ras',n:'Al ras del agua',t:'ras',hora:4,s:60,d:'Cuanto más bajo y más seguido, más puntos.',e:[1500,4500,8000],ini:[2560,30,1960,3.75],p:[[2430,2120],[2280,2360],[2140,2500],[2010,2640],[1890,2800],[1800,3000]]},
 {id:'cami',n:'Camino al mar',t:'carrera',hora:1,d:'Del pueblo al puerto por encima de los coches.',e:[122,80,66],p:[[330,42,820],[385,30,1000],[440,24,1130],[480,30,1260],[545,22,1435],[582,26,1537],[640,20,1667],[706,26,1821],[774,20,1998],[832,24,2119],[880,30,2240],[945,26,2420],[1020,36,2600],[1090,30,2790],[1130,18,2960]]},
 {id:'terrats',n:'Reparto a domicilio',t:'reparto',hora:0,s:95,d:'Terrazas, mercados y colegios esperan su caja.',e:[300,650,1050],ini:[-900,80,130,1.93],p:[[-684,48],[-125,-50],[28,-32],[182,214],[234,126],[157,448],[169,572]]},
 {id:'regata',n:'Entre faros',t:'carrera',hora:1,d:'De los pantalanes a la bocana y vuelta por fuera.',e:[115,78,64],p:[[800,34,2900],[900,20,3010],[1010,14,3110],[1110,12,3240],[1230,14,3330],[1345,16,3480],[1420,26,3640],[1540,22,3600],[1590,14,3440],[1640,12,3290],[1760,20,3250],[1860,24,3150],[1760,16,2980],[1690,12,2820]]},
 {id:'camp',n:'Gol en propia puerta',t:'toma',hora:3,d:'Aterriza en el punto central del campo de fútbol.',e:[35,70,88],ini:[-180,150,380,5.295],p:[[-684,48]]},
 {id:'gran',n:'La gran travesía',t:'carrera',hora:1,d:'Del campanario al Far Verd. Veinte aros y sin red.',e:[275,200,163],p:[[-260,70,-130],[-90,64,-60],[60,62,-70],[180,50,60],[300,44,260],[430,40,470],[620,36,700],[860,30,900],[1100,34,1120],[1380,26,1280],[1660,30,1420],[1940,34,1560],[2200,40,1650],[2400,30,1790],[2280,16,2060],[2040,20,2330],[1830,14,2640],[1700,24,2960],[1560,30,3280],[1440,30,3500]]}
];
const TIPUS={carrera:'Carrera de aros',cosecha:'Cosecha',reparto:'Reparto',ras:'Vuelo rasante',toma:'Aterrizaje'};
// cuántas estrellas hacen falta para abrir cada reto
const OBRE=[0,0,1,2,4,6,8,10,13,16,19,22];
const RANG=[[0,'Novato'],[4,'Aprendiz'],[9,'Piloto'],[16,'Veterano'],[24,'As del Grau'],[36,'Leyenda de Borriana']];

// ---------- las velas ----------
const VELES=[
 {id:'naranja',n:'Naranja',preu:0,c:[[1,.53,.08],[1,.95,.82],[.07,.33,.2]],m:0,v:1,g:1,p:1},
 {id:'grau',n:'Marinera del Grau',preu:200,c:[[.05,.26,.50],[.96,.96,.94],[.80,.12,.10]],m:1,v:1,g:1.13,p:1},
 {id:'arena',n:'Arenal',preu:350,c:[[.93,.78,.50],[.06,.52,.58],[.98,.94,.84]],m:2,v:1,g:1.02,p:1.3},
 {id:'azahar',n:'Azahar',preu:500,c:[[.97,.97,.93],[.14,.45,.20],[1,.70,.12]],m:3,v:1.06,g:1.03,p:1.05},
 {id:'fallera',n:'Fallera',preu:750,c:[[.72,.05,.12],[.95,.70,.20],[.10,.22,.50]],m:4,v:1.06,g:1.12,p:1},
 {id:'nit',n:'Noche de San Juan',preu:1000,c:[[.05,.05,.12],[1,.36,.10],[.95,.80,.25]],m:5,v:1.12,g:1,p:1.05},
 {id:'cupula',n:'Cúpula del Salvador',preu:1500,c:[[.10,.22,.58],[.92,.92,.95],[.88,.72,.42]],m:1,v:1.1,g:1.12,p:1.2}
];
const D=Object.assign({taronges:0,vela:'naranja',veles:['naranja'],est:{},rec:{},inv:false,nom:'',dia:null,post:{}},ls.get('partida')||{});
const desa=()=>ls.set('partida',D);
const totalE=()=>RETOS.reduce((s,r)=>s+(D.est[r.id]||0),0), rang=()=>RANG.filter(r=>totalE()>=r[0]).pop()[1];
const obert=i=>i===0||(totalE()>=OBRE[i]);
let W=VELES[0];
function colorVela(w){W=w;const a=vela.geometry.attributes.aC.array,N=44,M=9,[A,B,C]=w.c;let k=0;
 for(const baix of[0,1])for(let i=0;i<N;i++)for(let j=0;j<M;j++){const s=(i+.5)/N*2-1,u=Math.abs(s);let c=A;
  if(w.m===0){if(u>.86)c=C;else if(u>.70&&u<.80)c=B;if(!baix&&u<.17&&j>1&&j<7)c=B}
  else if(w.m===1){c=Math.floor((u*7+j*.34)%2)?B:A;if(u>.88)c=C}
  else if(w.m===2){c=j<3?A:j<6?B:C;if(u>.9)c=B}
  else if(w.m===3){c=(i%6===2||i%6===3)&&(j===3||j===4)?C:A;if(u>.8)c=B}
  else if(w.m===4){c=i%4<2?A:B;if(u>.84)c=C;if(j===4)c=C}
  else{c=u+j*.07<.55?A:(Math.floor(i/2)+j)%3?B:C;if(u<.12)c=C}
  if(j<1)c=w.m===5?C:B;for(let v=0;v<4;v++){a[k++]=c[0]*(baix?.9:1);a[k++]=c[1]*(baix?.9:1);a[k++]=c[2]*(baix?.9:1);a[k++]=.9}}
 vela.geometry.attributes.aC.needsUpdate=true}

// ---------- estado ----------
J_=()=>J.mode==='reto';
const J={mode:'menu',fase:'',r:null,i:0,t:0,compte:0,punts:0,ratxa:0,mult:1,en:60,imp:0,tot:0,pausa:false,agafades:0,pen:0,gir:0,ras:0,perd:0,caixes:0,rapid:0,rival:null,temps:[]};
let aros=[],dianes=[],fites,burst,nar,estela,vent,ombraF,mira,pilar;
const fmt=(r,v)=>r.t==='carrera'?(v/1000).toFixed(1).replace('.',',')+' s':Math.round(v)+' puntos';
const millor=(r,a,b)=>r.t==='carrera'?a<b:a>b;
const estrelles=(r,v)=>r.e.filter(x=>r.t==='carrera'?v/1000<=x:v>=x).length;

// ---------- piezas en 3D del juego ----------
const fxm=(vs,fs,o={})=>mat(vs,fs,Object.assign({transparent:true,depthWrite:false},o));
function peces(){
 // aro hinchable
 const tg=new T.TorusGeometry(13,.85,12,56);
 J.gA=tg;J.mA=()=>mat(`varying vec3 w,N;varying float a;void main(){a=atan(position.y,position.x);N=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec3 w,N;varying float a;uniform vec3 uC;uniform float uV;void main(){vec3 n=normalize(N);vec3 v=normalize(cameraPosition-w);float s=step(.5,fract(a*2.5465));vec3 c=mix(uC,vec3(1.,.95,.84),s*.92);c=il(c,n)*1.15+c*(.16+.30*uV*(.6+.4*sin(uT*5.)))+uC*pow(1.-max(dot(n,v),0.),3.)*.8*uV;gl_FragColor=vec4(amb(c,w),1.);}`,{u:{uC:{value:new T.Vector3(1,.42,.04)},uV:{value:0}}});
 J.gD=new T.CircleGeometry(12.3,40);J.mD=()=>fxm(`varying vec2 q;void main(){q=position.xy/12.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 q;uniform float uV;void main(){float d=length(q);float r=smoothstep(.035,.0,abs(d-.36))*.8+smoothstep(.55,1.,d)*.25+smoothstep(.05,.0,abs(fract(d*1.6-uT*.7)-.5))*.10;gl_FragColor=vec4(vec3(1.,.72,.30)*1.4,r*uV);}`,{side:T.DoubleSide,u:{uV:{value:0}}});
 // naranjas
 const o=new Peça();o.bola(0,0,0,1.25,1.18,1.25,[1,.44,.03],12);o.caixa(.35,1.35,0,1.0,.08,.45,[.14,.45,.14],.4,0,.35);o.tub(0,1.25,0,.09,.07,.4,[.3,.2,.1],5);const b=o.fi(),g=new T.InstancedBufferGeometry();for(const k of['position','normal','aC'])g.setAttribute(k,b.attributes[k]);g.setIndex(b.index);
 const iA=new T.InstancedBufferAttribute(new Float32Array(260*4),4);iA.setUsage(T.DynamicDrawUsage);g.setAttribute('iA',iA);g.instanceCount=0;
 nar={a:iA,g,l:[]};posa(new T.Mesh(g,mat(`attribute vec4 aC,iA;varying vec3 w,N,C;void main(){float a=uT*2.4+iA.x*.05;float c=cos(a),s=sin(a);vec3 p=position*abs(iA.w);p=vec3(p.x*c-p.z*s,p.y+sin(uT*2.+iA.x*.09)*.5,p.x*s+p.z*c);N=vec3(normal.x*c-normal.z*s,normal.y,normal.x*s+normal.z*c);C=iA.w<0.?mix(aC.rgb,vec3(1.,.82,.22),.85):aC.rgb;w=iA.xyz+p;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,N,C;void main(){vec3 n=normalize(N),v=normalize(cameraPosition-w);vec3 c=il(C,n)*1.1+C*.38+vec3(1.,.8,.5)*pow(max(dot(reflect(-v,n),uSun),0.),24.)*.9+C*pow(1.-max(dot(n,v),0.),2.5)*.7;gl_FragColor=vec4(amb(c,w),1.);}`)),2);
 // chispas
 const NB=420,bp=new Float32Array(NB*3),bc=new Float32Array(NB*4),bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(bp,3));bg.setAttribute('aC',new T.BufferAttribute(bc,4));
 burst={p:bp,c:bc,g:bg,v:new Float32Array(NB*3),t:new Float32Array(NB),k:0,N:NB,viu:0};posa(new T.Points(bg,fxm(`attribute vec4 aC;varying vec4 C;void main(){C=aC;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float l=length(v.xyz);gl_PointSize=clamp(620./l*(.35+aC.a),1.,18.);C.a*=smoothstep(3.,14.,l);}`,`varying vec4 C;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(C.rgb*(1.+.8*exp(-d*d*4.)),C.a*smoothstep(1.,.55,d));}`)),8);
 // estela de las puntas
 const NE=34,ep=new Float32Array(NE*4*3),ea=new Float32Array(NE*4),ix=[];for(const s of[0,1])for(let i=0;i<NE-1;i++){const k=(s*NE+i)*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}
 const eg=new T.BufferGeometry();eg.setAttribute('position',new T.BufferAttribute(ep,3));eg.setAttribute('aA',new T.BufferAttribute(ea,1));eg.setIndex(ix);estela={p:ep,a:ea,g:eg,N:NE,h:[[],[]],f:0,t:0};
 estela.m=posa(new T.Mesh(eg,fxm(`attribute float aA;varying float a;void main(){a=aA*smoothstep(7.,26.,distance(position,cameraPosition))*.8;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying float a;void main(){gl_FragColor=vec4(vec3(1.,.93,.80)*(uAmb+uSunC*.7+.15),a);}`,{side:T.DoubleSide})),6);
 // líneas de viento
 const vp=[],vk=[];for(let i=0;i<70;i++){const s=[rnd(),rnd(),rnd()];vp.push(...s,...s);vk.push(0,1)}const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute(vp,3));vg.setAttribute('aK',new T.Float32BufferAttribute(vk,1));
 vent={u:{uD:{value:new T.Vector3()},uF:{value:0}}};posa(new T.LineSegments(vg,fxm(`attribute float aK;uniform vec3 uD;uniform float uF;varying float a;void main(){vec3 B=vec3(56.,34.,56.);vec3 p=cameraPosition+mod(position*B-cameraPosition,B)-B*.5;p+=uD*aK*(1.5+uF*5.);vec4 v=viewMatrix*vec4(p,1.);a=uF*aK*smoothstep(5.,14.,length(v.xyz));gl_Position=projectionMatrix*v;}`,`varying float a;void main(){gl_FragColor=vec4(1.,1.,1.,a*.5);}`,{u:vent.u})),7);
 // fantasma: tu mejor vuelta
 const mf=fxm(`varying vec3 N,w;void main(){N=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 N,w;void main(){float f=1.-abs(dot(normalize(N),normalize(cameraPosition-w)));float l=length(w-cameraPosition);gl_FragColor=vec4(mix(vec3(.55,.85,1.),vec3(1.),f),(.16+.5*f*f)*smoothstep(8.,30.,l));}`,{side:T.DoubleSide});
 ombraF=new T.Group();ombraF.rotation.order='YXZ';for(const m of[vela,pilot]){const q=new T.Mesh(m.geometry,mf);q.frustumCulled=false;q.renderOrder=6;ombraF.add(q)}ombraF.visible=false;S.add(ombraF);
 // diana del suelo, columna de luz y punto de caída
 const dg=new T.PlaneGeometry(2,2);dg.rotateX(-Math.PI/2);
 J.gT=dg;J.mT=()=>fxm(`varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying vec2 q;uniform float uV;void main(){float d=length(q);if(d>1.)discard;float r=d*4.;vec3 c=mix(vec3(1.,.95,.84),vec3(1.,.40,.03),step(.5,fract(r*.5)));if(d<.13)c=vec3(.08,.33,.2);float a=.82*smoothstep(1.,.96,d);a=mix(a,.12,1.-uV);gl_FragColor=vec4(c*(uAmb*.7+uSunC*.5+.35)*(1.+.25*sin(uT*4.-d*7.)),a);}`,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,u:{uV:{value:1}}});
 const cg=new T.CylinderGeometry(1,1,1,20,1,true);cg.translate(0,.5,0);J.gP=cg;J.mP=()=>fxm(`varying float h,k;void main(){h=position.y;k=smoothstep(35.,130.,distance((modelMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`varying float h,k;uniform float uV;void main(){gl_FragColor=vec4(vec3(1.,.66,.22)*1.3,uV*k*.42*pow(1.-h,1.6)*(.8+.2*sin(uT*3.)));}`,{side:T.DoubleSide,blending:T.AdditiveBlending,u:{uV:{value:1}}});
 const mg=new T.RingGeometry(.72,1,36);mg.rotateX(-Math.PI/2);mira=posa(new T.Mesh(mg,fxm(`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`void main(){gl_FragColor=vec4(vec3(.3,.95,1.)*1.2,.85);}`,{depthTest:false})),7);mira.visible=false;
 // caja que cae
 const c=new Peça();c.caixa(0,0,0,1.9,1.1,1.4,[.66,.44,.22]);for(const s of[-1,1])c.caixa(0,s*.3,.72,2,.22,.06,[.80,.58,.32]);for(let i=0;i<7;i++)c.bola(-.7+(i%4)*.46,.72+(i>3?.25:0),-.35+(i%3)*.35,.33,.33,.33,[1,.45,.04],8);J.gC=c.fi();J.mC=LLIS();J.caigudes=[];
}
function neteja(){for(const a of aros){S.remove(a.m,a.d);a.m.material.dispose();a.d.material.dispose()}for(const d of dianes){S.remove(d.m,d.p);d.m.material.dispose();d.p.material.dispose()}for(const c of J.caigudes)S.remove(c.m);aros=[];dianes=[];J.caigudes=[];nar.l=[];nar.g.instanceCount=0;ombraF.visible=false;mira.visible=false;for(const h of estela.h)h.length=0}
function espurna(x,y,z,c,n=26,f=15,puja=4){for(let i=0;i<n;i++){const k=burst.k=(burst.k+1)%burst.N,a=Math.random()*6.283,e=Math.acos(2*Math.random()-1),v=f*(.4+.6*Math.random());burst.p.set([x,y,z],k*3);burst.v.set([Math.sin(e)*Math.cos(a)*v,Math.cos(e)*v+puja,Math.sin(e)*Math.sin(a)*v],k*3);burst.t[k]=1;burst.c.set([...(Math.random()<.3?[1,.95,.8]:c),1],k*4)}burst.viu=1.6}

// ---------- caminos ----------
const spline=(p,tancat)=>{const V3=p.map(q=>V(q));const c=new T.CatmullRomCurve3(V3,!!tancat,'centripetal');return c};
function posaNaranjas(c,sep,onada,alt){const L=c.getLength(),n=Math.min(250,Math.floor(L/sep));for(let i=0;i<n;i++){const grup=Math.floor(i/14);if(i%14>10)continue;const u=i/n,q=c.getPointAt(u),t=c.getTangentAt(u),l=Math.sin(grup*1.7+i*.22)*onada;const x=q.x-t.z*l,z=q.z+t.x*l,y=Math.max(q.y+Math.sin(i*.31)*alt,surf(x,z)+8);nar.l.push({x,y,z,x0:x,y0:y,z0:z,or:i%14===10,t:0,viu:1})}}
function pintaNaranjas(){const a=nar.a.array;let n=0;for(const o of nar.l)if(o.viu>0){a[n*4]=o.x;a[n*4+1]=o.y;a[n*4+2]=o.z;a[n*4+3]=(o.or?-1.35:1)*o.viu;n++}nar.g.instanceCount=n;nar.a.needsUpdate=true}

// ---------- reto del día ----------
function repteDia(){const d=new Date(),n=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();let s=n*2654435761>>>0;const q=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};q();q();
 const orig=[[-420,-120],[250,200],[900,900],[1500,1300],[2250,1500],[1750,2300],[900,2550],[300,1800],[-300,1500]],k=q()*orig.length|0;let[x,z]=orig[k],h=q()*6.28,y=50;const p=[];
 for(let i=0;i<13;i++){p.push([Math.round(x),Math.round(Math.max(y,surf(x,z)+18)),Math.round(z)]);h+=(q()-.5)*1.5;const v=Math.atan2(900-x,-(1400-z));let a=v-h;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.hypot(900-x,1400-z)>1300)h+=a*.55;const l=130+q()*70;x+=Math.sin(h)*l;z-=Math.cos(h)*l;y=clamp(y+(q()-.52)*44,20,90)}
 let L=120;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][2]-p[i-1][2]);return{id:'dia-'+n,dia:1,n:'Reto del día',t:'carrera',hora:n%5===2?0:n%5,d:'Trece aros nuevos cada mañana, iguales para todos.',e:[Math.round(L/19),Math.round(L/27),Math.round(L/33)],p}}
const DIA=()=>J.dia&&J.dia.id===repteDia().id?J.dia:(J.dia=repteDia());

// ---------- empezar ----------
function prepara(r,rival){
 neteja();encen();J.mode='reto';J.r=r;J.rival=rival||null;Object.assign(J,{fase:'compte',compte:3.4,i:0,t:0,punts:0,ratxa:0,mult:1,en:r.t==='toma'?0:60,imp:0,pausa:false,agafades:0,pen:0,ras:0,perd:0,rapid:0,tir:0,temps:[],bip:4,grava:[],gt:0,maxv:0,net:0});
 if(vista===2)vista=0;hora=r.hora;const p=r.p;let ini=r.ini;
 if(r.t==='carrera'){
  p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];let dx=b[0]-a[0],dz=b[2]-a[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const y=Math.max(q[1],surf(q[0],q[2])+15);const m=posa(new T.Mesh(J.gA,J.mA()),3),d=posa(new T.Mesh(J.gD,J.mD()),7);m.position.set(q[0],y,q[2]);m.rotation.y=Math.atan2(dx,dz);d.position.copy(m.position);d.rotation.copy(m.rotation);aros.push({x:q[0],y,z:q[2],nx:dx,nz:dz,m,d,s:1})});
  const a=aros[0],b=aros[1],l=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;ini=[a.x-dx*125,a.y+5,a.z-dz*125,Math.atan2(dx,-dz)];
  for(let i=1;i<aros.length;i++){const a=aros[i-1],b=aros[i];if(i%2===0)for(let k=2;k<6;k++){const u=k/7,x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);nar.l.push({x,y:Math.max(lerp(a.y,b.y,u),surf(x,z)+9),z,or:0,t:0,viu:1})}}
  const g=ls.get('fant-'+r.id);J.fant=Array.isArray(g)&&g.length>10?g:null;J.fr=D.rec[r.id]!==undefined?ls.get('pas-'+r.id):null}
 else if(r.t==='cosecha'){const c=spline(p,true);posaNaranjas(c,10,9,4);const a=c.getPointAt(0),b=c.getTangentAt(0);ini=[a.x-b.x*90,a.y+12,a.z-b.z*90,Math.atan2(b.x,-b.z)]}
 else if(r.t==='ras'){const c=spline([[ini[0],7,ini[2]],...p.map(q=>[q[0],6,q[1]])]);posaNaranjas(c,13,10,1.5)}
 else{const gran=r.t==='toma'?26:15;for(const q of p){const y=surf(q[0],q[1])+.35,m=posa(new T.Mesh(J.gT,J.mT()),-1),c=posa(new T.Mesh(J.gP,J.mP()),5);m.position.set(q[0],y,q[1]);m.scale.setScalar(gran);c.position.copy(m.position);c.scale.set(gran*.32,r.t==='toma'?60:85,gran*.32);dianes.push({x:q[0],y,z:q[1],r:gran,m,p:c,fet:false})}if(r.t==='toma')dianes[0].m.position.y+=.1;J.caixes=r.t==='reparto'?p.length*2:0}
 J.tot=nar.l.length;pintaNaranjas();enlaira(...ini);E.estat='vol';E.v=r.t==='toma'?17:28;P.y=ini[1];J.y0=ini[1];
 document.body.dataset.mode='reto';$('#hud').hidden=false;$('#hud').classList.remove('net');menu(false);tanca();cartell(r);pantalla();avisT=0;$('#avis').classList.remove('on')}
function cartell(r){const c=$('#cartell');c.replaceChildren(el('h2','',r.n),el('p','',r.d));const m=el('div','metes');r.e.forEach((x,i)=>{const s=el('span');s.append(estrella(3),document.createTextNode(' '+(r.t==='carrera'?x+' s':x)));s.firstChild.style.setProperty('--n',i+1);s.dataset.n=i+1;m.append(s)});c.append(m);if(J.rival)c.append(el('p','rival',J.rival.nom+' hizo '+fmt(r,J.rival.v)));c.classList.add('on')}
const SVGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 6 6.500.8-4.800 4.500 1.300 6.500L12 17.200 6.200 20.400l1.300-6.500L2.700 9.400l6.500-.8z"/></svg>';
function estrella(){const i=el('i','est');i.innerHTML=SVGE;return i}
function lliure(){neteja();encen();J.mode='lliure';J.r=null;J.fase='';J.pausa=false;document.body.dataset.mode='lliure';menu(false);tanca();$('#cartell').classList.remove('on');$('#hud').hidden=false;
 enlaira(-430,150,-150,1.98);E.estat='vol';E.bv=0;sua.x=sua.y=0;avis('Buen vuelo',D.lliure?'':'Arrastra el dedo para girar, subir y bajar. Haz una foto de lo que más te guste.',D.lliure?3:8);D.lliure=1;desa();pantalla()}
function alMenu(){neteja();J.mode='menu';J.fase='';J.pausa=false;document.body.dataset.mode='menu';tanca();$('#cartell').classList.remove('on');$('#hud').hidden=true;$('#terra').hidden=true;Object.assign(P,{x:-330,y:112,z:-150});Object.assign(E,{bv:0,h:1.98,b:0,v:17,vz:0,p:0});vista=0;camOk=false;arbC=[1e9,1e9];E.estat='espera';menu(true)}

// ---------- vuelo de los retos: más ágil que el libre ----------
function entrades(){let x=ctl.x+(tecles.ArrowRight||tecles.KeyD?1:0)-(tecles.ArrowLeft||tecles.KeyA?1:0),y=ctl.y+(tecles.ArrowUp||tecles.KeyW?1:0)-(tecles.ArrowDown||tecles.KeyS?1:0);if(D.inv)y=-y;if(!dit&&incl.on){x+=incl.x;y+=incl.y}return[clamp(x,-1,1),clamp(y,-1,1)]}
const incl={on:false,x:0,y:0,b0:null};
function inclina(v){incl.on=v;incl.b0=null;incl.x=incl.y=0;removeEventListener('deviceorientation',llegeix);if(v)addEventListener('deviceorientation',llegeix)}
function llegeix(e){if(e.gamma==null)return;const a=screen.orientation?.angle??window.orientation??0;let x,y;if(a===90){x=e.beta;y=-e.gamma}else if(a===270||a===-90){x=-e.beta;y=e.gamma}else{x=e.gamma;y=e.beta}if(incl.b0===null)incl.b0=y;const z=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.10)/.90;incl.x=z(clamp(x/26,-1,1));incl.y=z(clamp((y-incl.b0)/24,-1,1))}
function fisicaRepte(dt){
 const r=J.r;let[sx,sy]=entrades();const toma=r.t==='toma';
 let vol=(ctl.puja||tecles.Space)&&r.t!=='reparto'&&!toma||(tecles.ShiftLeft||tecles.ShiftRight||ctl.imp)&&r.t==='reparto';
 if(vol&&J.en>0&&(J.imp>.05||J.en>6)){J.en=Math.max(0,J.en-32*dt);if(J.imp<.05)fx('vent');J.imp=lerp(J.imp,1,1-Math.exp(-dt*7))}else{J.imp=lerp(J.imp,0,1-Math.exp(-dt*3.5));if(!toma)J.en=Math.min(100,J.en+5.5*dt)}
 const base=(toma?16:28)*W.v,vt=base+(sy<0?-sy*13*W.v:-sy*9)+J.imp*15;E.v=lerp(E.v,vt,1-Math.exp(-dt*1.8));
 E.b=lerp(E.b,(sx*.62+sx*Math.abs(sx)*.36),1-Math.exp(-dt*4.2));E.h+=E.b*1.18*W.g*Math.pow(28/Math.max(E.v,15),.40)*dt;
 let vz=(toma?-3.4:-1.1)/W.p+(sy<0?sy*11:sy*(toma?2.6:6))+J.imp*12-E.b*E.b*1.1+(toma?0:lift(P.x,P.y,P.z)*.7);
 const fx_=Math.sin(E.h),fz=-Math.cos(E.h),s0=surf(P.x,P.z),s1=Math.max(surf(P.x+fx_*13,P.z+fz*13),surf(P.x+fx_*22,P.z+fz*22),s0),dina=dianes[0]&&toma&&Math.hypot(P.x-dianes[0].x,P.z-dianes[0].z)<45;
 if(s1>2.4&&!dina&&P.y<s1+7.5)vz=Math.max(vz,(s1+6.5-P.y)*2.6);
 E.vz=lerp(E.vz,vz,1-Math.exp(-dt*3));P.y+=E.vz*dt;P.x+=fx_*E.v*dt;P.z+=fz*E.v*dt;E.p=lerp(E.p,-(E.v-22)*.010+E.vz*.022,1-Math.exp(-dt*4));if(P.y>330)P.y=330;
 if(E.v>J.maxv)J.maxv=E.v;const terra=s0>2.4&&dina?s0:0;
 if(P.y<terra+1){if(toma){P.y=terra+.55;E.estat='terra';terraS=terra;fi();return}
  P.y=1.02;E.vz=6;E.v*=.72;trencaRatxa('Al suelo');espurna(P.x,1,P.z,clase(P.x,P.z)===0?[.8,.95,1]:[.8,.7,.5],30,9,7);fx('golpe',1,.5);sacse=.6}
 const dx=1100-P.x,dz=1500-P.z;if(Math.hypot(dx,dz)>5000){let a=Math.atan2(dx,-dz)-E.h;a=Math.atan2(Math.sin(a),Math.cos(a));E.h+=clamp(a,-1,1)*dt}}
let sacse=0;
function trencaRatxa(t){if(J.ratxa>2||J.mult>1.5)globus(t||'Racha perdida','mal');J.ratxa=0;J.mult=1;J.ras=0}
function guanya(p){J.en=Math.min(100,J.en+p)}

// ---------- reglas ----------
function regles(dt){
 const r=J.r;J.t+=dt;J.rapid-=dt;
 // naranjas con imán
 let canvi=false;for(const o of nar.l){if(o.viu<=0){if((r&&r.t==='cosecha')&&(o.t-=dt)<=0&&Math.hypot(P.x-o.x0,P.z-o.z0)>120){Object.assign(o,{x:o.x0,y:o.y0,z:o.z0,viu:1});canvi=true}continue}
  const dx=P.x-o.x,dy=P.y+2-o.y,dz=P.z-o.z,d2=dx*dx+dy*dy+dz*dz;if(d2<400){const d=Math.sqrt(d2);if(d<6.5){o.viu=0;o.t=16;cull(o)}else{const k=Math.min(1,dt*(26-d)*.42);o.x+=dx*k;o.y+=dy*k;o.z+=dz*k}canvi=true}}
 if(canvi)pintaNaranjas();
 if(!r)return;
 if(r.t==='carrera')carrera(dt);else{
  if(r.t==='ras')rasant(dt);if(r.t==='reparto')reparte(dt);if(r.t==='cosecha'&&J.rapid<=0&&J.ratxa){if(J.mult>1)globus('Cadena rota','mal');J.ratxa=0;J.mult=1}
  if(r.s){const q=r.s-J.t;if(q<=5&&Math.ceil(q)<J.bip){J.bip=Math.ceil(q);if(q>0)nota(660,.10,.25,0,'triangle')}if(q<=0&&J.fase==='joc'&&!J.caigudes.length)fi()}}
 // rozar tejados, agua o naranjos también carga impulso
 const alt_=P.y-Math.max(surf(P.x,P.z),0);if(r.t!=='toma'&&alt_<11&&E.v>19){guanya(8*dt);J.prop=(J.prop||0)+dt}else J.prop=0;
}
function cull(o){D.taronges+=o.or?5:1;J.agafades+=o.or?5:1;guanya(o.or?18:5);espurna(o.x,o.y,o.z,[1,.5,.05],o.or?26:9,o.or?13:8,2);
 if(J.r&&(J.r.t==='cosecha'||J.r.t==='ras')){if(J.r.t==='cosecha'){J.ratxa++;J.rapid=3.2;const m=Math.min(6,1+Math.floor(J.ratxa/7));if(m>J.mult){J.mult=m;globus('×'+m,'be');fx('puja')}}J.punts+=(o.or?50:10)*Math.floor(J.mult)}
 else{J.ratxaN=(performance.now()-(J.tn||0)<1500)?(J.ratxaN||0)+1:0;J.tn=performance.now()}
 fx('naranja',.9+Math.min(12,J.r&&J.r.t==='cosecha'?J.ratxa%14:J.ratxaN||0)*.055,o.or?.75:.45)}
function carrera(dt){
 const a=aros[J.i];if(!a)return;const dx=P.x-a.x,dz=P.z-a.z,s=dx*a.nx+dz*a.nz,sa=J.sa??-1;J.sa=s;const lat=dx*-a.nz+dz*a.nx,rad=Math.hypot(lat,P.y+3-a.y);let ok=0;
 if(sa<0&&s>=0&&rad<14.5)ok=1;else if(sa<0&&s>=0&&rad<75)ok=-1;else if(s>70&&Math.hypot(dx,dz)>210)ok=-1;
 if(!ok)return;J.sa=-1;J.temps.push(Math.round(J.t*1000));
 const fr=J.fr&&J.fr[J.i]?(J.temps[J.i]-J.fr[J.i])/1000:null,dif=fr===null||Math.abs(fr)<.05?'':' '+(fr>0?'+':'−')+Math.abs(fr).toFixed(1).replace('.',',')+' s';
 if(ok>0){const bo=rad<5.2;J.ratxa++;J.net+=bo?1:0;guanya(bo?24:10);a.f=1;espurna(a.x,a.y,a.z,bo?[1,.8,.25]:[1,.5,.08],bo?46:24,bo?24:16,3);globus((bo?'¡Perfecto!':J.ratxa>4?'Racha '+J.ratxa:'Dentro')+dif,bo?'be':'');acord(J.ratxa,bo);if(bo)E.v+=4;sacse=Math.max(sacse,bo?.22:.1)}
 else{J.t+=2;J.pen+=2;globus('Aro fallado, +2 s','mal');trencaRatxa();fx('golpe',1.3,.3);a.f=1;a.err=1}
 J.i++;if(J.i>=aros.length)fi()}
function rasant(dt){const h=P.y-Math.max(surf(P.x,P.z),0),bo=h<9;J.alt=h;if(bo){J.ras+=dt;J.perd=0;const m=Math.min(8,1+Math.floor(J.ras/2.6));if(m>J.mult){J.mult=m;globus('×'+m,'be');fx('puja')}J.punts+=dt*9*J.mult*E.v/28*(h<4.5?1.6:1);if(clase(P.x,P.z)===0&&Math.random()<dt*30)espurna(P.x-Math.sin(E.h)*3,.4,P.z+Math.cos(E.h)*3,[.85,.96,1],3,4,3)}else if(h>13&&(J.perd+=dt)>1.1&&J.mult>1)trencaRatxa('Demasiado alto')}
// cajas: caída con algo de rozamiento
function cau(c,dt){c.vx*=1-.10*dt;c.vz*=1-.10*dt;c.vy-=9.8*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt}
const nova=()=>({x:P.x+Math.sin(E.h)*.5,y:P.y-1.6,z:P.z-Math.cos(E.h)*.5,vx:Math.sin(E.h)*E.v*.92,vy:E.vz*.6,vz:-Math.cos(E.h)*E.v*.92});
function solta(){if(J.mode!=='reto'||J.r.t!=='reparto'||J.fase!=='joc'||J.caixes<=0||J.tir>0||J.pausa)return;J.tir=.45;J.caixes--;const c=nova();c.m=posa(new T.Mesh(J.gC,J.mC),2);c.m.rotation.y=-E.h;J.caigudes.push(c);fx('suelta',.8,.8);pantalla()}
function reparte(dt){
 J.tir-=dt;const q=nova();for(let i=0;i<90&&q.y>Math.max(surf(q.x,q.z),0);i++)cau(q,.08);mira.visible=J.caixes>0;mira.position.set(q.x,Math.max(surf(q.x,q.z),0)+.8,q.z);const sc=3.4+Math.sin(temps*6)*.3;mira.scale.set(sc,1,sc);
 for(const c of[...J.caigudes]){cau(c,dt);c.m.position.set(c.x,c.y,c.z);c.m.rotation.x+=dt*1.6;const s=Math.max(surf(c.x,c.z),0);if(c.y>s)continue;S.remove(c.m);J.caigudes.splice(J.caigudes.indexOf(c),1);
  let b=null,bd=1e9;for(const d of dianes){const l=Math.hypot(c.x-d.x,c.z-d.z);if(!d.fet&&l<bd){bd=l;b=d}}
  if(b&&bd<17){b.fet=true;J.ratxa++;J.mult=Math.min(3,1+(J.ratxa-1)*.5);const p=Math.round((bd<5?100:bd<10?60:30)*J.mult);J.punts+=p;globus((bd<5?'¡Diana! ':bd<10?'Bien ':'Justo ')+'+'+p,bd<10?'be':'');espurna(b.x,b.y+1,b.z,[1,.46,.04],bd<5?60:32,17,11);fx('caja',1,.6);fx('diana',bd<5?1.2:1,.35);acord(J.ratxa,bd<5)}
  else{J.ratxa=0;J.mult=1;globus(clase(c.x,c.z)===0?'Al agua':'Fuera','mal');espurna(c.x,s+.5,c.z,clase(c.x,c.z)===0?[.8,.95,1]:[1,.46,.04],22,9,8);fx('caja',.8,.35)}}
 if(J.fase==='joc'&&(dianes.every(d=>d.fet)||(J.caixes<=0&&!J.caigudes.length)))fi()}

// ---------- final ----------
function fi(){
 if(J.fase==='fi')return;const r=J.r;J.fase='fi';J.tfi=0;ctl.puja=false;mira.visible=false;let v;
 if(r.t==='carrera')v=Math.round(J.t*1000);
 else if(r.t==='toma'){const d=Math.hypot(P.x-dianes[0].x,P.z-dianes[0].z);J.dist=d;v=Math.max(0,Math.round(100-d*2.4));fx('toma',1,.9);espurna(P.x,P.y,P.z,[.9,.8,.6],24,7,3)}
 else{if(r.t==='reparto'&&dianes.every(d=>d.fet))J.punts+=Math.max(0,Math.round((r.s-J.t)*3));v=Math.round(J.punts)}
 const e=estrelles(r,v),ant=r.dia?(D.dia&&D.dia.id===r.id?D.dia.v:undefined):D.rec[r.id],rec=ant===undefined||millor(r,v,ant),abans=r.dia?0:(D.est[r.id]||0),novesE=Math.max(0,e-abans);let premi=r.dia?(ant===undefined?e*20:0):novesE*30+(e?5:0);const obertes=RETOS.map((_,i)=>obert(i));
 if(rec){if(r.dia)D.dia={id:r.id,v};else D.rec[r.id]=v;if(r.t==='carrera'){ls.set('fant-'+r.id,J.grava.slice(0,4500));ls.set('pas-'+r.id,J.temps)}}
 if(!r.dia)D.est[r.id]=Math.max(abans,e);D.taronges+=premi;desa();
 const nous=RETOS.filter((q,i)=>obert(i)&&!obertes[i]);
 setTimeout(()=>{if(J.r===r&&J.fase==='fi')resultat(r,v,e,rec,ant,premi,nous)},r.t==='toma'?1500:1100);
 $('#cartell').classList.remove('on');if(e)fanfarria(e);else nota(196,.10,1.4,0,'triangle')}

// ---------- música y efectos ----------
const SO={};async function carregaSo(){for(const n of['naranja','toma','caja','golpe','clic','suelta','diana'])try{const r=await fetch('so/'+n+'.mp3');SO[n]=await new Promise((a,b)=>r.arrayBuffer().then(x=>{const p=AC.decodeAudioData(x,a,b);p?.catch?.(b)}))}catch(e){}}
function fx(n,ve=1,g=.5){if(!so||mut)return;const t=AC.currentTime;
 if(n==='vent'){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();s.buffer=so.soroll;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(1900,t+.35);f.frequency.exponentialRampToValueAtTime(500,t+1.1);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.75,t+.12);v.gain.exponentialRampToValueAtTime(.001,t+1.2);s.connect(f).connect(v).connect(so.mas);s.start(t,Math.random()*2,1.3);return}
 if(n==='puja'){nota(587.3,.09,.35,0,'triangle');nota(880,.09,.5,.08,'triangle');return}
 const b=SO[n];if(!b)return;const s=AC.createBufferSource(),v=AC.createGain();s.buffer=b;s.playbackRate.value=ve;v.gain.value=g;s.connect(v).connect(so.mas);s.start()}
const PENT=[293.7,329.6,370,440,493.9,587.3,659.3,740,880,987.8,1174.7];
function acord(k,bo){const b=Math.min(k,7);nota(PENT[b],.12,.9,0,'triangle');nota(PENT[Math.min(10,b+2)],.09,1,.05,'triangle');if(bo)nota(PENT[Math.min(10,b+4)],.09,1.3,.11,'triangle')}
function fanfarria(e){[0,2,4,5,7].slice(0,2+e).forEach((k,i)=>nota(PENT[k+2],.13,1.1,i*.13,'triangle'))}
const BAIX=[73.4,73.4,110,98],PAS=60/116/4;
function ritme(){ // batería y bajo generados al vuelo; suben con la racha
 if(!so||mut||J.mode!=='reto'||J.pausa||J.fase==='fi'&&J.tfi>.6){if(so)so.pas=0;return}
 const t=AC.currentTime;if(!so.pas||so.pas<t-.3){so.pas=t+.05;so.k=0}
 const nivell=J.fase==='compte'?0:J.r.t==='toma'?0:1+Math.min(2,(J.ratxa>4?1:0)+(J.mult>=3||J.ratxa>8?1:0));
 while(so.pas<t+.16){const k=so.k++,s=k%16,c=Math.floor(k/32)%4,a=so.pas;
  const cop=(f0,f1,d,g)=>{const o=AC.createOscillator(),v=AC.createGain();o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+d*.6);v.gain.setValueAtTime(g,a);v.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(v).connect(so.mus);o.start(a);o.stop(a+d)},
  xs=(g,d,f)=>{const q=AC.createBufferSource(),h=AC.createBiquadFilter(),v=AC.createGain();q.buffer=so.blanc;h.type='highpass';h.frequency.value=f;v.gain.setValueAtTime(g,a);v.gain.exponentialRampToValueAtTime(.001,a+d);q.connect(h).connect(v).connect(so.mus);q.start(a,Math.random(),d)},
  to=(f,g,d,w,lp)=>{const o=AC.createOscillator(),v=AC.createGain(),h=AC.createBiquadFilter();o.type=w;o.frequency.value=f;h.type='lowpass';h.frequency.value=lp;v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(g,a+.012);v.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(h).connect(v).connect(so.mus);if(w==='square')v.connect(so.eco);o.start(a);o.stop(a+d+.02)};
  if(nivell>0){if(s%4===0)cop(130,44,.26,.55);if(s%4===2)xs(.10,.05,7000);if(nivell>1&&s%2)xs(.045,.035,8500);if(nivell>1&&(s===4||s===12))xs(.20,.14,1800);
   if([0,3,6,8,11,14].includes(s))to(BAIX[c],.30,.24,'sawtooth',420);if(nivell>2&&s%8===4)xs(.09,.2,5000)}
  if((nivell>0?[0,3,6,10,12]:[0,8]).includes(s)){const f=PENT[(k*5+c*2+s)%7]*(nivell>1&&s>7?1:.5);to(f,.055,.34,'square',1500)}
  so.pas+=PAS}}

// ---------- pantalla de juego ----------
const glo=[];
function globus(t,c=''){const g=glo.length<5?(glo.push(el('span')),glo[glo.length-1]):glo[(J.gk=(J.gk||0)+1)%5];if(!g.isConnected)$('#globus').append(g);g.textContent=t;g.className=c;g.style.animation='none';g.offsetWidth;g.style.animation=''}
function pantalla(){const r=J.r,R_=J.mode==='reto';$('#marca').hidden=!R_;$('#puja').hidden=!R_||r.t==='toma';$('#foto').hidden=R_;$('#gas').hidden=!R_;$('#puja').textContent=R_?(r.t==='reparto'?'Soltar':'Impulso'):'Subir';$('#imp2').hidden=!(R_&&r.t==='reparto');$('#anell').style.display=R_&&r.t!=='toma'?'':'none';$('#mapa').hidden=R_&&innerHeight<560}
const ORDRE=(n)=>n<10?'0'+n:n;
function hudRepte(dt,n){
 const r=J.r;if(n%3)return;
 if(J.mode==='reto'){let g,s;if(r.t==='carrera'){g=J.t.toFixed(1).replace('.',',');s=Math.min(J.i+(J.fase==='fi'?0:1),aros.length)+' de '+aros.length}else if(r.t==='toma'){g=Math.round(Math.hypot(P.x-dianes[0].x,P.z-dianes[0].z))+' m';s='al centro'}else{const q=Math.max(0,Math.ceil(r.s-J.t));g=Math.round(J.punts);s=q+' s'+(r.t==='reparto'?', '+J.caixes+' cajas':'')}
  $('#gran').textContent=g;$('#petit').textContent=s;$('#petit').classList.toggle('pressa',!!r.s&&r.s-J.t<10);const m=$('#mult');const q=r.t==='carrera'?(J.ratxa>1?'Racha '+J.ratxa:''):(J.mult>1?'×'+(J.mult%1?J.mult.toFixed(1).replace('.',','):J.mult):'');if(m.textContent!==q){m.textContent=q;m.classList.remove('pop');m.offsetWidth;m.classList.add('pop')}
  $('#anell circle+circle').style.strokeDashoffset=String(289*(1-J.en/100));$('#puja').classList.toggle('buit',J.en<6&&r.t!=='reparto')}
 $('#saldo').textContent=D.taronges;$('#saldoh').hidden=J.mode!=='reto';
 // flecha hacia lo siguiente
 let o=null;const rt=r?r.t:'lloc';if(J.mode==='lliure'&&E.estat==='vol')o=properaPostal();if(J.mode==='reto'&&J.fase!=='fi'){if(r.t==='carrera')o=aros[J.i];else if(r.t==='reparto'){let b=1e9;for(const d of dianes)if(!d.fet){const l=Math.hypot(P.x-d.x,P.z-d.z),a=Math.atan2(d.x-P.x,-(d.z-P.z))-E.h,q=l*(1.5-Math.cos(a)*.5);if(q<b){b=q;o=d}}}else if(r.t==='toma')o=dianes[0];else if(r.t==='cosecha'){let b=1e9;for(const q of nar.l)if(q.viu>0){const l=Math.hypot(P.x-q.x,P.z-q.z),a=Math.atan2(q.x-P.x,-(q.z-P.z))-E.h,k=l*(1.7-Math.cos(a)*.7);if(k<b){b=k;o=q}}}}
 const f=$('#fita');if(!o){f.hidden=true}else{f.hidden=rt==='reparto'&&Math.hypot(P.x-o.x,P.z-o.z)<45;const d=Math.hypot(P.x-o.x,P.z-o.z);tmp.set(o.x,o.y+(rt==='carrera'?17:rt==='cosecha'?3:14),o.z).applyMatrix4(cam.matrixWorldInverse);const dar=tmp.z>-1,cx=tmp.x,cy=tmp.y;tmp.applyMatrix4(cam.projectionMatrix);let x=tmp.x,y=tmp.y;const fora=dar||Math.abs(x)>.86||y>.52||y<-.62;
  if(fora){let a=dar?Math.atan2(cy*.3,cx||.01):Math.atan2(y,x);x=Math.cos(a)*.80;y=clamp(Math.sin(a)*.6,-.42,.46);f.style.setProperty('--g',(-a*180/Math.PI+90)+'deg')}
  f.classList.toggle('fora',fora);{const X=(x+1)/2*innerWidth,b=f.lastElementChild,w=b.offsetWidth/2+10;b.style.marginLeft=(X-w<0?w-X:X+w>innerWidth?innerWidth-X-w:0)+'px'}f.style.transform=`translate(${((x+1)/2*innerWidth).toFixed(0)}px,${((1-y)/2*innerHeight).toFixed(0)}px)`;f.lastElementChild.textContent=Math.round(d)+' m';f.lastElementChild.textContent=(o.n?o.n+', ':'')+Math.round(d/(o.n?10:1))*(o.n?10:1)+' m';f.style.opacity=(rt==='cosecha'||rt==='lloc')&&!fora?0:1}}

// ---------- cada fotograma ----------
function partida(dt){
 if(J.mode==='reto'){
  if(J.fase==='compte'&&!J.pausa){J.compte-=dt;const q=Math.ceil(J.compte);const c=$('#compte');if(q<J.bip){J.bip=q;if(q>0&&q<=3){c.textContent=q;c.className='';c.offsetWidth;c.className='on';nota(440,.14,.3,0,'triangle')}}if(J.compte<=0){J.fase='joc';J.bip=99;c.textContent='¡Ya!';c.className='';c.offsetWidth;c.className='on';nota(880,.16,.7,0,'triangle');fx('vent');$('#cartell').classList.remove('on');camOk=false}}
  if(J.fase==='fi')J.tfi+=dt;
  if(J.fase==='joc'&&!J.pausa&&J.r.ajuda&&!(D.est[J.r.id]>0)&&J.i<J.r.ajuda.length){const h=$('#ajuda');if(h.textContent!==J.r.ajuda[J.i])h.textContent=J.r.ajuda[J.i];h.hidden=false}else $('#ajuda').hidden=true;
  // grabación a 5 por segundo y fantasma
  if(J.fase==='joc'&&J.r.t==='carrera'&&!J.pausa){J.gt+=dt;while(J.gt>=.2){J.gt-=.2;J.grava.push(Math.round(P.x*4),Math.round(P.y*4),Math.round(P.z*4),Math.round(E.h*100),Math.round(E.b*100))}
   if(J.fant){const u=(J.t-J.pen)/.2,k=Math.floor(u),f=u-k,g=J.fant;if((k+1)*5+4<g.length&&k>=0){const a=k*5,b=a+5;ombraF.visible=true;ombraF.position.set(lerp(g[a],g[b],f)/4,lerp(g[a+1],g[b+1],f)/4,lerp(g[a+2],g[b+2],f)/4);ombraF.rotation.set(0,-lerp(g[a+3],g[b+3],f)/100,-lerp(g[a+4],g[b+4],f)/100)}else ombraF.visible=false}}
  aros.forEach((a,i)=>{const q=i-J.i;a.m.visible=q>=0&&q<4||a.f>0;a.m.material.uniforms.uV.value=q===0?1:0;a.m.material.uniforms.uC.value.set(...(a.err?[.35,.35,.4]:q===0?[1,.40,.03]:[.98,.68,.30]));a.d.visible=q===0;a.d.material.uniforms.uV.value=1;if(a.f>0){a.f=Math.max(0,a.f-dt*2.2);const s=1+(1-a.f)*.9;a.m.scale.set(s,s,a.f)}else a.m.scale.setScalar(q===0?1+.02*Math.sin(temps*5):.94)});
  for(const d of dianes){d.m.material.uniforms.uV.value=d.fet?0:1;d.p.visible=!d.fet&&J.fase!=='fi'}}
 // chispas
 if(burst.viu>0){burst.viu-=dt;for(let i=0;i<burst.N;i++)if(burst.t[i]>0){const k=i*3;burst.t[i]-=dt*1.15;burst.v[k+1]-=13*dt;const f=1-1.6*dt;for(let q=0;q<3;q++){burst.v[k+q]*=f;burst.p[k+q]+=burst.v[k+q]*dt}burst.c[i*4+3]=Math.max(0,burst.t[i])}else burst.c[i*4+3]=0;burst.g.attributes.position.needsUpdate=true;burst.g.attributes.aC.needsUpdate=true}
 // estela y viento según la velocidad
 const rapid=clamp((E.v-29)/16,0,1)*(vista===1?.6:1);estela.f=lerp(estela.f,E.estat==='vol'?Math.max(rapid*.55,J.imp*.6):0,1-Math.exp(-dt*4));vent.u.uF.value=lerp(vent.u.uF.value,E.estat==='vol'?rapid:0,1-Math.exp(-dt*3));vent.u.uD.value.set(Math.sin(E.h),E.vz/Math.max(E.v,1),-Math.cos(E.h));
 if((estela.t+=dt)>.03){estela.t=0;G.updateMatrixWorld();[-1,1].forEach((s,q)=>{const p=new T.Vector3(s*6.15,3.95,-.2).applyMatrix4(G.matrixWorld);const h=estela.h[q];h.unshift([p.x,p.y,p.z,estela.f]);if(h.length>estela.N)h.pop()});for(const q of[0,1])for(let i=0;i<estela.N;i++){const h=estela.h[q][Math.min(i,estela.h[q].length-1)],k=(q*estela.N+i)*2,w=.05+.10*i/estela.N;estela.p.set([h[0],h[1]+w,h[2],h[0],h[1]-w,h[2]],k*3);estela.a[k]=estela.a[k+1]=h[3]*(1-i/estela.N)*(i>=estela.h[q].length?0:1)}estela.g.attributes.position.needsUpdate=true;estela.g.attributes.aA.needsUpdate=true}
 ritme()}

// ---------- pantallas ----------
const full=$('#full'),fc=$('#fullc');
function obreFull(titol,cos,boto_,lligat){fc.replaceChildren();const h=el('header');h.append(el('h2','',titol));if(boto_){const b=el('button','fosc',boto_);b.onclick=()=>{fx('clic');(lligat||tanca)()};h.append(b)}fc.append(h,cos);full.classList.add('on');full.scrollTop=0;full.dataset.t=titol;fc.querySelector('button')?.focus({preventScroll:true})}
function tanca(){full.classList.remove('on');J.pausa=false}
const bot=(t,f,c='')=>{const b=el('button',c,t);b.onclick=()=>{encen();fx('clic',1,.6);f(b)};return b};
const files=n=>{const s=el('span','trio');s.setAttribute('aria-label',n+' de 3 estrellas');for(let i=0;i<3;i++){const e=estrella();if(i<n)e.classList.add('si');s.append(e)}return s};
function menu(v){$('#inici').classList.toggle('fora',!v);if(!v)return;$('#vola').textContent='Volar';$('#vola').onclick=()=>{fx('clic');lliure()};$('#mest').textContent=Object.keys(D.post).length+' de '+POSTALS.length+' postales';
 const c=$('#repte');c.hidden=!J.convit;if(J.convit){c.replaceChildren(el('p','',J.convit.nom+' te reta: '+fmt(J.convit.r,J.convit.v)+' en '+J.convit.r.n+'.'),bot('Aceptar',()=>prepara(J.convit.r,J.convit),'fosc'))}}
function seguent(){let k=RETOS.findIndex((r,i)=>obert(i)&&!(D.est[r.id]>0));if(k<0)k=RETOS.findIndex((r,i)=>obert(i)&&D.est[r.id]<3);return k<0?RETOS.length-1:k}
function croquis(r){const c=el('canvas');c.width=c.height=168;const x=c.getContext('2d'),p=r.p.map(q=>q.length>2?[q[0],q[2]]:q);if(r.ini)p.unshift([r.ini[0],r.ini[2]]);const a=[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))],s=Math.max(a[2]-a[0],a[3]-a[1],320)*1.35,X=(a[0]+a[2])/2-s/2,Z=(a[1]+a[3])/2-s/2;x.fillStyle='#16384f';x.fillRect(0,0,168,168);if(fotoMapa){const k=fotoMapa.width/5000;x.imageSmoothingQuality='high';x.drawImage(fotoMapa,(X-NEAR.x)*k,(Z-NEAR.z)*k,s*k,s*k,0,0,168,168)}
 const u=q=>[(q[0]-X)/s*168,(q[1]-Z)/s*168];x.lineJoin=x.lineCap='round';if(r.t!=='reparto'){for(const[w,q]of[[8,'#0b2c3f'],[4.5,'#ffb04a']]){x.lineWidth=w;x.strokeStyle=q;x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...u(q)));if(r.t==='cosecha')x.closePath();x.stroke()}}else for(const q of p.slice(1)){x.beginPath();x.arc(...u(q),8,0,7);x.fillStyle='#ff9a1f';x.fill();x.lineWidth=3;x.strokeStyle='#fff3d6';x.stroke()}const f=u(p[r.t==='reparto'?0:p.length-1]);x.beginPath();x.arc(...f,7,0,7);x.fillStyle='#fff3d6';x.fill();x.lineWidth=3;x.strokeStyle='#143d2b';x.stroke();return c}
function reptes(){const u=el('ul','reptes');const fila=(r,i)=>{const ob=r.dia||obert(i),li=el('li',ob?'':'tancat'),d=el('div'),b=el('button');b.append(croquis(r));const n=el('strong','',r.n),t=el('span','tip',ob?TIPUS[r.t]:'Se abre con '+OBRE[i]+' estrellas');d.append(n,t);const v=r.dia?(D.dia&&D.dia.id===r.id?D.dia.v:undefined):D.rec[r.id];if(ob){const q=el('span','fila');q.append(files(r.dia?(v===undefined?0:estrelles(r,v)):D.est[r.id]||0));if(v!==undefined)q.append(el('em','',fmt(r,v)));d.append(q)}b.append(d);b.disabled=!ob;b.onclick=()=>{fx('clic');prepara(r)};li.append(b);u.append(li)};fila(DIA());RETOS.forEach(fila);obreFull('Retos',u,J.mode==='menu'?'Cerrar':'Volver',()=>J.mode==='menu'?tanca():alMenu())}
function taller(){const u=el('ul','veles');for(const w of VELES){const li=el('li'),c=el('canvas');c.width=300;c.height=120;dibuixaVela(c,w);const d=el('div');d.append(el('strong','',w.n));for(const[t,k]of[['Velocidad','v'],['Giro','g'],['Planeo','p']]){const b=el('span','barra',t),i=el('i');i.style.setProperty('--v',clamp(.42+(w[k]-1)*(k==='p'?1.6:3.6),.1,1)*100+'%');b.append(i);d.append(b)}
  const te=D.veles.includes(w.id),b=bot(D.vela===w.id?'Puesta':te?'Usar':'Comprar por '+w.preu,()=>{if(!te){if(D.taronges<w.preu)return;D.taronges-=w.preu;D.veles.push(w.id);fanfarria(2)}D.vela=w.id;colorVela(w);desa();menu(J.mode==='menu');taller()},D.vela===w.id?'posada':te?'fosc':'');b.disabled=D.vela===w.id||(!te&&D.taronges<w.preu);d.append(b);li.append(c,d);u.append(li)}
 const q=el('div');q.append(el('p','saldo','Tienes '+D.taronges+' naranjas. Se ganan con estrellas y recogiéndolas en vuelo.'),u);obreFull('Taller de velas',q,'Cerrar')}
function dibuixaVela(c,w){const x=c.getContext('2d'),N=44,[A,B,C]=w.c,h=q=>`rgb(${q.map(v=>Math.round(Math.pow(v,.85)*255)).join()})`;for(let i=0;i<N;i++)for(let j=0;j<9;j++){const s=(i+.5)/N*2-1,u=Math.abs(s);let q=A;if(w.m===0){if(u>.86)q=C;else if(u>.7&&u<.8)q=B;if(u<.17&&j>1&&j<7)q=B}else if(w.m===1){q=Math.floor((u*7+j*.34)%2)?B:A;if(u>.88)q=C}else if(w.m===2){q=j<3?A:j<6?B:C;if(u>.9)q=B}else if(w.m===3){q=(i%6===2||i%6===3)&&(j===3||j===4)?C:A;if(u>.8)q=B}else if(w.m===4){q=i%4<2?A:B;if(u>.84)q=C;if(j===4)q=C}else{q=u+j*.07<.55?A:(Math.floor(i/2)+j)%3?B:C;if(u<.12)q=C}if(j<1)q=w.m===5?C:B;
  const p=(i,j)=>{const s=i/N*2-1,a=s*1.05,cu=Math.sqrt(1-(s*.955)**2);return[150+Math.sin(a)*165,150-Math.cos(a)*130+(j/9)*46*cu+(1-cu)*10]};x.fillStyle=h(q);x.beginPath();x.moveTo(...p(i,j));x.lineTo(...p(i+1.15,j));x.lineTo(...p(i+1.15,j+1.15));x.lineTo(...p(i,j+1.15));x.fill()}}
function pausa(){if(J.mode==='menu'||full.classList.contains('on')||J.fase==='fi')return;ctl.puja=ctl.imp=false;const d=el('div','opc');d.append(bot('Seguir',tanca,'gros'));if(J.mode==='reto')d.append(bot('Empezar de nuevo',()=>prepara(J.r,J.rival)),bot('Ver los retos',reptes));else d.append(bot('Ver mis postales',()=>album()),bot('Cambiar la hora: '+nomFase(),b=>{canviaHora();faseU=fase;b.textContent='Cambiar la hora: '+nomFase()}));
 d.append(bot('Cámara: '+NOMV[vista],b=>{vista=(vista+1)%(J.mode==='reto'?2:3);camOk=false;b.textContent='Cámara: '+NOMV[vista]}),bot('Sonido: '+(mut?'no':'sí'),b=>{canviaSo();b.textContent='Sonido: '+(mut?'no':'sí')}),...(mobil&&window.DeviceOrientationEvent?[bot('Volar inclinando el móvil: '+(incl.on?'sí':'no'),async b=>{if(!incl.on&&DeviceOrientationEvent.requestPermission){try{if(await DeviceOrientationEvent.requestPermission()!=='granted')return}catch(e){return}}inclina(!incl.on);b.textContent='Volar inclinando el móvil: '+(incl.on?'sí':'no')})]:[]),bot('Mando vertical: '+(D.inv?'invertido':'normal'),b=>{D.inv=!D.inv;desa();b.textContent='Mando vertical: '+(D.inv?'invertido':'normal')}),bot('Salir al menú',alMenu));obreFull('Pausa',d);J.pausa=true}
function resultat(r,v,e,rec,ant,premi,nous){const d=el('div','final'),s=el('div','trio gran');for(let i=0;i<3;i++){const q=estrella();if(i<e){q.classList.add('si');q.style.animationDelay=i*.22+'s'}s.append(q)}d.append(s,el('p','valor',r.t==='toma'?(J.dist<1.5?'En el centro':'A '+J.dist.toFixed(1).replace('.',',')+' m'):fmt(r,v)));
 const l=[];if(J.rival)l.push(millor(r,v,J.rival.v)?'¡Has ganado a '+J.rival.nom+'! Hizo '+fmt(r,J.rival.v)+'.':J.rival.nom+' sigue por delante con '+fmt(r,J.rival.v)+'.');if(rec&&ant!==undefined)l.push('Nueva marca. Antes: '+fmt(r,ant)+'.');else if(!rec)l.push('Tu marca: '+fmt(r,ant)+'.');
 const f=e<3?r.e[e]:null;if(f!==null)l.push((e?'Para la siguiente estrella: ':'Para la primera estrella: ')+(r.t==='carrera'?f+' s':f+' puntos')+'.');else l.push('Tres estrellas. Impecable.');if(r.t==='carrera')l.push(J.net+' de '+aros.length+' aros perfectos'+(J.pen?', '+J.pen+' s de penalización':'')+'.');l.forEach(t=>d.append(el('p','',t)));
 if(premi||J.agafades)d.append(el('p','premi','+'+(premi+J.agafades)+' naranjas'));if(nous.length)d.append(el('p','nou','Reto abierto: '+nous.map(q=>q.n).join(' y ')));
 const i=RETOS.indexOf(r),sg=i>=0&&i<RETOS.length-1&&obert(i+1)?RETOS[i+1]:null,b=el('div','opc');const bs=sg&&e>0?bot('Siguiente: '+sg.n,()=>prepara(sg),'gros'):null;if(bs)b.append(bs);b.append(bot('Repetir',()=>prepara(r,J.rival),bs?'':'gros'));
 if(!r.dia){const w=el('div','desafia'),n=el('input');n.id='nom';n.maxLength=14;n.placeholder='Tu nombre';n.value=D.nom;n.setAttribute('aria-label','Tu nombre para el reto');n.autocomplete='nickname';const q=bot('Retar a un amigo',async b=>{D.nom=net(n.value)||'Un amigo';desa();const t=ENLLAC+'#reto-'+r.id+'-'+(D.rec[r.id]??v)+'-'+slug(D.nom);const m='Te reto en Borriana a vuelo: '+fmt(r,D.rec[r.id]??v)+' en «'+r.n+'». A ver si me ganas: '+t;try{await navigator.clipboard.writeText(m);b.textContent='Copiado, pégalo en el chat'}catch(e){const i=el('textarea');i.id='copia';i.readOnly=true;i.value=m;w.after(i);i.select();b.textContent='Copia el texto de abajo'}});w.append(n,q);b.append(w)}
 b.append(bot('Ver los retos',reptes),bot('Menú',alMenu));d.append(b);obreFull(e?(e===3?'Perfecto':r.n):'Casi',d);J.pausa=false}
const net=t=>t.replace(/[^\p{L}\p{N} ]/gu,'').trim().slice(0,14),slug=t=>net(t).normalize('NFD').replace(/[^A-Za-z0-9 ]/g,'').trim().replace(/ +/g,'-')||'amigo';
function convit(){const m=/^#reto-([a-z]+)-(\d{1,7})-([A-Za-z0-9-]{1,20})$/.exec(location.hash||'');if(!m)return;const r=RETOS.find(q=>q.id===m[1]);if(!r)return;J.convit={r,v:+m[2],nom:m[3].replace(/-/g,' ')};if(J.mode==='menu')menu(true)}
addEventListener('hashchange',convit);

// ---------- postales: volar sin prisa y llevarse cada rincón ----------
const POSTALS=[...LLOCS.map(l=>({id:l[0],n:l[1],d:l[2],l})),
 {id:'eixida',n:'El sol sale del mar',d:'Al amanecer, mirando a levante.',m:()=>U.uSun.value.x>.5&&U.uSun.value.y<.24&&U.uSun.value.y>-.02&&enQuadre(cam.position.x+U.uSun.value.x*9e3,cam.position.y+U.uSun.value.y*9e3,cam.position.z+U.uSun.value.z*9e3)},
 {id:'posta',n:'Se pone el sol',d:'Al atardecer, sobre la sierra d’Espadà.',m:()=>U.uSun.value.x<-.5&&U.uSun.value.y<.24&&U.uNit.value<.6&&enQuadre(cam.position.x+U.uSun.value.x*9e3,cam.position.y+U.uSun.value.y*9e3,cam.position.z+U.uSun.value.z*9e3)},
 {id:'lluna',n:'Luna de Borriana',d:'Una noche clara, con la luna a la vista.',m:()=>U.uNit.value>.85&&enQuadre(cam.position.x+U.uSun.value.x*9e3,cam.position.y+U.uSun.value.y*9e3,cam.position.z+U.uSun.value.z*9e3)},
 {id:'gavines',n:'Con las gaviotas',d:'Vuelan en círculo donde el aire sube.',m:()=>{for(let i=0;i<4;i++){const x=gavC.array[i*3],y=gavC.array[i*3+1]+20,z=gavC.array[i*3+2];if(Math.hypot(P.x-x,P.y-y,P.z-z)<190&&enQuadre(x,y,z))return true}return false}},
 {id:'flamencs',n:'Flamencos',d:'Pasan rozando el agua, al sur del puerto.',m:()=>Math.hypot(P.x-FLAM[0],P.z-FLAM[2])<260&&enQuadre(...FLAM)},
 {id:'focs',n:'Castillo de fuegos',d:'De noche, sobre la bocana del puerto.',m:()=>focs.visible&&Math.hypot(P.x-FOCS[0],P.z-FOCS[2])<1500&&enQuadre(FOCS[0],FOCS[1]+40,FOCS[2])}];
const FLAM=[330,15,3640],FOCS=[1290,130,3560];
const vq=new T.Vector3();
function enQuadre(x,y,z,m=.78){vq.set(x,y,z).project(cam);return vq.z<1&&Math.abs(vq.x)<m&&Math.abs(vq.y)<m}
const llocOk=l=>{const d=Math.hypot(P.x-l[3],P.z-l[4]);return d<430&&enQuadre(l[3],l[5]*.6,l[4])};
// lo que hay ahora mismo en el encuadre; primero lo que falta
function enquadrat(){const q=POSTALS.filter(p=>p.l?llocOk(p.l):p.m());return q.find(p=>!D.post[p.id])||q[0]||null}
function properaPostal(){let b=1e9,o=null;for(const p of POSTALS)if(p.l&&!D.post[p.id]){const d=Math.hypot(P.x-p.l[3],P.z-p.l[4]);if(d<b){b=d;o=p.l}}return o&&b>150?{x:o[3],y:o[5],z:o[4],n:o[1]}:null}
let ultimToc=0,visor=null;
function viuen(dt,n){
 if(focs){focs.visible=U.uNit.value>.7&&faseU>5.4&&faseU<7.5;if(focs.visible&&so&&!mut){const k=Math.floor(temps/1.05);if(k!==focs.k){focs.k=k;const d=Math.hypot(P.x-FOCS[0],P.z-FOCS[2]);if(d<2600)petard(d)}}}
 if(velers)for(let i=0;i<velers.N;i++){const v=velers.v[i];v.a+=dt*v.w;velers.M.setXYZW(i,v.x+Math.cos(v.a)*v.r,v.z+Math.sin(v.a)*v.r,v.a+Math.PI,v.s)}if(velers)velers.M.needsUpdate=true;
 if(J.mode!=='lliure'||J.pausa)return;
 if(n%8===0){const v=E.estat==='vol'?enquadrat():null,ok=v&&!D.post[v.id];$('#foto').classList.toggle('ara',!!ok);const h=$('#ajuda');if(ok){h.textContent=v.n;h.hidden=false}else h.hidden=true;if(ok&&visor!==v.id)so1(660,.35);visor=ok?v.id:null;
  $('#hud').classList.toggle('calma',temps-ultimToc>6)}}
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{ultimToc=temps});
function petard(d){const t=AC.currentTime+d/340,s=AC.createBufferSource(),l=AC.createBiquadFilter(),g=AC.createGain();s.buffer=so.blanc;l.type='lowpass';l.frequency.value=clamp(900-d*.35,140,900);g.gain.setValueAtTime(clamp(.5-d/6000,.05,.5),t);g.gain.exponentialRampToValueAtTime(.0005,t+1.3);s.connect(l).connect(g).connect(so.mas);s.start(t,Math.random()*.5,1.4)}
// la foto: lo que se ve, sin botones, montado como una postal
function fesFoto(){
 const que=enquadrat(),nova=que&&!D.post[que.id];cabina.visible=false;dibuixa();
 const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H+190;const x=c.getContext('2d');x.fillStyle='#fff8e8';x.fillRect(0,0,c.width,c.height);
 const sw=tela.width,sh=tela.height,k=Math.max((W-72)/sw,(H-36)/sh),w=(W-72)/k,h=(H-36)/k;x.imageSmoothingQuality='high';x.drawImage(tela,(sw-w)/2,(sh-h)*.42,w,h,36,36,W-72,H-36);
 const t=que?que.n:'Borriana';x.fillStyle='#143d2b';let m=84;do{x.font=`400 ${m}px Shrikhand, Georgia, serif`;m-=4}while(x.measureText(t).width>W-90&&m>40);x.fillText(t,40,H+92);x.font='600 34px "Albert Sans", system-ui, sans-serif';x.fillStyle='#143d2bcc';
 x.fillText((que?'Borriana, ':'')+nomFase().toLowerCase()+', a '+Math.round(P.y)+' metros',42,H+148);x.textAlign='right';x.font='500 24px "Albert Sans", system-ui, sans-serif';x.fillStyle='#143d2b99';x.fillText('Foto aérea: PNOA CC BY 4.0 scne.es',W-40,H+148);x.textAlign='left';
 if(nova){const p=document.createElement('canvas');p.width=240;p.height=300;p.getContext('2d').drawImage(c,36,36,W-72,(W-72)*1.25,0,0,240,300);D.post[que.id]=p.toDataURL('image/jpeg',.72);D.taronges+=60;desa()}
 const f=$('#flaix');f.classList.remove('on');f.offsetWidth;f.classList.add('on');if(so&&!mut){for(const q of[0,.07]){const s=AC.createBufferSource(),g=AC.createGain(),l=AC.createBiquadFilter();s.buffer=so.blanc;l.type='highpass';l.frequency.value=1800;const a=AC.currentTime+q;g.gain.setValueAtTime(.16,a);g.gain.exponentialRampToValueAtTime(.0005,a+.05);s.connect(l).connect(g).connect(so.mas);s.start(a,.2,.06)}if(nova)fanfarria(1)}
 J.pausa=true;const n=Object.keys(D.post).length,d=el('div','opc foto'),im=el('img');im.alt='Postal: '+t;im.src=c.toDataURL('image/jpeg',.85);d.append(im);
 if(que&&que.d)d.append(el('p','',que.d));if(nova)d.append(el('p','nou',n===POSTALS.length?'Las tienes todas. Borriana entera en tu álbum.':'Postal nueva: '+n+' de '+POSTALS.length+'. Ganas 60 naranjas para velas.'));
 const nom='borriana-'+(que?que.id:'postal')+'.jpg',blob=()=>new Promise(r=>c.toBlob(r,'image/jpeg',.92)),baixaF=async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(await blob());a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 const dos=el('div','dos');dos.append(bot('Compartir',async b=>{const F=new File([await blob()],nom,{type:'image/jpeg'});if(navigator.canShare?.({files:[F]})){try{await navigator.share({files:[F],text:'Volando sobre Borriana: '+ENLLAC})}catch(e){}}else{await baixaF();b.textContent='Guardada para enviar'}}),bot('Guardar',baixaF));
 d.append(bot('Seguir volando',tanca,'gros'),dos);obreFull(nova?'Postal nueva':'Tu foto',d);J.pausa=true}
function album(){const dins=J.mode==='lliure',u=el('ul','album');for(const p of POSTALS){const li=el('li'),f=D.post[p.id];if(f){const i=el('img');i.src=f;i.alt='';li.append(i)}else{const c=el('canvas');c.width=240;c.height=300;const x=c.getContext('2d');x.fillStyle='#8a8f74';x.fillRect(0,0,240,300);if(p.l&&fotoMapa){const k=fotoMapa.width/5000,w=640;x.drawImage(fotoMapa,(clamp(p.l[3]-w/2,NEAR.x,3000)-NEAR.x)*k,(clamp(p.l[4]-w*.625,NEAR.z,3200)-NEAR.z)*k,w*k,w*1.25*k,0,0,240,300)}else{const g=x.createLinearGradient(0,0,0,300),[a,b]={eixida:['#5b7fb0','#ffb978'],posta:['#6c5f92','#ff9a5a'],lluna:['#0d1b3a','#33548a'],gavines:['#4f8fc6','#dbe9ee'],flamencs:['#5fa0c4','#f3b7ae'],focs:['#0a1430','#7b3a4c']}[p.id];g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,240,300)}li.className='falta';li.append(c)}li.append(el('strong','',p.n),el('span','',p.d));
  if(p.l)li.append(bot('Volar aquí',()=>{if(J.mode!=='lliure')lliure();const l=p.l,cx=1000-l[3],cz=1500-l[4],a=Math.hypot(cx,cz)>900?Math.atan2(cx,-cz):2.2;enlaira(l[3]+Math.sin(a)*520,120,l[4]-Math.cos(a)*520,a+Math.PI);E.bv=0;tanca()}));u.append(li)}
 const q=el('div');q.append(el('p','saldo','Llevas '+Object.keys(D.post).length+' de '+POSTALS.length+'. Acércate a un lugar, encuádralo y haz la foto.'),u);obreFull('Postales',q,'Cerrar',()=>{tanca()});if(dins)J.pausa=true}
$('#foto').onclick=()=>{if(J.mode==='lliure'&&!J.pausa)fesFoto()};
addEventListener('keydown',e=>{if(e.code==='KeyF'&&J.mode==='lliure'&&!J.pausa)fesFoto()});
// ---------- vida: flamencos, veleros en el mar y fuegos en el puerto ----------
let focs,velers;
function vida(){
 {const G=[];for(let i=0;i<48;i++)G.push(i,rnd(),rnd(),rnd());const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-1.5,-.10,0,.2,.10,0,.2, -.12,0,.1,.12,0,.1,0,0,1.7, 0,0,-.3,-1,0,0,0,0,.35, 0,0,-.3,0,0,.35,1,0,0, -1,0,0,-1.9,0,.35,-.8,0,.32, 1,0,0,.8,0,.32,1.9,0,.35],3));g.setAttribute('iA',new T.InstancedBufferAttribute(new Float32Array(G),4));g.instanceCount=48;
 posa(new T.Mesh(g,mat(`attribute vec4 iA;varying vec3 w;varying float k;void main(){float t=uT*.105+floor(iA.x/16.)*2.1+iA.y*.62;float r=48.+iA.w*22.+floor(iA.x/16.)*22.;float al=sin(uT*4.6+iA.x*.8);vec3 p=position*2.0;k=abs(position.x);p.y+=abs(p.x)*(.22+al*.55);float b=.42;p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;float c=cos(t),s=sin(t);w=vec3(${FLAM.map(v=>v.toFixed(1)).join()})+vec3(c*r,sin(t*1.3+iA.z*6.)*5.+iA.z*13.,s*r)+vec3(-p.x*c-p.z*-s,p.y,-p.x*s+p.z*-c);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w;varying float k;void main(){vec3 c=mix(vec3(1.,.70,.68),vec3(.10,.06,.07),smoothstep(1.35,1.5,k));c=mix(c,vec3(.95,.34,.36),smoothstep(.6,.9,k)*(1.-smoothstep(1.35,1.5,k)));gl_FragColor=vec4(amb(c*(uAmb*1.1+uSunC*.62),w),1.);}`,{side:T.DoubleSide})),2)}
 {const o=new Peça(),bl=[.94,.94,.92];o.bola(0,.35,0,1.15,.62,4.2,bl,12);o.caixa(0,.75,.4,1.5,.12,5.2,[.72,.60,.44]);o.caixa(0,1.05,.2,1.1,.5,2,bl);o.tub(0,6.2,-.5,.06,.04,11,[.8,.8,.82],5);
  const tri=(a,b,c,C)=>{const n=V(b).sub(V(a)).cross(V(c).sub(V(a))).normalize(),k=[a,b,c].map(p=>o.v(p,[n.x,n.y,n.z],[...C,.9]));o.i.push(...k)};tri([0,1.9,-.4],[0,11.3,-.4],[.75,1.9,3.7],[.97,.96,.92]);tri([.05,1.2,-4],[0,9.8,-.55],[.6,1.6,-.7],[.95,.94,.90]);
  const g=new T.InstancedBufferGeometry(),b=o.fi(),N=16;for(const k of['position','normal','aC'])g.setAttribute(k,b.attributes[k]);g.setIndex(b.index);const M=new T.InstancedBufferAttribute(new Float32Array(N*4),4);M.setUsage(T.DynamicDrawUsage);g.setAttribute('iM',M);g.instanceCount=N;const v=[];for(let i=0;i<N;i++){const u=i/N;v.push({x:2500+u*900+rnd()*900,z:3900-u*3000+rnd()*300,r:140+rnd()*260,a:rnd()*6,w:(.012+rnd()*.012)*(rnd()<.5?1:-1),s:.9+rnd()*.7})}velers={M,N,v};
  posa(new T.Mesh(g,mat(`attribute vec4 aC,iM;varying vec3 w,N;varying vec4 C;void main(){float a=iM.z,c=cos(a),s=sin(a);vec3 p=position*iM.w;float b=.16+.05*sin(uT*.7+iM.x);p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;p.y+=.25*sin(uT*.9+iM.x);w=vec3(iM.x+p.x*c+p.z*s,p.y,iM.y-p.x*s+p.z*c);N=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);C=aC;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`varying vec3 w,N;varying vec4 C;void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 c=C.a>.75?C.rgb*(uAmb*1.05+uSunC*(.40+.45*abs(dot(n,uSun)))):il(C.rgb,n);c+=vec3(.9,.8,.5)*uNit*.10;gl_FragColor=vec4(amb(c,w),1.);}`,{side:T.DoubleSide})),1)}
 {const N=6,Q=mobil?260:360,A=[],B=[];for(let i=0;i<N;i++)for(let k=0;k<Q;k++){const M=Math.floor(k/4),y=1-2*(M+.5)/(Q/4),a=M*2.39996,q=Math.sqrt(1-y*y);A.push(Math.cos(a)*q,y,Math.sin(a)*q);B.push(i,((k%4)+.5*rnd())/4)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setAttribute('aK',new T.Float32BufferAttribute(B,2));
  focs=posa(new T.Points(g,mat(`attribute vec2 aK;varying vec4 C;float H(float x){return fract(sin(x*91.7)*4375.85);}void main(){float T0=uT/6.3+aK.x/6.,n=floor(T0),t=fract(T0)*6.3;float h=H(n*7.+aK.x*3.1);vec3 c=vec3(${FOCS[0]}.,0.,${FOCS[2]}.)+vec3((H(h+1.)-.5)*150.,105.+H(h+2.)*85.,(H(h+3.)-.5)*110.);
   float R=34.+30.*H(h+4.);vec3 p;float a;float b=t-1.1;if(b<0.){p=mix(vec3(c.x,3.,c.z),c,1.-pow(-b/1.1,2.))+position*.4;a=step(aK.y,.12)*.8;}else{float e=1.-exp(-b*1.9);float es=floor(aK.y*4.)*.09;float be=max(b-es,0.);e=1.-exp(-be*1.9);p=c+position*R*e*(.94+.06*fract(aK.y*4.))-vec3(0.,4.2*be*be,0.);a=smoothstep(3.4,1.2,b)*(.65+.35*sin(uT*30.+aK.y*90.)*smoothstep(1.,2.4,b));}
   vec3 k=H(h+5.)<.34?vec3(1.,.62,.18):(H(h+5.)<.6?vec3(1.,.22,.20):(H(h+5.)<.8?vec3(.35,.75,1.):vec3(.55,1.,.45)));k=mix(k,vec3(1.,.9,.7),exp(-max(b,0.)*3.));C=vec4(k*2.4,a*(1.-.22*floor(aK.y*4.)));vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(5200./length(v.xyz),3.5,26.);}`,`varying vec4 C;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(C.rgb*C.a*exp(-d*d*3.5)*step(d,1.),1.);}`,{blending:T.AdditiveBlending,transparent:true,depthWrite:false})),8);focs.visible=false}}

// ---------- bucle ----------
let ant=0,n=0,lent=0,viu=true;
function pas(dt){
 temps+=dt;U.uT.value=temps;if(J.mode==='lliure'&&!J.pausa)fase=(fase+dt*(fase>5&&fase<7.4?1/110:1/200))%8;llum(1-Math.exp(-dt*1.5));if(!$('#llocs').classList.contains('on')||E.estat==='espera')for(let q=dt;q>0;q-=.02)fisica(Math.min(q,.02));
 G.position.set(P.x,P.y,P.z);G.rotation.set(E.p+Math.sin(temps*1.1)*.012,-E.h,-E.b+Math.sin(temps*.8)*.014);pend=lerp(pend,-(E.bv||0)*.22,1-Math.exp(-dt*3));pilot.rotation.z=pend+Math.sin(temps*.9)*.015;pilot.rotation.x=lerp(pilot.rotation.x,clamp(-E.vz*.02,-.2,.2),1-Math.exp(-dt*2));
 camara(dt);VIVA.mou(dt);sol3.position.set(cam.position.x,0,cam.position.z);cotxes(Math.min(dt,.1));planta(P.x,P.z);
 if(n%20===0){const T2=[...TERM].sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z));petals.forEach((m,i)=>m.material.uniforms.uC.value.set(T2[i].x,T2[i].z,T2[i].r,0));for(let i=0;i<54;i++){const t=T2[i%4];if(gavC.array[i*3]!==t.x+14){gavC.setXYZ(i,t.x+14,120+(i%4)*70,t.z);gavC.needsUpdate=true}}}
 partida(dt);viuen(dt,n);fanals.visible=U.uNit.value>.12;hud(dt,n);if(n%10===0)sona();n++}
const nit={fix:false,abans:0,t:0};
function quadre(t){if(!viu)return;requestAnimationFrame(quadre);const dt=Math.min((t-ant)/1000||.016,.1);
 lent=lerp(lent,t-ant>250?lent:t-ant,.04);ant=t;pas(dt);dibuixa();
 if(n>150&&n%75===0&&!nit.fix&&viu){if(nit.abans){if(lent>nit.t*.90){dpr=nit.abans;nit.fix=true;mida()}nit.abans=0}else if(lent>27&&dpr>.9){nit.abans=dpr;nit.t=lent;dpr=Math.max(.9,dpr*.80);mida()}else if(lent>42&&casesOmbra.visible)casesOmbra.visible=false}}

async function arranca(dades){
 try{
  const m=ple?'':'_m',viu0=VIVA.prova();total=ple?9.0e6:4.6e6;
  const[a,b,ed,ar,cN,cL,bo,h0,p0,g0,_v,f0]=await Promise.all([pixels('cerca.png'),pixels('lejos.png'),pixels('edificios.png'),pixels('arboles.png'),pixels('costa.png'),pixels('costaL.png'),baixa('barcos.json').then(b=>b.text()).then(JSON.parse),foto(`huerta${m}.webp`,true),foto(`pueblo${m}.webp`),foto(`grao${m}.webp`),viu0,foto('lejos.webp')]);
  near=classes(a);far=classes(b);UF.tH.value=h0;UF.tP.value=p0;UF.tG.value=g0;UF.tF.value=f0;UF.tC.value=gris(cN);UF.tL.value=gris(cL);const pausa=()=>new Promise(r=>setTimeout(r));await pausa();
  triaFoto();terreny();progres(90);await pausa();edificis(bytes(ed));progres(95);await pausa();veins();monuments(bo);transit();await pausa();arboleda(bytes(ar));vida();llums();cels();parapent();peces();mapeta();colorVela(VELES.find(w=>w.id===D.vela)||VELES[0]);
  boto.disabled=false;$('#inici').classList.remove('carrega');alMenu();llum(1);convit();if(dades?.P&&dades.mode==='lliure'){lliure();Object.assign(P,dades.P);Object.assign(E,dades.E);E.estat='vol'}
  requestAnimationFrame(quadre)
 }catch(e){console.error(e);boto.textContent='No se ha podido cargar el mapa. Recarga la página'}
}
window.claude?.hot?.snapshot?.(()=>({mode:J.mode,P:{...P},E:{...E}}));
window.vuelo={fes(){return fesFoto()},album,POSTALS,get fase(){return fase},set fase(f){fase=faseU=f},VIVA,viva(){VIVA.rel=0;VIVA.mou(.05)},falten:()=>VIVA.falten(),get SO(){return SO},get so(){return so},get AC(){return AC},J,D,RETOS,VELES,prepara,lliure,alMenu,reptes,taller,pausa,solta,surf,cau,nova,get aros(){return aros},get dianes(){return dianes},get nar(){return nar},repteDia,P,E,ctl,pas,R,S,cam,dibuixa,get U(){return U},para(){viu=false},hora(h){hora=h;fase=faseU=HORES[h].f;llum(1)},vista(v){vista=v;camOk=false},lloc:enlaira};
if(window.claude?.hot?.ready)window.claude.hot.ready(arranca);else arranca(window.claude?.hot?.data);
}
