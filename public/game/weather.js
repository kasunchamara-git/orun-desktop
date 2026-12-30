import * as T from 'three'
import { rainTime, rainForce } from './assets.js'
export function river(bridges) {
  const material = new T.ShaderMaterial({
    uniforms: { clock: rainTime, rain: rainForce, bridges: { value: bridges } },
    vertexShader:
      'varying vec3 p; void main(){p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec3 p;uniform float clock,rain,bridges[${bridges.length}];
 void main(){
 vec2 q=p.xz;vec2 s=fract(q*2.)-.5;
 float drop=fract(clock*1.6+sin(dot(floor(q*2.),vec2(93.,7.)))*77.);
 float h=length(s)-drop*.48;
 vec2 ripple=sin(q*vec2(3.,14.)+clock*vec2(1.,2.))*.044+s*rain*exp(-abs(h)*29.)*sin(90.*h)*.54;
 vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
 vec3 v=normalize(cameraPosition-p);
 float edge=17.5-abs(p.z);
 for(int i=0;i<${bridges.length};i++)edge=min(edge,abs(abs(p.x-bridges[i])-3.6));
 float foam=exp(-max(edge,0.)*1.8)*(.48+.36*sin(q.x*17.+q.y*11.+clock*3.));
 vec3 c=mix(vec3(.005,.023,.027)+vec3(.03,.08,.07)*exp(-edge*.45),vec3(.21,.35,.43),pow(1.-max(dot(n,v),0.),4.));
 gl_FragColor=vec4(mix(c+.21*foam,vec3(.005,.01,.012),smoothstep(20.,87.,distance(cameraPosition,p))),1.);}`,
  })
  return material
}
export function mist() {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { clock: rainTime },
    vertexShader: `varying vec2 v;uniform float clock;void main(){v=uv;
 vec4 p=instanceMatrix[3];p.x+=sin(clock*.21+p.z)*3.;
 vec4 c=modelViewMatrix*p;
 c.xy+=position.xy*vec2(17.,2.8);gl_Position=projectionMatrix*c;}`,
    fragmentShader: `varying vec2 v;uniform float clock;
 void main(){float a=1.-smoothstep(.05,.5,length(v-.5));float d=1./gl_FragCoord.w;
 gl_FragColor=vec4(.17,.24,.28,a*.09*smoothstep(3.,12.,d)*(1.-smoothstep(36.,60.,d))*(.7+.3*sin(v.x*17.+clock)));}`,
  })
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(), m, 64)
  mesh.frustumCulled = false
  return mesh
}
