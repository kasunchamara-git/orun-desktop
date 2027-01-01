import * as T from 'three'
import { Reflector } from '../vendor/Reflector.js'
import { rainForce, rainTime } from './assets.js'

// Only the two large level crossings use a live mirror. The sloping streams
// use the same current and bank shader with an overcast sky reflection.
export function monsoon(bridges = null) {
  const river = !!bridges
  return new T.ShaderMaterial({
    uniforms: {
      flowTime: rainTime,
      rain: rainForce,
      lake: { value: null },
      live: { value: 0 },
      mirrorMatrix: { value: new T.Matrix4() },
      bridges: { value: bridges || [0] },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 wp; varying float side; varying vec4 projection;
  uniform mat4 mirrorMatrix;
  void main(){
    wp=(modelMatrix*vec4(position,1.)).xyz;
    projection=mirrorMatrix*vec4(wp,1.);
    side=uv.y*2.-1.;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }`,
    fragmentShader: `varying vec3 wp;varying float side;varying vec4 projection;
  uniform float flowTime,rain,live,bridges[${bridges?.length || 1}];
  uniform sampler2D lake;
  float hash(vec2 p){vec3 x=fract(p.xyx*vec3(.1031,.103,.0973));x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  void main(){
    vec2 p=wp.xz; float t=flowTime;
    float edge=${river ? '17.5-abs(wp.z)' : '(1.-abs(side))*5.'};
    float foamDist=edge;
    ${river ? `for(int i=0;i<${bridges.length};i++)foamDist=min(foamDist,abs(abs(p.x-bridges[i])-3.6));` : ''}
    float gorge=1.-smoothstep(8.,10.,abs(wp.z-4690.));
    float rapids=gorge*exp(-.48*abs(p.x+12.8));
    vec2 eddy=p*vec2(1.64,4.71)-t*vec2(.92,.23);
    float a=noise(eddy), b=noise(eddy*2.18+vec2(-t,a));
    vec2 ripple=vec2(noise(eddy.yx+vec2(b,0.))-.5,.65*a+.35*b-.5)*(.18+.26*rapids);
    vec2 cell=p*2.1, f=fract(cell)-.5;
    float phase=fract(t*1.33+hash(floor(cell)));
    float ring=length(f)-phase*.46;
    ripple+=rain*f*sin(88.*ring)*exp(-22.*abs(ring))*.69*(1.-phase);
    vec3 n=normalize(vec3(ripple.x,1.,ripple.y));
    vec3 v=normalize(cameraPosition-wp);
    float fresnel=.16+.77*pow(1.-clamp(dot(v,n),0.,1.),3.);
    float shoal=exp(-max(edge,0.)*1.1);
    vec3 bed=mix(vec3(.006,.039,.037),vec3(.052,.104,.076),shoal);
    bed*=.75+.45*a;
    bed*=1.-.66*gorge*(1.-smoothstep(1.6,2.6,abs(p.x)));
    vec3 sky=vec3(.17,.226,.25)*(.68+a*.32);
    vec2 screen=projection.xy/max(.0001,projection.w)+ripple*.45;
    if(live>0. && projection.w>0.&&max(abs(screen.x-.5),abs(screen.y-.5))<.499)
     sky=mix(sky,min(vec3(2.8),texture2D(lake,screen).rgb),live);
    float froth=clamp(.98*exp(-abs(foamDist)*1.94)+rapids,0.,1.)*smoothstep(.41,.77,.55*a+.45*b);
    vec3 color=mix(bed,sky,fresnel)+vec3(.4,.49,.46)*froth;
    color+=vec3(.77,.7,.49)*pow(max(0.,dot(normalize(v+normalize(vec3(-13.,26.,-21.))),n)),120.);
    float farBank=smoothstep(24.,88.,distance(wp,cameraPosition));
    gl_FragColor=vec4(mix(color,vec3(.105,.176,.18),farBank),mix(.95,.65,shoal));
  }`,
  })
}

export class RiverMirror {
  constructor(world) {
    this.world = world
    this.probe = new Reflector(new T.PlaneGeometry(1, 1), {
      textureWidth: 576,
      textureHeight: 324,
      multisample: 0,
      clipBias: 0.001,
    })
    this.probe.rotation.x = -Math.PI / 2
    this.inverse = new T.Matrix4()
    this.frustum = new T.Frustum()
    this.bounds = new T.Box3()
  }
  update(display, pos) {
    const { cam, r, scene } = display,
      { m, water } = this.world
    const a = m.current,
      b = water.material
    a.uniforms.live.value = b.uniforms.live.value = 0
    const brook = Math.abs(pos.z - 4690) < 28 && Math.abs(pos.x) < 26
    if (
      (!brook && Math.abs(pos.z) > 30) ||
      display.cfg.wet < 2 ||
      !r.extensions.has('EXT_color_buffer_float')
    )
      return
    const y = brook ? 92.18 : 0
    if (cam.position.y < y + 0.16) return
    cam.updateMatrixWorld()
    this.frustum.setFromProjectionMatrix(
      this.inverse.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    )
    this.bounds.min.set(brook ? -14.8 : pos.x - 240, y - 0.04, brook ? 4683 : -17.5)
    this.bounds.max.set(brook ? 18.2 : pos.x + 240, y + 0.04, brook ? 4697 : 17.5)
    if (!this.frustum.intersectsBox(this.bounds)) return
    const probe = this.probe,
      u = (brook ? a : b).uniforms
    const diff = brook ? Math.max(Math.abs(pos.x), Math.abs(pos.z - 4690)) : Math.abs(pos.z)
    // Reproject the last reflection between samples. A teleport needs a fresh view immediately.
    const tick = performance.now()
    if (
      !this.last ||
      this.level !== y ||
      tick - this.last > 50 ||
      cam.position.distanceToSquared(this.where) > 1.2 ||
      cam.quaternion.angleTo(this.look) > 0.12
    ) {
      probe.position.y = y
      probe.updateMatrixWorld()
      a.visible = b.visible = false
      try {
        probe.onBeforeRender(r, scene, cam)
      } finally {
        a.visible = b.visible = true
      }
      this.last = tick
      this.level = y
      this.where = cam.position.clone()
      this.look = cam.quaternion.clone()
      u.lake.value = probe.getRenderTarget().texture
      u.mirrorMatrix.value
        .copy(probe.material.uniforms.textureMatrix.value)
        .multiply(this.inverse.copy(probe.matrixWorld).invert())
    }
    u.live.value = 1 - T.MathUtils.smoothstep(diff, 16, brook ? 26 : 30)
  }
  dispose() {
    this.probe.geometry.dispose()
    this.probe.dispose()
  }
}
