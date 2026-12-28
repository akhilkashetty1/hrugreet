// Surprises for the lock screen: Akhil, small and in 3D, turns up in a different way every time.
// The figure is the one from akhilkashetty.com, drawn in its own little WebGL canvas.
const rad = Math.PI / 180;
const WIDE = 1.5, HIGH = 2.3, FEET = 0.14, HANDS = 1.86; // metres
const SPEED = 1.45, STRIDE = 4.7; // metres a second, radians a metre

const source = /* glsl */ `precision highp float;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 h4(vec3 p){vec4 q=fract(vec4(p.xyzx)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h4(i).x,h4(i+vec3(1,0,0)).x,f.x),mix(h4(i+vec3(0,1,0)).x,h4(i+vec3(1,1,0)).x,f.x),f.y),mix(mix(h4(i+vec3(0,0,1)).x,h4(i+vec3(1,0,1)).x,f.x),mix(h4(i+vec3(0,1,1)).x,h4(i+vec3(1,1,1)).x,f.x),f.y),f.z);}
uniform vec2 R;uniform float u,yaw,time;uniform vec3 P[11];uniform vec3 J[17],L;
#define HIP J[0]
#define CHEST J[1]
#define HEAD J[2]
float ln(vec3 p,vec3 a,vec3 b,float r,float s){vec3 d=b-a;p-=a;float t=clamp(dot(p,d)/dot(d,d),0.,1.);return length(p-d*t)-mix(r,s,t);}
float along(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return dot(p-a,d)/length(d);}
float el(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float quilt(float y){return .012*(1.-pow(abs(cos(y*46.)),5.));}
vec3 lean(vec3 p){vec3 a=normalize(CHEST-HIP);return vec3(p.x,dot(p-HIP,a),dot(p-HIP,vec3(0.,-a.z,a.y)));}
#define BIG 1.16
uniform float beard;
// outline of the sunglasses, unrolled around the face: two lenses, a bridge and the arms
float rim(vec3 h){vec2 a=vec2(abs(atan(h.x,h.z))*.088,h.y-.006);vec2 q=abs(a-vec2(.0365,-.0012*step(.05,a.x)))-vec2(.0295,.0205)+.0165;return length(max(q,0.))+min(max(q.x,q.y),0.)-.0165;}
float lens(vec3 h){float x=abs(atan(h.x,h.z))*.088;return min(rim(h),min(max(x-.012,abs(h.y-.013)-.0035),max(.05-x,abs(h.y-.012)-.0045)));}
vec3 nod(vec3 p){p-=HEAD;p/=BIG;float c=cos(J[16].x),s=sin(J[16].x);p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);c=cos(J[16].y);s=sin(J[16].y);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);return p;}
vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}
// x: distance, y: material. 1 jacket 2 trousers 3 boots 4 skin 5 hair 6 pack 7 shirt 8 pole 9 glasses
vec2 map(vec3 p){
vec2 o=vec2(9.,0.);
float fold=.006*sin(p.y*30.+p.x*34.+5.*n3(p*6.))*n3(p*5.+3.);
for(int i=0;i<2;i++){vec3 h=i==0?J[3]:J[7],k=i==0?J[4]:J[8],a=i==0?J[5]:J[9],t=i==0?J[6]:J[10];
float leg=sm(ln(p,h,k,.092,.066),ln(p,k,a+vec3(0,.02,0),.064,.063),.04);
leg+=fold*(.5+1.6*exp(-60.*dot(p-k,p-k)))+.004*sin(p.y*70.+p.z*50.)*smoothstep(.2,.0,length(p-a));
o=mn(o,vec2(leg,2.));vec3 f=normalize(t-a),dn=normalize(vec3(0.,-f.z,f.y));vec3 q=p-a-dn*.045;
float bt=sm(ln(p,a+vec3(0,.012,0),a+dn*.03,.054,.056),ln(vec3(q.x*1.05,q.y,q.z),-f*.05,f*.155,.046,.04),.035);
float so=dot(p-a,dn);bt=max(bt,so-.092);o=mn(o,vec2(bt,3.));}
vec3 b=lean(p);
float seat=ln(vec3(b.x*.8,b.y,b.z),vec3(-.035,.0,-.005),vec3(.035,.0,-.005),.118,.118)+fold;
if(seat<o.x)o=vec2(sm(seat,o.x,.05),2.);
float front=smoothstep(.02,.1,b.z),open=smoothstep(.062,.05,abs(b.x-.005+.025*(b.y-.3)))*front;
vec3 c=vec3(b.x/1.34,b.y,b.z*1.06);
float jk=ln(c,vec3(0,.05,0),vec3(0,.40,-.005),.136,.128);jk=sm(jk,ln(p,J[11],J[13],.066,.066),.1);
jk-=quilt(b.y)*(1.-open);float shirt=jk+.012+.004*sin(b.x*60.+b.y*14.);jk+=open*.06;
for(int i=0;i<2;i++){vec3 s=i==0?J[11]:J[13],e=i==0?J[12]:J[14],h=i==0?J[15]:L;
float up=ln(p,s,e,.07,.06)-quilt(along(p,s,e))*.9,lo=ln(p,e,h,.06,.047)-quilt(along(p,e,h)+.02)*.8;
jk=sm(jk,sm(up,lo,.03),.03);vec3 hd=normalize(h-e);float hand=ln(p,h+hd*.02,h+hd*.085,.036,.028);hand=sm(hand,ln(p,h+hd*.03+vec3(0,0,.02),h+hd*.07+vec3(0.,0.,.045),.014,.011),.015);o=mn(o,vec2(hand,4.));}
vec3 n0=lean(p)-vec3(0.,.5,-.004);float col=max(abs(length(n0.xz*vec2(.92,1.))-.078)-.015,abs(n0.y-.015)-.045)-.006;col+=smoothstep(.03,.07,n0.z)*smoothstep(.06,.03,abs(n0.x))*.05;
jk=sm(jk,col,.03);o=mn(o,vec2(shirt,7.));o=mn(o,vec2(jk,1.));
vec3 k=b-vec3(0.,.235,-.225);k.z+=.12*k.x*k.x;float pk=bx(k,vec3(.145,.225,.082),.06)+.004*n3(p*24.);pk=sm(pk,bx(k-vec3(0.,.235,.012),vec3(.135,.05,.085),.045),.02);pk=min(pk,bx(k-vec3(0.,-.06,-.085),vec3(.105,.11,.035),.03));
o=mn(o,vec2(pk,6.));
o=mn(o,vec2(ln(p,CHEST+vec3(0,.03,0),HEAD-vec3(0,.05,.01),.056,.053),4.));
vec3 h=nod(p);
if(length(h)<.3){float hx=abs(h.x);vec3 m=vec3(hx,h.yz),q=vec3(h.x,h.y-9.*h.x*h.x,h.z);
// skull, jaw, chin, cheeks, brow
float sk=el(h-vec3(0,.025,-.008),vec3(.076,.096,.092));
sk=sm(sk,el(h-vec3(0,-.052,.018),vec3(.06,.06,.066)),.05);
sk=sm(sk,el(h-vec3(0,-.1,.05),vec3(.025,.018,.024)),.03);
sk=sm(sk,el(m-vec3(.037,-.03,.052),vec3(.024,.02,.022)),.03);
sk=sm(sk,ln(m,vec3(0,.034,.078),vec3(.036,.035,.066),.011,.008),.02);
// nose, lips, ears
sk=sm(sk,ln(h,vec3(0,.02,.086),vec3(0,-.02,.104),.0072,.0105),.014);
sk=sm(sk,el(m-vec3(.0105,-.0245,.092),vec3(.008,.0065,.01)),.008);
sk=sm(sk,el(q-vec3(0,-.0545,.081),vec3(.02,.0045,.008)),.008);
sk=sm(sk,el(q-vec3(0,-.0645,.08),vec3(.016,.0055,.009)),.009);
sk=sm(sk,max(el(m-vec3(.079,-.006,-.008),vec3(.012,.031,.02)),-el(m-vec3(.09,-.004,-.002),vec3(.009,.02,.011))),.006);
sk-=beard*.003*smoothstep(-.03,-.06,h.y);
o=mn(o,vec2(sk*BIG,4.));
// thick wavy hair, swept over the forehead
float wv=n3(h*vec3(26.,17.,26.)),st=n3(h*vec3(95.,36.,95.)+wv*2.);
float hr=el(h-vec3(0.,.048,-.02),vec3(.09,.097,.1));
hr=max(hr,dot(h-vec3(0.,.075,.05),normalize(vec3(0.,-.6,.8))));hr=max(hr,-.07-h.y);hr=max(hr,-(h.y-.005)-.9*(-h.z-.02));
float lk=ln(h,vec3(-.05,.108,.022),vec3(-.071,.05,.05),.026,.011);
lk=sm(lk,ln(h,vec3(-.028,.126,.036),vec3(-.05,.061,.079),.028,.011),.014);
lk=sm(lk,ln(h,vec3(.0,.134,.04),vec3(-.018,.07,.095),.029,.011),.014);
lk=sm(lk,ln(h,vec3(.026,.13,.038),vec3(.02,.066,.094),.028,.011),.014);
lk=sm(lk,ln(h,vec3(.05,.112,.026),vec3(.055,.058,.074),.026,.011),.014);
hr=sm(hr,lk,.02);hr=sm(hr,ln(m,vec3(.077,.03,.012),vec3(.0765,-.018,.02),.009,.004),.012);
hr-=.017*(wv-.4)+.007*st;
o=mn(o,vec2(hr*BIG*.8,5.));
// wraparound sunglasses
float g=max(lens(h),abs(length(vec2(h.x,h.z*.88+.002))-.0895)-.0028)-.0012;
o=mn(o,vec2(max(g,-.03-h.z)*BIG,9.));}
return o;}

#define scene map
void main(){vec2 v=vec2((gl_FragCoord.x/R.x-.5)*${WIDE},gl_FragCoord.y/R.y*${HIGH}-${FEET});
vec2 F=vec2(sin(yaw),cos(yaw)),S=vec2(F.y,-F.x);
#define IN(a) vec3(dot((a).xz,S),(a).y,dot((a).xz,F))
#define OUT(a) vec3((a).x*S.x+(a).z*F.x,(a).y,(a).x*S.y+(a).z*F.y)
vec3 ro=IN(vec3(v,-1.2)),rd=IN(vec3(0.,0.,1.));float t=0.,tn=0.;vec2 q=vec2(9.);float near=9.;
for(int i=0;i<110;i++){q=scene(ro+rd*t);if(q.x<near){near=q.x;tn=t;}if(q.x<min(.0012,.12*${HIGH}/R.y)||t>2.4)break;t+=q.x*.82;}
float px=${HIGH}/R.y,al0=1.-smoothstep(px*.15,px*1.15,near);if(al0<.01){gl_FragColor=vec4(0.);return;}t=tn;q=scene(ro+rd*t);
vec3 p=ro+rd*t;vec2 e=vec2(.0022,-.0022);
vec3 nb=normalize(e.xyy*scene(p+e.xyy).x+e.yyx*scene(p+e.yyx).x+e.yxy*scene(p+e.yxy).x+e.xxx*scene(p+e.xxx).x),n=OUT(nb);
float a=mix(2.62,.12,u);vec3 l=normalize(vec3(sin(a),.33,-cos(a))),lb=IN(l);
float sh=1.,k=.02;for(int i=0;i<16;i++){float d=scene(p+nb*.006+lb*k).x;sh=min(sh,.5+9.*d/k);k+=clamp(d,.012,.09);}sh=smoothstep(0.,1.,clamp(sh,0.,1.));
float ao=0.,w=1.;for(int i=1;i<5;i++){float s=.022*float(i);ao+=w*(s-scene(p+nb*s).x);w*=.62;}ao=clamp(1.-6.5*ao,.12,1.);
float m=q.y,gloss=.0,wrap=.12;vec3 al=vec3(.2);vec3 b=lean(p);
if(m<1.5){al=vec3(.115,.15,.105)*(.85+.3*n3(p*30.));gloss=.16;float st=smoothstep(.022,.014,abs(abs(b.x)-.115-.02*b.y))*smoothstep(.2,.26,b.y)*smoothstep(-.02,.03,b.z);al=mix(al,vec3(.03),st);}
else if(m<2.5){al=vec3(.043,.045,.052)*(.8+.4*n3(p*40.));}
else if(m<3.5){al=mix(vec3(.05,.035,.027),vec3(.062,.05,.045),smoothstep(.02,.04,p.y));}
else if(m<4.5){al=vec3(.57,.41,.29);wrap=.35;gloss=.12;vec3 h=nod(p);if(length(h)<.17){float hx=abs(h.x),y=h.y-9.*h.x*h.x,f=step(.03,h.z);
al*=mix(vec3(1.),vec3(1.06,.86,.83),.6*exp(-900.*dot(vec2(hx-.042,h.y+.03),vec2(hx-.042,h.y+.03)))*f);
float hairy=n3(h*vec3(260.,120.,260.)),jaw=smoothstep(.013,-.013,h.y+.079-.085*pow(clamp((hx-.012)/.062,0.,1.),1.6)+.012*(hairy-.5))*step(-.03,h.z)*smoothstep(-.125,-.112,h.y);
float mo=smoothstep(.0075,.004,abs(h.y+.043+3.*h.x*h.x))*smoothstep(.036,.028,hx)*f;
al=mix(al,vec3(.035,.026,.022),beard*max(jaw,mo)*(.86+.12*hairy));
al=mix(al,vec3(.5,.26,.22),.6*smoothstep(.0145,.0115,abs(y+.0595))*smoothstep(.027,.021,hx)*f);
al*=1.-.75*smoothstep(.0022,.0009,abs(y+.0593))*smoothstep(.03,.025,hx)*f;
al=mix(al,vec3(.03,.022,.02),.9*smoothstep(.0052,.0034,abs(h.y-.0385+.12*max(hx-.036,0.)))*smoothstep(.013,.018,hx)*smoothstep(.058,.05,hx)*f);}}
else if(m<5.5){al=vec3(.014,.011,.010);gloss=.3;}
else if(m<6.5){al=vec3(.03,.033,.04);gloss=.08;}
else if(m<7.5){al=vec3(.4,.43,.43);vec2 c=vec2(b.x+.004,b.y-.31);al=mix(al,vec3(.85,.2,.06),max(smoothstep(.012,.006,abs(c.y-c.x*.25))*step(abs(c.x),.045),smoothstep(.005,.002,abs(c.y+.035))*step(abs(c.x),.035)));}
else if(m<8.5){al=vec3(.2,.32,.4);gloss=.7;}
else{al=vec3(.01);gloss=rim(nod(p))<-.0035?1.:.25;}
vec3 hor=mix(P[0],P[1],u),mid=mix(P[2],P[3],u),sun=mix(P[8],vec3(1.,.93,.84),.55)*2.3;
float df=max((dot(n,l)+wrap)/(1.+wrap),0.)*mix(sh,1.,wrap*.3),up=n.y*.5+.5;
vec3 c=al*(sun*df+(mix(P[7]*1.6,mid*.9+hor*.35,up))*ao*.95+P[8]*.38*max(-n.y*.7+.3,0.)*ao);
vec3 view=vec3(0.,0.,-1.),hv=normalize(l+view);float fr=pow(1.-max(dot(n,view),0.),3.5);
if(m>4.5&&m<5.5){vec3 h=nod(p);float s=n3(h*vec3(70.,28.,70.));c+=sun*pow(max(dot(n,hv),0.),12.)*(.02+.12*s*s)*sh;}
else c+=sun*pow(max(dot(n,hv),0.),mix(10.,70.,gloss))*gloss*.3*sh;
c+=hor*fr*(.12+.35*gloss)*ao;if(m>8.5&&gloss>.5){vec3 h=nod(p);c+=mix(mid,vec3(.75,.7,.85),smoothstep(-.012,.026,h.y+.15*h.x))*.16+vec3(.5,.5,.55)*smoothstep(.0045,.002,abs(abs(h.x)-.03-h.y*.6))*.3;}
c*=mix(.55,1.,smoothstep(-.02,.12,p.y));
c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),m>3.5&&m<4.5?.15:.12);c=c/(1.+c*.18);c=pow(max(c,0.),vec3(.8));c+=(h1(gl_FragCoord.xy)-.5)*.015;gl_FragColor=vec4(clamp(c,0.,1.)*al0,al0);}`;

