export const A2C = { on: true };
import * as THREE from 'three';
import { U, LIGHT } from './glsl.js';
const VERT = (o) => /* glsl */`
attribute vec2 aUV;attribute vec4 aI;attribute float aId;${o.frac ? 'uniform sampler2D uPM;' : ''}
uniform sampler2D uBld;uniform vec3 uOff;
varying vec3 vW,vO,vN;varying vec2 vUV;flat varying vec4 vI;flat varying float vId;flat varying vec2 vS;varying float vCut;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 p=position;vec3 n=normal;vI=floor(aI*255.+.5);vId=aId;vUV=aUV;vO=p;vCut=0.;
#ifdef FRAC
 int k=int(aId+.5);ivec2 c=ivec2((k%256)*2,k/256);vec4 a=texelFetch(uPM,c,0),q=texelFetch(uPM,c+ivec2(1,0),0);vS=vec2(0.,.4);
 vec3 ctr=texelFetch(uPM,ivec2((k%256)*2,k/256+PROWS),0).xyz;p=qr(q,(p-ctr)*a.w)+a.xyz;n=qr(q,n);vW=p;
#else
 vec4 s=texelFetch(uBld,ivec2(int(aId+.5),0),0);vS=s.yz;
 if(s.x>0.){if(vI.x>1.5&&vI.x!=4.&&vI.x!=5.&&p.y>s.x-1.)p=vec3(0.,-90.,0.);else if(p.y>s.x){p.y=s.x;vCut=1.;}}
 if(s.y>.5)p=vec3(0.,-90.,0.);
 vW=p+uOff;
#endif
 vN=n;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const FRAG = /* glsl */`
precision highp float;precision highp int;${LIGHT}
uniform sampler2D uSigns,uBld;uniform vec3 uOff;
varying vec3 vW,vO,vN;varying vec2 vUV;flat varying vec4 vI;flat varying float vId;flat varying vec2 vS;varying float vCut;
float bnd(float a,float b,float f,float w){return clamp((f-a)/w+.5,0.,1.)*clamp((b-f)/w+.5,0.,1.);}
vec3 hsv(float h,float s,float v){return v*mix(vec3(1.),clamp(abs(fract(h+vec3(1.,.6667,.3333))*6.-3.)-1.,0.,1.),s);}
// 구멍 속: 층 바닥·기둥·칸막이를 광선으로 찾는다
vec3 inside(vec3 p,vec3 d,float fh,float sd,out float em){float t=.2;em=0.;vec3 c=vec3(0.);float hit=0.;
 for(int i=0;i<14;i++){vec3 q=p+d*t;float fy=fract(q.y/fh);vec2 g=abs(fract(q.xz/6.3+sd)-.5)*6.3;
  if(fy<.13){hit=1.;c=vec3(.46,.43,.40)*(fy>.1?1.:.72);break;}
  if(g.x>2.8&&g.y>2.8){hit=1.;c=vec3(.40,.38,.36);break;}
  if(h12(floor(q.xz/6.3+sd)+floor(q.y/fh)*7.)>.6&&g.x>3.02){hit=1.;c=mix(vec3(.55,.52,.46),vec3(.35,.42,.44),h11(floor(q.y/fh)+sd));break;}
  t+=.95;if(t>14.)break;}
 float k=exp(-t*.16);float n=vn3((p+d*t)*1.3);c*=.55+.6*n;em=smoothstep(.62,.9,vn3(vec3((p+d*t)*.22)+vec3(0.,-uTime*.25,sd*9.)))*smoothstep(.2,1.,vS.y+.25);return c*k*hit+vec3(.012);}
