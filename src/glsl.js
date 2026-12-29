// 모든 재질이 함께 쓰는 빛 계산. 해(그림자)·하늘·거리 불빛 지도·점광원·안개를 한곳에서 처리한다.
import * as THREE from 'three';
export const NPL = 6;
export const U = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0.5, 0.4, 0.3) }, uSunC: { value: new THREE.Vector3(1, 1, 1) },
  uSky: { value: null }, uAmb: { value: 1 }, uGlow: { value: null }, uGlowK: { value: 1 }, uNight: { value: 0 }, uWet: { value: 0 },
  uFogC: { value: new THREE.Vector3() }, uFog: { value: new THREE.Vector4(600, 2600, 0, 0) },
  uShadow: { value: null }, uShM: { value: new THREE.Matrix4() }, uShTexel: { value: 1 / 2048 }, uShK: { value: 1 },
  uPL: { value: Array.from({ length: NPL }, () => new THREE.Vector4(0, -999, 0, 1)) }, uPLc: { value: Array.from({ length: NPL }, () => new THREE.Vector3()) },
  uSigns: { value: null }, uCamP: { value: new THREE.Vector3() },
  uA0: { value: new THREE.Vector4(0, 20, 0, 0) }, uA1: { value: new THREE.Vector4(0, 20, 0, 0) }, uS0: { value: new THREE.Vector4(0, 0, 0, 0) }, uS1: { value: new THREE.Vector4(0, 0, 0, 0) }, uFoc: { value: 0 }, // 가림 비우기: 배우 위치(xyz)+반경
};
export const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
export const LIGHT = /* glsl */`
uniform float uTime,uAmb,uGlowK,uNight,uWet,uShTexel,uShK;uniform vec3 uSun,uSunC,uFogC,uCamP;uniform vec4 uFog;
uniform sampler2D uSky,uGlow;uniform highp sampler2DShadow uShadow;uniform mat4 uShM;uniform vec4 uPL[${NPL}];uniform vec3 uPLc[${NPL}];uniform vec4 uA0,uA1,uS0,uS1;uniform float uFoc;
${NOISE}
vec2 dirUV(vec3 d){return vec2(atan(d.z,d.x)*.1591549+.5,acos(clamp(d.y,-1.,1.))*.3183099);}
vec3 skyL(vec3 d,float l){return textureLod(uSky,dirUV(d),l).rgb;}
vec3 glowAt(vec2 p){return texture2D(uGlow,p/2048.).rgb;}
float shadowAt(vec3 p,vec3 n){
 vec4 q=uShM*vec4(p+n*.55,1.);vec3 c=q.xyz*.5+.5;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return 1.;
 float a=h12(gl_FragCoord.xy)*6.283;vec2 r=vec2(cos(a),sin(a))*uShTexel;float s=0.;
 s+=texture(uShadow,vec3(c.xy+r*1.5,c.z-.0004));s+=texture(uShadow,vec3(c.xy-r*1.5,c.z-.0004));r=vec2(-r.y,r.x);
 s+=texture(uShadow,vec3(c.xy+r*.8,c.z-.0004));s+=texture(uShadow,vec3(c.xy-r*.8,c.z-.0004));
 s*=.25;vec2 e=min(c.xy,1.-c.xy);return mix(1.,s,uShK*smoothstep(0.,.03,min(e.x,e.y)));}
vec3 shade(vec3 p,vec3 N,vec3 alb,float ro,float me,float ao,vec3 em){
 vec3 V=normalize(uCamP-p);float nv=max(dot(N,V),.03);vec3 F0=mix(vec3(.04),alb,me);vec3 dif=alb*(1.-me);
 float nl=max(dot(N,uSun),0.);float sh=nl>0.?shadowAt(p,N):0.;
 vec3 H=normalize(V+uSun);float nh=max(dot(N,H),0.),a=ro*ro,a2=a*a;float d=nh*nh*(a2-1.)+1.;float D=min(a2/(3.1416*d*d),40.);float vis=.25/mix(nl*nv,1.,.35+.4*a);
 vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);
 vec3 c=uSunC*nl*sh*(dif/3.1416*2.2+F*D*vis);
 float canyon=mix(.42,1.,smoothstep(-2.,46.,p.y));
 vec3 up=skyL(normalize(N+vec3(0,.35,0)),6.5);vec3 bn=uSunC*max(uSun.y,.05)*vec3(.17,.155,.14)*(.5-.5*N.y);
 c+=dif*(up*uAmb*(.62+.38*N.y)*canyon+bn)*ao;
 vec3 g=glowAt(p.xz+N.xz*5.)*uGlowK;float gy=exp(-max(p.y,0.)/15.);
 c+=dif*g*gy*(1.05-.35*N.y)*mix(.6,1.,ao);
 vec3 R=reflect(-V,N);vec3 Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
 vec3 rs=skyL(normalize(vec3(R.x,abs(R.y)+.02,R.z)),ro*7.);float dn=smoothstep(.05,-.35,R.y);
 float so=smoothstep(-.1,.5,R.y+p.y/70.);
 rs=mix(rs*mix(.35,1.,so),g*gy*1.4+skyL(vec3(0,1,0),7.)*.12,dn);c+=rs*Fr*ao*uAmb*1.25;
 for(int i=0;i<${NPL};i++){vec3 L=uPL[i].xyz-p;float d2=dot(L,L);float R2=uPL[i].w*uPL[i].w;if(d2>R2*9.)continue;float at=1./(1.+d2/R2*6.);at*=smoothstep(9.,2.,d2/R2);L*=inversesqrt(d2);float w=max(dot(N,L)*.8+.2,0.);vec3 h=normalize(L+V);c+=uPLc[i]*at*(dif*w+F0*pow(max(dot(N,h),0.),mix(80.,6.,ro))*2.);}
 return c+em;}
vec3 fogIt(vec3 c,vec3 p){float d=distance(p,uCamP);float f=smoothstep(uFog.x,uFog.y,d);f=1.-(1.-f)*(1.-f);f*=mix(1.,.55,smoothstep(0.,220.,p.y));
 vec3 g=glowAt(p.xz)*uGlowK*exp(-max(p.y,0.)/26.)*.10*uFog.z;c=mix(c,uFogC,f*.9)+g;
 if(uFoc>0.){float k=1.;if(uA0.w>0.)k=min(k,smoothstep(45.,210.,distance(p.xz,uA0.xz)));if(uA1.w>0.)k=min(k,smoothstep(45.,210.,distance(p.xz,uA1.xz)));k*=uFoc;float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(l)*vec3(.80,.88,1.12),k*.34)*(1.-k*.36);}
 // 떠 있는 몸 바로 아래의 그림자: 높이를 읽게 한다
 if(uS0.w>0.&&p.y<uS0.y)c*=1.-.72*smoothstep(1.,.35,distance(p.xz,uS0.xz)/uS0.w);if(uS1.w>0.&&p.y<uS1.y)c*=1.-.72*smoothstep(1.,.35,distance(p.xz,uS1.xz)/uS1.w);return c;}
// 카메라와 배우 사이를 가리는 건물은 점무늬로 비운다
float seeThru(vec3 p,vec4 A){if(A.w<=0.)return 1.;vec3 a=A.xyz,ab=uCamP-a;float t=dot(p-a,ab)/dot(ab,ab);if(t<.012)return 1.;vec3 q=a+ab*min(t,1.);float r=A.w*(1.+t*.5);float d=length((p-q)*vec3(1.,.8,1.));return smoothstep(r*.90,r*1.0,d);}
float gOcc=1.;
void occlude(vec3 p){if(p.y<11.)return;float k=min(seeThru(p,uA0),seeThru(p,uA1));k=min(k,smoothstep(110.,190.,distance(p,uCamP)));if(k<.999){if(k<.02)discard;float b=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
#ifdef A2C
gOcc=clamp(k+(b-.5)*.26,0.,1.);if(gOcc<.02)discard;
#else
if(k<.5+(b-.5)*.3)discard;
#endif
}}
`;