// Evening light in the colours of the lock screen (same slots as the dune scene's palette).
const palette = new Float32Array(33);
[[0, 0.42, 0.12, 0.26], [1, 0.72, 0.3, 0.45], [2, 0.3, 0.08, 0.2], [3, 0.8, 0.45, 0.6], [7, 0.3, 0.15, 0.24], [8, 1.25, 0.8, 0.85]].forEach(([i, ...c]) => palette.set(c, i * 3));

function createFigure(beard) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return null;
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, source]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))); return null; }
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['R', 'u', 'yaw', 'time', 'P', 'J', 'L', 'beard'].map((n) => [n, gl.getUniformLocation(p, n)]));
  gl.uniform1f(U.beard, beard ? 1 : 0);
  const J = new Float32Array(51), set = (i, v) => J.set(v, i * 3);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const bone = (from, len, ang, out = 0) => [from[0] + Math.sin(out * rad) * len, from[1] - Math.cos(ang * rad) * Math.cos(out * rad) * len, from[2] + Math.sin(ang * rad) * len];

  /** phase: walk cycle; go: 0 standing to 1 walking; up: 0 arms down to 1 holding the board; face: 90 is to the right, 180 is to her. */
  function draw(phase, go, up, face) {
    const leg = (f, rest) => {
      const s = Math.sin(f), c = Math.cos(f), thigh = (22 * s + 5) * go + rest * (1 - go), knee = (6 + 50 * Math.max(0, c) ** 1.5) * go + 4 * (1 - go);
      const foot = (14 * Math.max(0, s) ** 3 - 30 * Math.max(0, -s) ** 3) * go;
      return { thigh, shin: thigh - knee, foot, drop: 0.44 * Math.cos(thigh * rad) + 0.42 * Math.cos((thigh - knee) * rad) + 0.092 };
    };
    const r = leg(phase, 4), l = leg(phase + Math.PI, 2), swing = Math.sin(phase) * go;
    const hipY = Math.max(r.drop, l.drop), tilt = (6 * go + 1) * rad;
    const chest = [0, hipY + 0.04 + Math.cos(tilt) * 0.46, Math.sin(tilt) * 0.46];
    set(0, [0, hipY + 0.04, 0]); set(1, chest); set(2, [0, chest[1] + 0.225, chest[2] + 0.03]);
    [r, l].forEach((g, i) => {
      const m = i ? -1 : 1, h = [0.085 * m, hipY, 0], k = bone(h, 0.44, g.thigh, 3 * m), f = bone(k, 0.42, g.shin);
      set(3 + i * 4, h); set(4 + i * 4, k); set(5 + i * 4, f);
      set(6 + i * 4, [f[0] + 0.03 * m, f[1] + Math.sin(g.foot * rad) * 0.15, f[2] + Math.cos(g.foot * rad) * 0.15]);
    });
    const hands = [1, -1].map((m, i) => {
      const s = [0.172 * m, chest[1] + 0.02 * up, chest[2] - 0.01 - swing * 0.02 * m], down = bone(s, 0.28, -4 - 22 * swing * m, 8 * m);
      const e = mix(down, [0.33 * m, chest[1] + 0.17, chest[2] + 0.09], up);
      set(11 + i * 2, s); set(12 + i * 2, e);
      return mix(bone(down, 0.25, 26 - 14 * swing * m, 2 * m), [0.29 * m, chest[1] + 0.42, chest[2] + 0.1], up);
    });
    set(15, hands[0]); set(16, [0, -0.04, 0]);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform3fv(U.J, J); gl.uniform3fv(U.P, palette); gl.uniform3f(U.L, ...hands[1]);
    gl.uniform1f(U.u, 0.8); gl.uniform1f(U.yaw, face * rad); gl.uniform1f(U.time, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { canvas, draw, free: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}

const store = {
  get(k, or) { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } },
};
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const lerp = (a, b, t) => a + (b - a) * t;
const soft = (t) => t * t * (3 - 2 * t);
const spring = (t) => 1 - Math.exp(-6 * t) * Math.cos(9 * t);

/** Starts the surprises inside the lock screen. Returns null if this browser cannot draw the figure. */
export function visit(lock, words, { onTap } = {}) {
  const figure = createFigure(words.beard);
  if (!figure) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (cls, parent, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; parent.append(e); return e; };
  const back = make('fun', lock), front = make('fun front', lock); // behind and in front of the keypad
  const fig = make('fig', back, '<span class="ground"></span>');
  fig.append(figure.canvas);
  fig.hidden = true;

  /* ── how often, and what has been shown lately ── */
  const today = new Date().toDateString(), day = store.get('funDay', {});
  const visits = day.d === today ? day.n + 1 : 1;
  store.set('funDay', { d: today, n: visits });
  const hour = new Date().getHours(), night = hour >= 23 || hour < 5;
  let recent = store.get('funRecent', []);
  const remember = (...keys) => { recent = [...recent, ...keys].slice(-24); store.set('funRecent', recent); };
  function line(act) {
    const fits = words[act].map((w) => (w.t ? w : { t: w })).filter((w) => (!w.min || visits >= w.min) && (!w.night || night));
    const key = (w) => String(w.t), fresh = fits.filter((w) => !recent.includes(key(w)));
    const w = pick(fresh.length ? fresh : fits);
    remember(key(w));
    return typeof w.t === 'string' ? w.t.replace('{n}', visits) : w.t;
  }

  /* ── the figure ── */
  let m = 100, era = 0, gone = false, card = null, shows = 0, timer = 0;
  const pose = { phase: 0, go: 0, up: 0, face: 180 };
  function size(metre, sharp) {
    m = metre;
    const k = Math.min(sharp ? 4 : 2, (sharp ? 1700 : 900) / (HIGH * m));
    figure.canvas.width = Math.round(WIDE * m * k); figure.canvas.height = Math.round(HIGH * m * k);
    fig.style.setProperty('--m', `${m}px`);
  }
  const draw = (p) => { Object.assign(pose, p); figure.draw(pose.phase, pose.go, pose.up, pose.face); };
  const put = (x, y, turn = 0) => { fig.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg)`; };
  const settle = () => { size(m, true); draw({}); };

  /* ── time: everything stops by itself when the next surprise starts ── */
  const play = (ms, fn) => new Promise((done) => {
    const mine = era; let from;
    const f = (now) => {
      if (mine !== era || gone) return;
      from ??= now;
      const t = Math.min(1, (now - from) / ms);
      fn(t, (now - from) / 1000);
      if (t < 1) requestAnimationFrame(f); else done();
    };
    requestAnimationFrame(f);
  });
  const wait = (ms) => new Promise((done) => { const mine = era; setTimeout(() => { if (mine === era && !gone) done(); }, ms); });

  /* ── places ── */
  function room() {
    const W = innerWidth, H = innerHeight, pad = lock.querySelector('#pad').getBoundingClientRect(), wide = W >= 900;
    const sides = [pad.left / 2, (pad.right + W) / 2];
    return { W, H, pad, wide, floor: H - 14, low: H - pad.bottom, x: wide ? pick(sides) : W / 2, right: wide ? sides[1] : W / 2, dots: lock.querySelector('#dots').getBoundingClientRect().top };
  }
  /** A board with its middle at x, and its bottom (or top) edge at y. */
  function board(text, x, y, { top = false, cls = '', parent = back } = {}) {
    const b = make(`board ${cls}`, parent, '<p></p>');
    b.firstChild.textContent = text;
    const w = b.offsetWidth / 2 + 8;
    b.style.left = `${Math.max(w, Math.min(innerWidth - w, x))}px`;
    b.style.top = `${top ? y : y - b.offsetHeight}px`;
    b.classList.add('up');
    return (card = b);
  }
  /** Height a board with this text will need. */
  function tall(text, cls = '') { const b = make(`board ${cls}`, back, '<p></p>'); b.firstChild.textContent = text; const h = b.offsetHeight; b.remove(); return h; }

  /* ── the surprises. Those that stay return nothing; those that only pass by return true. ── */
  const acts = {
    async board(text) {
      const r = room(), h = tall(text), left = shows < 2 || Math.random() < 0.6;
      size(r.wide ? Math.min(180, r.H * 0.21) : Math.max(34, Math.min(82, (r.low - 24 - h) / HANDS)));
      const x = r.wide ? (left ? r.right : r.W - r.right) : r.W / 2, from = left ? -m : r.W + m, way = Math.abs(x - from) / m;
      fig.hidden = false;
      await play((way / SPEED) * 1000, (t) => {
        draw({ phase: t * way * STRIDE, go: Math.min(1, (1 - t) * way * 2.5), up: 0, face: left ? 90 : 270 });
        put(lerp(from, x, t), r.floor);
      });
      await play(260, (t) => draw({ go: 0, face: lerp(left ? 90 : 270, 180, soft(t)) }));
      board(text, x, r.floor - HANDS * m);
      await play(260, (t) => draw({ up: soft(t) }));
      settle();
    },

    async plane(text) {
      const r = room(), right = Math.random() < 0.6;
      const p = make(`plane${right ? '' : ' flip'}`, front, '<div class="flag"><p></p></div><i></i><svg viewBox="0 0 60 44"><path d="M58 4 2 20l17 7z" fill="#fff"/><path d="M58 4 19 27l4 15 8-10z" fill="#ffc2d6"/><path d="M58 4 31 32l14 8z" fill="#ffe3ec"/></svg>');
      p.querySelector('p').textContent = text;
      const w = p.offsetWidth, y = r.H * 0.03 + 6;
      await play(Math.max(6500, ((r.W + w) / (r.wide ? 230 : 120)) * 1000), (t, s) => {
        const x = right ? lerp(-w, r.W, t) : lerp(r.W, -w, t);
        p.style.transform = `translate(${x}px,${y + Math.sin(s * 1.7) * 9}px) rotate(${Math.cos(s * 1.7) * 1.6}deg)`;
      });
      p.remove();
      return true;
    },

    async sign(text) {
      const r = room(), h = tall(text, 'shop'), y = r.wide ? r.H * (0.16 + Math.random() * 0.2) : Math.max(16, r.dots - h - 16);
      const s = make('hanging', front, '<i></i><i></i>');
      s.style.left = `${r.x}px`;
      s.style.setProperty('--rope', `${y}px`);
      const b = board(text, 0, y, { top: true, cls: 'shop', parent: s });
      b.style.left = 0;
      await play(1500, (t) => { s.style.transform = `translateY(${lerp(-(y + h + 20), 0, spring(t))}px) rotate(${Math.sin(t * 11) * 7 * (1 - t)}deg)`; });
    },

    async peek(text) {
      const r = room(), left = Math.random() < 0.5, tilt = left ? 62 : -62;
      size(r.wide ? Math.min(190, r.H * 0.22) : Math.max(50, Math.min(74, r.low * 0.34)));
      const y = r.wide ? r.H * (0.45 + Math.random() * 0.3) : r.H - r.low * 0.2, edge = left ? 0 : r.W, d = left ? 1 : -1;
      draw({ go: 0, up: 0, face: 180 });
      fig.hidden = false;
      put(edge - d * 2.2 * m, y, tilt);
      const at = (t) => put(edge - d * lerp(2.2, 0.62, t) * m, y, tilt);
      await play(620, (t) => at(0.45 * soft(t))); // first only the hair…
      await wait(650);
      await play(700, (t) => at(lerp(0.45, 1, spring(t)))); // …then all of him
      const reach = 1.2 * m, b = board(text, 0, y - 0.55 * m, { cls: 'say' }), half = b.offsetWidth / 2;
      b.style.left = `${left ? Math.min(reach + half, r.W - half - 8) : Math.max(r.W - reach - half, half + 8)}px`;
      b.style.top = `${Math.min(y - 0.55 * m - b.offsetHeight / 2, r.H - b.offsetHeight - 12)}px`;
      settle();
    },

    async hang(text) {
      const r = room(), h = tall(text);
      size(r.wide ? Math.min(150, r.H * 0.18) : Math.max(26, (r.dots - h - 16) / HANDS));
      draw({ go: 0, up: 1, face: 180 });
      front.append(fig); // over the heart lock on a phone
      fig.hidden = false;
      await play(1100, (t) => put(r.x, lerp(-2.3 * m, 4, spring(t)), 180 + Math.sin(t * 9) * 8 * (1 - t)));
      board(text, r.x, 4 + HANDS * m, { top: true, parent: front });
      settle();
    },

    async balloon(text) {
      const r = room(), w = r.wide ? 210 : Math.max(96, Math.min(150, r.low * 0.6));
      size(r.wide ? Math.min(120, r.H * 0.14) : Math.max(26, (r.low - w * 0.92 - 26) / HANDS));
      draw({ go: 0, up: 1, face: 180 });
      const up = HANDS * m, b = make('heart', fig, '<svg viewBox="0 0 100 92"><path d="M50 90C8 62 0 38 8 20 16 3 40 2 50 22 60 2 84 3 92 20c8 18 0 42-42 70Z" fill="#ff4d8d"/><path d="M18 20q6-10 16-9" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/></svg><p></p>');
      b.querySelector('p').textContent = text;
      b.style.cssText = `width:${w}px;left:${-w / 2}px;bottom:${up - 4}px;font-size:${w * 0.13}px`;
      card = b;
      fig.hidden = false;
      const end = r.wide ? r.H * (0.62 + Math.random() * 0.2) : r.floor;
      await play(4200, (t, s) => put(r.x + Math.sin(s * 1.9) * (r.wide ? 46 : 26) * (1 - t * t), lerp(-20, end, soft(t)), Math.cos(s * 1.9) * 7 * (1 - t * t)));
      settle();
      fig.classList.add('bob');
    },

    // They march in from the right, so the first word comes first.
    async parade(text) {
      const r = room(), list = text.split(' '), metre = r.wide ? 92 : Math.max(34, Math.min(66, (r.low - 56) / HANDS));
      size(metre);
      const crew = list.map((w) => {
        const e = make('mini', back, '<canvas></canvas><div class="board up"><p></p></div>');
        e.querySelector('p').textContent = w;
        const c = e.querySelector('canvas');
        c.width = figure.canvas.width; c.height = figure.canvas.height;
        e.style.setProperty('--m', `${m}px`);
        return { e, ctx: c.getContext('2d') };
      });
      const gap = Math.max(1.15 * m, ...crew.map(({ e }) => e.querySelector('.board').offsetWidth + 10)), way = r.W + gap * (crew.length + 0.5);
      await play((way / (m * 1.35)) * 1000, (t, s) => {
        for (const half of [0, 1]) {
          draw({ phase: s * 1.35 * STRIDE + half * 2.4, go: 1, up: 1, face: 270 });
          crew.forEach(({ e, ctx }, i) => {
            if (i % 2 !== half) return;
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            ctx.drawImage(figure.canvas, 0, 0);
            e.style.transform = `translate(${r.W + gap * (i + 0.5) - t * way}px,${r.floor}px)`;
          });
        }
      });
      crew.forEach(({ e }) => e.remove());
      return true;
    },

    async ping([title, text]) {
      const p = make('ping', front, '<span>♥</span><div><b></b><p></p></div><time>now</time>');
      p.querySelector('b').textContent = title; p.querySelector('p').textContent = text;
      navigator.vibrate?.(30);
      await play(500, (t) => { p.style.transform = `translate(-50%,${lerp(-140, 0, spring(t))}%)`; });
      await wait(5200);
      await play(300, (t) => { p.style.transform = `translate(-50%,${lerp(0, -140, soft(t))}%)`; });
      p.remove();
      return true;
    },

    async giant(text) {
      const r = room(), h = tall(text);
      const seen = r.wide ? r.H * 0.46 : r.low - h - 20; // how much of him rises above the floor
      size(seen / 0.78);
      draw({ go: 0, up: 0, face: 180 });
      fig.hidden = false;
      await play(1100, (t) => put(r.x, r.H + lerp(1.9, 1.86 - 0.78, spring(t)) * m));
      board(text, r.x, r.H - seen - 6);
      settle();
    },
  };

  /* ── choosing ── */
  function clear() {
    era++;
    clearTimeout(timer);
    card = null;
    fig.hidden = true;
    fig.classList.remove('bob', 'hop');
    fig.querySelector('.heart')?.remove();
    back.querySelectorAll('.board, .mini').forEach((e) => e.remove());
    back.prepend(fig);
    front.replaceChildren();
  }
  async function next(name, text) {
    clear();
    shows++;
    if (!name) {
      const names = Object.keys(acts), seen = recent.filter((k) => k.startsWith('act:')).slice(-5);
      name = pick(names.filter((n) => !seen.includes(`act:${n}`)));
    }
    remember(`act:${name}`);
    const passing = await acts[name](text ?? line(name));
    // Something that only passed by is followed by one that stays. After a while alone, another one turns up, but not for ever.
    if (passing) { await wait(900); next(pick(['board', 'sign', 'peek', 'hang', 'balloon', 'giant'].filter((n) => !recent.slice(-10).includes(`act:${n}`)))); }
    else if (shows < 9) timer = setTimeout(next, 15000);
  }

  const first = !store.get('funMet', false);
  store.set('funMet', true);
  function calm() { // no movement: just Akhil and a board
    clear();
    const r = room(), text = first && !shows ? words.first : line('board');
    shows++;
    size(r.wide ? Math.min(180, r.H * 0.21) : Math.max(34, Math.min(82, (r.low - 24 - tall(text)) / HANDS)), true);
    draw({ go: 0, up: 1, face: 180 }); put(r.right, r.floor); fig.hidden = false;
    board(text, r.right, r.floor - HANDS * m);
  }
  const start = () => { if (gone) return; if (still) calm(); else if (first) next('board', words.first); else next(); };
  Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]).then(() => setTimeout(start, 600));

  const tap = (e) => {
    if (e.target === back || e.target === front) return;
    onTap?.(e);
    if (still) calm(); else next();
  };
  back.addEventListener('click', tap);
  front.addEventListener('click', tap);
  let width = innerWidth;
  const resize = () => { if (innerWidth !== width && shows) { width = innerWidth; if (still) calm(); else next(); } }; // a phone's address bar only changes the height
  addEventListener('resize', resize);

  let misses = 0;
  const say = (text) => {
    if (!card) return;
    const p = card.querySelector('p');
    const base = card.offsetTop + card.offsetHeight, grows = !card.closest('.hanging') && !card.classList.contains('heart') && !card.classList.contains('say');
    p.textContent = card.classList.contains('heart') ? text.split('\n')[0] : text;
    if (grows && card.parentNode === back) card.style.top = `${base - card.offsetHeight}px`;
  };
  return {
    /** She is typing: leave the stage as it is for a while. */
    typing() { clearTimeout(timer); if (!still && shows && shows < 9) { const mine = era; timer = setTimeout(() => { if (mine === era && !gone) next(); }, 25000); } },
    wrong() { const text = words.wrong[misses++ % words.wrong.length]; if (card || still) say(text); else next('sign', text); },
    right() { clearTimeout(timer); say(words.right); fig.classList.remove('bob'); void fig.offsetWidth; fig.classList.add('hop'); },
    leave() { gone = true; era++; clearTimeout(timer); removeEventListener('resize', resize); figure.free(); },
    show: next,
  };
}