void main(){
 float kind=vI.x,ty=vI.y,sa=vI.z/255.,sb=vI.w/255.;vec3 N=normalize(vN);
 occlude(vW);
 vec3 V=normalize(uCamP-vW);vec3 alb=vec3(.5),em=vec3(0.);float ro=.8,me=0.,ao=1.;
 float y=vO.y;vec3 P=vO;
 if(kind<.5){ // 외벽
  float fh=max(vUV.y,2.);vec2 g=vec2(vUV.x,y/fh),c=floor(g),f=fract(g);vec2 fw=max(fwidth(g),vec2(1e-3));float far=smoothstep(.35,.9,max(fw.x,fw.y));
  float r=h12(c+sa*311.),r2=h12(c.yx+sb*97.+3.),rf=h11(c.y+sa*77.);float win,mul=0.;vec3 wall,gl=vec3(.05,.07,.09);float lit=0.;vec3 lc=mix(vec3(1.,.72,.42),vec3(.86,.94,1.),step(.45,fract(r*7.1)));
  float night=uNight;
  if(ty<.5){ // 유리 커튼월
   float m=1.-bnd(.05,.95,f.x,fw.x);float sp=1.-bnd(.0,.80,f.y,fw.y);vec3 tint=sa<.3?vec3(.16,.27,.38):sa<.55?vec3(.13,.24,.26):sa<.75?vec3(.24,.25,.28):sa<.9?vec3(.30,.24,.18):vec3(.09,.12,.17);
   float fin=sb>.5?bnd(.0,.14,fract(g.x*.5),fw.x*.5):0.;
   wall=mix(vec3(.42,.44,.47),vec3(.72,.71,.69),step(.6,sb));win=(1.-m*.8)*(1.-sp)*(1.-fin);gl=tint*1.5;me=.72*win;ro=mix(.45,.09,win);
   vec2 w=(h22(c+sa*50.)-.5)*.045*(1.-far);N=normalize(N+vec3(w.x,w.y,-w.x));
   lit=step(1.-(night*.62)*smoothstep(.1,.9,h11(floor(c.y*.5)+sb*31.)+.25),r)*step(.2,rf);lc=mix(vec3(1.,.86,.66),vec3(.80,.92,1.),step(.35,h11(c.y+sb*9.)));wall=mix(wall,tint*.9,sp*.75);
  }else if(ty<1.5){ // 띠창 사무실
   win=bnd(.34,.84,f.y,fw.y)*(1.-.75*(1.-bnd(.03,.97,f.x,fw.x)));wall=sa<.35?vec3(.74,.73,.70):sa<.6?vec3(.56,.57,.58):sa<.8?vec3(.66,.58,.50):vec3(.40,.42,.45);wall*=1.-.10*(1.-bnd(.015,.985,f.x,fw.x));
   lit=step(1.-night*.58,r*.55+rf*.5);ro=mix(.75,.12,win);me=.35*win;gl=vec3(.10,.14,.17);
  }else if(ty<2.5){ // 타일 외벽 + 격자창
   float px=.16+.1*sb;win=bnd(px,1.-px,f.x,fw.x)*bnd(.28,.80,f.y,fw.y);wall=sa<.25?vec3(.62,.50,.38):sa<.45?vec3(.46,.29,.22):sa<.7?vec3(.76,.72,.65):sa<.85?vec3(.34,.33,.33):vec3(.70,.70,.72);
   vec2 tl=vec2(g.x*9.,y*4.);wall*=.93+.12*h12(floor(tl))*(1.-far);float pil=1.-bnd(.06,.94,f.x,fw.x);wall*=1.+.10*pil;lit=step(1.-night*.5,r);ro=mix(.7,.14,win);me=.3*win;gl=vec3(.08,.11,.13);
  }else if(ty<3.5){ // 잡거 빌딩
   win=bnd(.10,.90,f.x,fw.x)*bnd(.26,.82,f.y,fw.y);wall=sa<.2?vec3(.72,.70,.66):sa<.36?vec3(.32,.33,.36):sa<.5?vec3(.55,.30,.22):sa<.62?vec3(.20,.32,.38):sa<.8?vec3(.66,.60,.50):vec3(.60,.62,.63);
   wall*=1.-.25*bnd(.92,1.,f.y,fw.y);lit=step(1.-night*.86,rf*.6+r*.4);float q=h11(c.y*3.1+sb*51.);lc=q<.4?vec3(1.,.74,.42):q<.68?vec3(.9,.95,1.):q<.8?vec3(1.,.35,.55):q<.9?vec3(.35,.85,1.):vec3(1.,.5,.2);ro=mix(.75,.16,win);me=.25*win;
  }else if(ty<4.5){ // 맨션: 난간과 발코니 그늘
   float ral=bnd(.0,.34,f.y,fw.y);win=bnd(.12,.88,f.x,fw.x)*bnd(.36,.86,f.y,fw.y);wall=sa<.3?vec3(.78,.73,.64):sa<.5?vec3(.62,.46,.36):sa<.75?vec3(.80,.79,.76):vec3(.50,.47,.45);
   vec3 rl=sb<.4?vec3(.34,.42,.44):sb<.7?wall*1.08:vec3(.52,.40,.32);wall=mix(wall*.62,rl,ral);wall*=1.-.3*(1.-bnd(.03,.97,f.x,fw.x))*(1.-ral);lit=step(1.-night*.46,r);lc=mix(vec3(1.,.70,.38),vec3(1.,.88,.70),r2);ro=mix(.82,.2,win);me=.15*win;
  }else if(ty<5.5){ // 주택
   win=bnd(.3,.7,f.x,fw.x)*bnd(.36,.74,f.y,fw.y)*step(.35,r2);wall=sa<.3?vec3(.78,.74,.66):sa<.5?vec3(.60,.53,.45):sa<.7?vec3(.70,.70,.68):sa<.85?vec3(.42,.38,.36):vec3(.62,.66,.68);wall*=.95+.08*step(.5,fract(y*3.))*(1.-far);lit=step(1.-night*.5,r);lc=vec3(1.,.72,.40);ro=mix(.85,.2,win);
  }else if(ty<6.5){win=bnd(.08,.92,f.x,fw.x)*bnd(.5,.85,f.y,fw.y);wall=mix(vec3(.66,.65,.62),vec3(.52,.56,.58),step(.5,sa));lit=step(1.-night*.4,r);ro=mix(.8,.2,win);
  }else if(ty<7.5){win=0.;wall=mix(vec3(.80,.77,.70),vec3(.22,.13,.09),max(1.-bnd(.07,.93,f.x,fw.x),step(.86,f.y)));ro=.85;
  }else if(ty<8.5){ // 고치 타워: 흰 띠가 엇갈려 감긴다
   vec2 q=vec2(vUV.x*TAU*.0+vUV.x*9.,y*.055);float l1=abs(fract(q.x+q.y+.12*sin(y*.03))-.5),l2=abs(fract(q.x-q.y+.1*sin(y*.045+2.))-.5),l3=abs(fract(q.y*2.1+q.x*.35)-.5);float w=fwidth(q.x)+.01;float L=max(max(smoothstep(.085+w,.085,l1),smoothstep(.07+w,.07,l2)),smoothstep(.06+w,.06,l3)*.8);
   wall=vec3(.86,.88,.90);win=1.-L;gl=vec3(.10,.20,.32);me=.6*win;ro=mix(.5,.1,win);lit=step(1.-night*.5,h12(vec2(floor(q.x*8.),floor(y/3.8))+sa));
  }else if(ty<9.5){ // 붉은 벽돌 역사: 흰 돌띠
   float st=max(bnd(.0,.10,f.y,fw.y),bnd(.52,.58,f.y,fw.y));win=bnd(.26,.74,f.x,fw.x)*bnd(.16,.80,f.y,fw.y);float fr=bnd(.18,.82,f.x,fw.x)*bnd(.11,.88,f.y,fw.y);wall=mix(vec3(.47,.17,.11)*(.9+.2*h12(floor(vec2(g.x*10.,y*5.)))),vec3(.80,.77,.71),max(st,fr*.9));lit=step(1.-night*.85,r);lc=vec3(1.,.78,.48);ro=mix(.8,.2,win);
  }else{ // 석조 시계탑 건물
   win=bnd(.24,.76,f.x,fw.x)*bnd(.14,.84,f.y,fw.y);wall=vec3(.72,.67,.58)*(1.-.12*(1.-bnd(.06,.94,f.x,fw.x)));lit=step(1.-night*.8,r);lc=vec3(1.,.82,.55);ro=mix(.75,.2,win);}
  float th=fract(sb*7.31+sa*3.7);vec3 tn=th<.24?vec3(1.02,1.02,1.):th<.40?vec3(.62,.74,.92):th<.54?vec3(.98,.70,.52):th<.66?vec3(.70,.90,.84):th<.82?vec3(.42,.45,.52):th<.92?vec3(1.06,.96,.74):vec3(.80,.52,.46);if(ty>.5&&ty<6.5)wall*=tn;
  float st=vn(vec2(vUV.x*2.3+sa*40.,y*.12))*.5+vn(vec2(vUV.x*7.,y*.5))*.3;wall*=mix(.74,1.06,st+.18);wall*=mix(.72,1.,smoothstep(0.,7.,y));
  float blind=step(.62,r2)*step(fract(r*13.)*.7+.15,f.y);vec3 room=lc*(.35+.75*vn(vec2(g.x*5.+r*9.,f.y*3.)))*(1.-.45*blind)*(.7+.5*f.y);
  lit*=1.-step(vS.x+vS.y*1.2,-1.);float dead=smoothstep(.05,.4,vS.y);lit*=1.-dead;
  float rec=win*(1.-bnd(.0,1.-.12-.0,f.y,.12))*0.;
  alb=mix(wall,gl*(1.-.4*blind)+vec3(.10)*blind,win);em=room*lit*win*mix(.55,1.7,uNight);alb*=1.-.22*win*(1.-smoothstep(.0,.14,(ty<.5?1.:.84)-f.y))*(1.-far);
  alb=mix(alb,alb*vec3(.34,.31,.29),smoothstep(.1,1.,vS.y)*smoothstep(.35,.7,vn3(P*.16)));
 }else if(kind<1.5){ // 옥상
  vec2 q=P.xz;float n=fbm(q*.35),n2=vn(q*2.7);vec3 c=sa<.24?vec3(.20,.34,.25):sa<.42?vec3(.36,.39,.40):sa<.56?vec3(.44,.43,.40):sa<.74?vec3(.24,.27,.32):sa<.82?vec3(.40,.27,.21):vec3(.20,.31,.38);vec2 pn=abs(fract(q/3.2+sb)-.5);float ln=smoothstep(.485,.497,max(pn.x,pn.y));
  alb=c*(.68+.5*n+.14*n2)*(1.-.22*ln);alb=mix(alb,alb*.55,smoothstep(.5,.72,fbm(q*.12+9.)));ro=mix(.88,.35,uWet*smoothstep(.42,.6,fbm(q*.22+3.)));
  if(vUV.x>0.){ // 헬기장
   float d=length(vUV-2.)*vUV.y*0.+length(P.xz-vUV)/7.;float ring=smoothstep(.05,.03,abs(d-.86));vec2 h=(P.xz-vUV)/7.;float H=step(abs(abs(h.x)-.32),.075)*step(abs(h.y),.45)+step(abs(h.y),.075)*step(abs(h.x),.32);alb=mix(alb,mix(vec3(.16,.30,.24),vec3(.92,.90,.82),max(ring,min(H,1.))),step(d,1.));}
  if(vCut>.5){alb=vec3(.44,.41,.38)*(.5+.8*fbm(q*.9));float hf=smoothstep(.50,.56,fbm(q*.21+sa*40.));vec2 rb=abs(fract(q*.8)-.5);if(hf>.4){float e;alb=inside(P-vec3(0.,.6,0.),-V,3.7,sa,e);em=vec3(2.6,.75,.15)*e*2.;ao=.6;}else alb*=1.-.35*step(.46,max(rb.x,rb.y));}
 }else if(kind<2.5){ // 옥상 설비
  vec2 q=vUV;alb=mix(vec3(.60,.62,.62),vec3(.70,.67,.60),sa);if(sb>.8)alb=vec3(.42,.50,.56);ro=.55;me=.25;
  if(N.y>.7&&q.x>-50.){vec2 f=fract(q/1.7)-.5;float d=length(f);float a=atan(f.y,f.x);alb*=mix(1.,.28+.2*step(.5,fract(a*1.6+.3)),smoothstep(.42,.38,d));alb=mix(alb,vec3(.7),smoothstep(.08,.06,d));}
  else if(q.x>-50.)alb*=.72+.28*step(.4,fract(P.y*3.1));alb*=.72+.4*vn(P.xz*1.3+P.y);
 }else if(kind<3.5){ // 간판
  vec3 s=texture2D(uSigns,vUV).rgb;s*=s;float fl=sb>.94?step(.15,fract(sin(floor(uTime*9.)+sa*91.)*43758.)):1.;float off=smoothstep(.3,.6,vS.y);alb=s*.8+.02;em=s*mix(.42,2.6,uNight)*fl*(1.-off);ro=.3;
 }else if(kind<4.5){alb=mix(vec3(.62,.61,.58),vec3(.46,.44,.42),sa)*(.7+.45*vn(P.xz*.9+P.y*.7));ro=.85;if(vCut>.5)alb*=.8;
 }else if(kind<5.5){ // 1층 가게
  vec2 g=vUV,c=floor(g),f=fract(g);float fx=max(fwidth(g.x),.001);float r=h12(c+sa*71.);float w=bnd(.05,.95,f.x,fx)*bnd(.06,.9,f.y,.04);vec3 lc=r<.45?vec3(1.,.80,.52):r<.8?vec3(.92,.97,1.):r<.9?vec3(1.,.55,.65):vec3(.6,1.,.85);float sh=vn(vec2(g.x*9.,f.y*7.)+r*30.);
  alb=mix(vec3(.18,.17,.17),vec3(.2),w);em=lc*(.35+1.1*sh)*w*mix(.55,2.1,uNight)*(1.-smoothstep(.1,.5,vS.y));ro=.2;
 }else if(kind<6.5){ // 기와
  float r=dot(P.xz,vec2(N.z,-N.x))*2.6;float s=P.y*4.6;vec3 c=sa<.4?vec3(.24,.27,.31):sa<.6?vec3(.36,.22,.17):sa<.8?vec3(.30,.31,.30):vec3(.22,.30,.30);if(ty>6.5)c=sb<.5?vec3(.28,.42,.36):vec3(.23,.25,.27);
  alb=c*(.62+.42*abs(sin(r*1.57))+.22*fract(s))*(.8+.4*vn(P.xz*.8));ro=.5;
 }else if(kind<7.5){alb=vec3(.12,.18,.22);ro=.07;me=.7;alb*=1.5;
 }else if(kind<8.5){ // 부러진 속: 층판·철근
  float fy=fract(P.y/3.7);float sl=step(fy,.12);vec2 q=vec2(dot(P.xz,vec2(.8,.6)),P.y);float n=fbm(q*.8+P.xz*.3);alb=mix(vec3(.30,.27,.25),vec3(.56,.53,.49),sl)*(.45+.95*n);float wl=step(.55,h12(floor(vec2(q.x/4.,P.y/3.7))));alb=mix(alb,mix(vec3(.62,.56,.46),vec3(.40,.46,.48),h11(floor(P.y/3.7)))*(.5+.6*n),wl*(1.-sl)*.6);
  float rb=smoothstep(.09,.05,abs(fract(q.x*1.1)-.5))*step(.5,vn(q*1.7))*sl;alb=mix(alb,vec3(.30,.15,.09),rb);ro=.95;ao=.75;float ck=smoothstep(.045,.0,abs(vn3(P*.8)-.5));em=vec3(2.6,.6,.1)*ck*smoothstep(.66,.84,vn3(P*.13+vec3(0.,-uTime*.12,0.)))*.8;alb*=.62+.5*vn3(P*.22);alb=mix(alb,vec3(dot(alb,vec3(.33)))*vec3(1.02,.98,.93),.55);
 }else if(kind<9.5){alb=(fract(P.y/62.)<.5||P.y>300.)?vec3(.80,.16,.06):vec3(.88,.86,.82);ro=.5;em=alb*vec3(1.6,.62,.22)*uNight*(.75+.4*sin(P.y*.05));
 }else if(kind<10.5){float n=vn3(P*1.1);alb=mix(vec3(.10,.17,.06),vec3(.26,.36,.13),n);ro=.95;
 }else if(kind>13.5&&kind<14.5){ // 터널 입구: 안쪽으로 갈수록 어둡고 천장 등이 드문드문
  alb=vec3(.035,.036,.04)*(1.+1.5*smoothstep(.35,.5,abs(vUV.x-.5)));ro=.9;em=vec3(1.,.85,.6)*smoothstep(.06,.0,length((vUV-vec2(.5,.8))*vec2(1.,1.2)))*1.6;
 }else if(kind<11.5){em=(sa<.3?vec3(1.,.12,.06)*(.5+.5*step(.5,fract(uTime*.45+sb)))*4.:sa<.7?vec3(1.,.78,.48)*3.2:vec3(.85,.94,1.)*3.)*mix(.25,1.,uNight);alb=vec3(.3);
 }else{float s=step(.5,fract(vUV.x*1.6));vec3 a=sa<.3?vec3(.62,.12,.10):sa<.5?vec3(.10,.30,.45):sa<.7?vec3(.12,.36,.24):vec3(.70,.46,.12);alb=mix(a,mix(a,vec3(.85,.82,.76),.85),s*step(.5,sb));ro=.9;}
#ifndef FRAC
 if(vS.y>.001&&kind<8.){int id=int(vId+.5);for(int i=1;i<7;i++){vec4 q=texelFetch(uBld,ivec2(id,i),0);if(q.w<=0.)break;vec3 r=vW-q.xyz;float n=vn3(vW*.33)*.55+vn3(vW*1.1)*.25;float d=length(r)/q.w+n-.38;
   if(d<1.){if(kind<.5||kind==1.||kind==5.){float e;vec3 c=inside(P,-V,kind<.5?max(vUV.y,3.):3.7,sa,e);alb=c;em=vec3(3.2,.85,.16)*e*1.6;ro=.95;me=0.;ao=.62;N=normalize(mix(N,V,.4));}else discard;break;}
   else if(d<1.75){float k=1.-(d-1.)/.75;alb=mix(alb,mix(vec3(.52,.49,.45)*(.5+n),vec3(.05,.045,.04),smoothstep(.25,.0,d-1.08)*0.+step(1.14,d)*.75),k*k*(3.-2.*k)*.95);em*=1.-k;me*=1.-k;ro=mix(ro,.95,k);}}}
#endif
 vec3 c=shade(vW,N,alb,ro,me,ao,em);gl_FragColor=vec4(fogIt(c,vW),gOcc);}`.replace('vUV.x*TAU*.0+', '');
const DEPTHF = 'precision highp float;flat varying vec2 vS;void main(){gl_FragColor=vec4(1.);}';
export function cityMats(bldTex, off, frac) {
  const u = { ...U, uBld: { value: bldTex }, uOff: { value: off } }; let d = A2C.on ? { A2C: 1 } : {};
  if (frac) { u.uPM = { value: frac.tex }; d = { ...d, FRAC: 1, PROWS: frac.rows }; }
  const mk = (shadow) => new THREE.ShaderMaterial({ uniforms: u, defines: { ...d }, vertexShader: VERT({ frac: !!frac }), fragmentShader: shadow ? DEPTHF : FRAG, side: frac ? THREE.DoubleSide : THREE.FrontSide, ...(shadow || !A2C.on ? {} : { alphaToCoverage: true }) });
  return [mk(false), mk(true)];
}
// 땅
const GF = /* glsl */`precision highp float;${LIGHT}
uniform sampler2D uAlb,uMask;varying vec3 vW;varying vec2 vT;
void main(){vec3 a=texture2D(uAlb,vT).rgb;a*=a;vec3 m=texture2D(uMask,vT).rgb;vec2 p=vW.xz;float road=m.r,veg=m.g,wat=m.b;
 float n=fbm(p*.22),n2=vn(p*1.9),n3=vn(p*5.3);vec3 N=vec3(0.,1.,0.);float ro=.88;
 a*=mix(.80+.42*n,.72+.50*n,road);a*=.92+.16*n3;
 float cr=abs(vn(p*.55+vn(p*1.7)*.8)-.5);a*=1.-.35*road*smoothstep(.018,.004,cr);
 a=mix(a,mix(vec3(.055,.095,.03),vec3(.15,.19,.06),fbm(p*.6)*.8+n3*.3),veg);
 float pd=smoothstep(.44,.60,fbm(p*.09+4.)*.72+n2*.16+road*.10)*(1.-veg);float w=uWet;float wetA=w*(1.-veg)*(.55+.45*pd);a*=1.-.52*wetA;ro=mix(ro,mix(.42,.05,pd),w*(1.-veg));
 vec2 rp=vec2(0.);if(uWet>.8){for(int i=0;i<2;i++){vec2 q=p*(1.1+float(i)*.7)+float(i)*7.;vec2 c=floor(q);vec2 o=h22(c+floor(uTime*1.7+h12(c)*9.));float t=fract(uTime*1.7+h12(c)*9.);vec2 d=fract(q)-.25-.5*o;float l=length(d);rp+=normalize(d+1e-4)*sin((l-t*.42)*48.)*smoothstep(.1,.0,abs(l-t*.42))*(1.-t);}}
 N=normalize(N+vec3((n3-.5)*.10*(1.-pd*w),0.,(n2-.5)*.10*(1.-pd*w))+vec3(rp.x,0.,rp.y)*.10*pd*w);
 if(wat>.5){a=vec3(.018,.040,.045);ro=.07;vec2 q=p*.12;float t=uTime*.35;N=normalize(vec3(vn(q*3.+t)-.5+.6*(vn(q*9.-t*1.7)-.5),5.,vn(q*3.+9.-t)-.5+.6*(vn(q*9.+t*1.4+4.)-.5)));}
 vec3 c=shade(vW,N,a,ro,0.,1.,vec3(0.));gl_FragColor=vec4(fogIt(c,vW),1.);}`;
export const groundMat = (alb, mask) => new THREE.ShaderMaterial({ uniforms: { ...U, uAlb: { value: alb }, uMask: { value: mask } }, vertexShader: 'varying vec3 vW;varying vec2 vT;void main(){vT=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GF });
// 나무
const TV = `attribute float aL;varying vec3 vW,vN;varying float vL;varying float vR;uniform float uTime;void main(){vec4 w=instanceMatrix*vec4(position,1.);vR=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);w.x+=sin(uTime*1.3+w.x*.3+w.y*.5)*.12*aL;vW=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vL=aL;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const treeMats = () => [new THREE.ShaderMaterial({ uniforms: U, vertexShader: TV, fragmentShader: `precision highp float;${LIGHT}varying vec3 vW,vN;varying float vL,vR;void main(){occlude(vW);vec3 N=normalize(vN);float n=vn3(vW*1.5),n2=vn3(vW*3.7);vec3 a=vec3(.16,.11,.07);if(vL>.5){if(n2<.24)discard;N=normalize(N+(vec3(n,n2,vn3(vW*1.5+7.))-.5)*1.5);vec3 g=vR<.62?mix(vec3(.05,.10,.025),vec3(.17,.25,.07),n):vR<.86?mix(vec3(.30,.20,.03),vec3(.55,.40,.07),n):mix(vec3(.22,.07,.03),vec3(.42,.16,.06),n);a=g*(.55+.7*n2);}vec3 c=shade(vW,N,a,.95,0.,.55+.45*N.y,vec3(0.));gl_FragColor=vec4(fogIt(c,vW),1.);}` }),
  new THREE.ShaderMaterial({ uniforms: U, vertexShader: TV, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' })];
