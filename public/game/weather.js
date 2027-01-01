import * as T from 'three'
import { rainTime } from './assets.js'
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
 gl_FragColor=vec4(.17,.24,.28,a*.096*smoothstep(7.,18.,d)*(1.-smoothstep(36.,60.,d))*(.7+.3*sin(v.x*17.+clock)));}`,
  })
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(), m, 64)
  mesh.frustumCulled = false
  return mesh
}
