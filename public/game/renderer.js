import { daylight } from './daylight.js'
import { biome } from './biomes.js'
import * as T from 'three'
import { FXAAShader } from '../vendor/shaders/FXAAShader.js'
import { V } from './core.js'
const vs = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}'
const blurShader = `uniform sampler2D source,sceneDepth,glowDepth;uniform vec2 axis;
 vec3 sampleLight(vec2 uv){
   if(axis.x>0.&&texture2D(glowDepth,uv).x>texture2D(sceneDepth,uv).x+.00001)return vec3(0.);
   return texture2D(source,uv).rgb;
 }varying vec2 vUv;
 void main(){vec3 c=sampleLight(vUv)*.227;
 for(int i=1;i<=4;i++){float f=float(i);c+=(sampleLight(vUv+axis*f)+sampleLight(vUv-axis*f))*.195*exp(-.146*f*f);}
 gl_FragColor=vec4(c,1.);}`
const finalShader =
  FXAAShader.fragmentShader.split('void main()')[0] +
  `
uniform sampler2D glowTex;
uniform bool bloom,vignette,aa;
uniform float hit,pulse,clock,ink;
uniform sampler2D depth;
uniform vec2 lens;
uniform vec3 up, sunlight;
uniform float quality;
vec3 viewPosition(vec2 uv){
 float z=.064*315./max(.064,315.-texture2D(depth,uv).r*314.936);
 return vec3((uv*2.-1.)*lens*z,-z);
}
vec3 rainLight(vec3 col,vec2 uv){
 vec3 p=viewPosition(uv);
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 if(p.z < -48. || quality<.5)return col;
 // View-space horizon samples give contact shadows without a second geometry pass.
 float ao=0.;
 float spin=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.28;
 vec2 axis=vec2(cos(spin),sin(spin));
 for(int i=0;i<10;i++){
  axis=mat2(-.737,.675,-.675,-.737)*axis;
  float radius=.055+float(i)*.057;
  vec3 v=viewPosition(uv+axis*radius/(-2.*p.z*lens))-p;
  float l=length(v);
  ao+=max(dot(n,v)-.009,0.)/(l+.016)*(1.-smoothstep(.15,1.15,l));
 }
 col*=1.-clamp(ao*.205,0.,.57)*(1.-smoothstep(19.,48.,-p.z));
 // Short rays on upward-facing surfaces. Reject missed hits and sample edges.
 float face=dot(n,up);
 if(quality>1.5 && face>.91 && p.z>-24. && dot(up,p)<-.75){
  vec3 ray=reflect(normalize(p),n);
  float fres=pow(1.-max(0.,dot(n,-normalize(p))),3.);
  float stride=.16;
  for(int i=0;i<15;i++){
    vec3 q=p+ray*stride+up*.045;
    vec2 u=.5+q.xy/(-2.*q.z*lens);
    if(q.z>=-.1||min(u.x,u.y)<=.001||max(u.x,u.y)>=.999)break;
    float gap=viewPosition(u).z-q.z;
    if(gap>0.&&gap<stride*.225+.17){
      float fade=smoothstep(.0,.12,min(u.x,1.-u.x))*smoothstep(.0,.12,min(u.y,1.-u.y));
      vec3 reflected=texture2D(tDiffuse,u).rgb;
      col=mix(col,min(reflected,vec3(1.5)),fade*(.09+.31*fres)*smoothstep(.91,.996,face));
      break;
    }
    stride=stride*1.18+.084;
  }
 }
 return col;
}
void main(){
 vec2 uv=vUv;
 vec3 col=aa?ApplyFXAA(tDiffuse,resolution,uv).rgb:texture2D(tDiffuse,uv).rgb;
 col=rainLight(col,uv);
 // Integrate the sky visibility along the projected key light. The depth ramp
 // keeps foreground silhouettes crisp and fades beams as the camera turns.
 if(quality>.5 && sunlight.z<-.04){
   vec2 target=.5+sunlight.xy/(max(.12,-2.*sunlight.z)*lens);
   vec2 stepUv=normalize(target-uv+.00001)*.016;
   float t=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   float visible=0.;
   for(int i=0;i<18;i++){
      vec2 coord=uv+stepUv*(float(i)+t);
      if(any(greaterThan(abs(coord-.5),vec2(.5)))) break;
      visible+=smoothstep(19.,62.,-viewPosition(coord).z)*(1.-float(i)/19.);
   }
   col+=vec3(.95,1.,.88)*visible*.018*smoothstep(.04,.49,-sunlight.z)*smoothstep(1.,14.,-viewPosition(uv).z);
 }
 if(bloom)col+=.42*texture2D(glowTex,uv).rgb;
 if(hit>.001){
 vec2 d=(uv-.5)*hit*.024;
 col.r=mix(col.r,texture2D(tDiffuse,uv+d).r,.72);
 col.b=mix(col.b,texture2D(tDiffuse,uv-d).b,.72);}
 if(pulse>.01){
 vec3 zoom=vec3(0.);
 for(int i=1;i<6;i++)zoom+=texture2D(tDiffuse,uv+(.5-uv)*pulse*float(i)*.012).rgb;
 col=mix(col,zoom*.2,pulse*.58);
 }
 if(ink>0.)col=mix(col,vec3(dot(col,vec3(.3,.59,.11)))*vec3(.38,1.,1.15),.56*min(1.,ink*3.));
 float luma=dot(col,vec3(.2126,.7152,.0722));
 col=mix(vec3(luma),col,.87);
 col*=mix(vec3(.85,.947,1.01),vec3(1.08,1.015,.94),smoothstep(.01,.45,luma));
 col*=.98+.04*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+clock)*43758.5);
 if(vignette)col*=1.-.34*smoothstep(.14,.75,length(uv-.5));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const shader = (uniforms, fragmentShader) =>
  new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    vertexShader: vs,
    fragmentShader,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
  })
export class Renderer {
  constructor(canvas, sky) {
    const context = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    })
    if (!context) throw Error('This browser needs WebGL2 and graphics acceleration.')
    const r = (this.r = new T.WebGLRenderer({ canvas, context, alpha: false, antialias: false }))
    r.outputColorSpace = T.SRGBColorSpace
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.type = T.PCFSoftShadowMap
    this.scene = new T.Scene()
    this.cam = new T.PerspectiveCamera(57, 1, 0.064, 315)
    const scene = this.scene
    scene.background = new T.Color(0x758585)
    scene.fog = new T.FogExp2(0x758585, 0.024)
    scene.environment = sky
    scene.environmentIntensity = 0.31
    this.sky = daylight(scene.fog.color)
    scene.add(this.sky)
    const sun = (this.sun = new T.DirectionalLight(0xffeed4, 3.36))
    sun.shadow.bias = -0.00034
    sun.shadow.normalBias = 0.032
    sun.shadow.radius = 2
    Object.assign(sun.shadow.camera, { top: 21, bottom: -21, left: -21, right: 21, near: 1, far: 88 })
    sun.shadow.camera.updateProjectionMatrix()
    scene.add(sun, sun.target, new T.HemisphereLight(0xd7eeff, 0x738569, 0.59))
    this.rim = new T.PointLight(0x9dd6fc, 3.9, 6, 1.8)
    scene.add(this.rim)
    const hdr = r.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType
    const rt = (depthBuffer = false) => new T.WebGLRenderTarget(1, 1, { type: hdr, depthBuffer })
    this.base = rt(true)
    this.bright = rt(true)
    this.base.depthTexture = new T.DepthTexture(1, 1)
    this.bright.depthTexture = new T.DepthTexture(1, 1)
    this.x = rt()
    this.y = rt()
    this.screen = new T.Scene()
    this.ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.copy = shader(
      {
        sceneDepth: this.base.depthTexture,
        glowDepth: this.bright.depthTexture,
        source: null,
        axis: new T.Vector2(),
      },
      blurShader,
    )
    this.mix = shader(
      {
        tDiffuse: this.base.texture,
        depth: this.base.depthTexture,
        lens: new T.Vector2(),
        up: V(),
        sunlight: V(),
        quality: 1,
        glowTex: this.y.texture,
        hit: 0,
        pulse: 0,
        clock: 0,
        ink: 0,
        resolution: new T.Vector2(),
        bloom: true,
        vignette: true,
        aa: true,
      },
      finalShader,
    )
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mix)
    this.quad.frustumCulled = false
    this.screen.add(this.quad)
    this.black = new T.Color(0)
    this.totalCalls = 0
    this.resize = () => this.apply(this.cfg)
    window.addEventListener('resize', this.resize)
  }
  apply(s) {
    this.cfg = s
    const w = Math.max(2, Math.floor((innerWidth * s.scale) / 100)),
      h = Math.max(2, Math.floor((innerHeight * s.scale) / 100))
    const { r, sun } = this
    if (r.domElement.width !== w || r.domElement.height !== h) r.setSize(w, h, false)
    this.cam.aspect = w / h
    this.cam.updateProjectionMatrix()
    r.toneMappingExposure = s.exposure / 100
    this.base.setSize(w, h)
    this.bright.setSize(w, h)
    this.x.setSize(Math.ceil(w * 0.33), Math.ceil(h * 0.33))
    this.y.setSize(this.x.width, this.x.height)
    const un = this.mix.uniforms
    un.quality.value = s.wet
    un.resolution.value.set(1 / w, 1 / h)
    for (const k of ['bloom', 'vignette', 'aa']) un[k].value = s[k]
    this.scene.fog.density = s.fog === 1 ? 0.0124 : 0.0103
    sun.castShadow = r.shadowMap.enabled = s.shadows > 0
    if (s.shadows && sun.shadow.mapSize.x !== s.shadows) {
      sun.shadow.map?.dispose()
      sun.shadow.map = null
      sun.shadow.mapSize.setScalar(s.shadows)
    }
  }
  render(p, hit, pulse = 0, ink = 0) {
    if (!this.interior) {
      const area = this.districtFog || biome(p.z)
      this.scene.background.lerp(new T.Color(area.fog), this.lastArea === area.id ? 0.07 : 0.46)
      this.lastArea = area.id
      this.scene.fog.color.copy(this.scene.background)
      this.scene.fog.density += (area.density * (this.cfg.fog ? 1 : 0.81) - this.scene.fog.density) * 0.055
    }
    this.mix.uniforms.pulse.value = pulse
    this.mix.uniforms.clock.value = performance.now() * 0.001
    this.mix.uniforms.ink.value = ink
    const { r, cam, sun, copy, quad } = this
    const scene = this.interior || this.scene
    sun.position.copy(p).add(V(-21, 29, -13))
    sun.target.position.copy(p)
    this.rim.position.copy(p).add(V(-1, 2.54, 1.14))
    this.sky.position.copy(cam.position)
    this.sky.material.uniforms.clock.value = this.mix.uniforms.clock.value
    r.setRenderTarget(this.base)
    r.render(scene, cam)
    this.totalCalls = r.info.render.calls
    this.triangles = r.info.render.triangles
    if (this.cfg.bloom) {
      const bg = scene.background
      scene.background = this.black
      cam.layers.set(1)
      r.shadowMap.autoUpdate = false
      r.setRenderTarget(this.bright)
      r.render(scene, cam)
      scene.background = bg
      cam.layers.set(0)
      r.shadowMap.autoUpdate = true
      quad.material = copy
      for (const horizontal of [true, false]) {
        copy.uniforms.source.value = (horizontal ? this.bright : this.x).texture
        copy.uniforms.axis.value.set(
          horizontal ? 1.35 / this.x.width : 0,
          horizontal ? 0 : 1.35 / this.x.height,
        )
        r.setRenderTarget(horizontal ? this.x : this.y)
        r.render(this.screen, this.ortho)
      }
    }
    const m = cam.projectionMatrix.elements
    this.mix.uniforms.lens.value.set(1 / m[0], 1 / m[5])
    this.mix.uniforms.sunlight.value.subVectors(sun.position, p).transformDirection(cam.matrixWorldInverse)
    this.mix.uniforms.up.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse)
    quad.material = this.mix
    this.mix.uniforms.hit.value = this.cfg.chroma ? hit : 0
    r.setRenderTarget(null)
    r.render(this.screen, this.ortho)
  }
  dispose() {
    window.removeEventListener('resize', this.resize)
    for (const o of [
      this.x,
      this.y,
      this.base,
      this.bright,
      this.mix,
      this.copy,
      this.quad.geometry,
      this.sun.shadow,
      this.r,
    ])
      o.dispose()
  }
}
