import * as T from 'three'
import { clone } from '../vendor/utils/SkeletonUtils.js'
import { V, add, glow, detach, clamp } from './core.js'
import { weapons } from './weapon.js'
const blend = { blending: T.AdditiveBlending, transparent: true, depthWrite: false }
const magicGeo = new T.PlaneGeometry(2, 2)
const slash = `varying vec2 vUv; uniform vec3 color; uniform float age,kind;
void main(){
 vec2 p=(vUv-.5)*2.;float r=length(p);float a=atan(p.y,p.x);
 float cut=smoothstep(.53,.91,r)*(1.-smoothstep(.91,.986,r));
 float filaments=pow(abs(sin(9.*a+22.*r-5.*age)),11.)*smoothstep(.23,.94,r)*(1.-smoothstep(.9,1.,r));
 float mask=kind==0.?smoothstep(-.47,.38,p.y):1.;
 float rays=step(.52,cos(a*18.+age*4.))*smoothstep(.56,.91,r)*(1.-smoothstep(.84,.91,r));
 gl_FragColor=vec4(color*(cut*3.+filaments*1.5+rays*.7),mask*(1.-age));
}`
const streakVertex = `attribute float speed;uniform float clock;uniform vec3 follow;uniform float pixel;
varying float alpha;void main(){vec3 p=position;
p.y=mod(p.y-clock*speed,16.)-4.;p.x-=.21*p.y;p.z+=.041*p.y;
vec4 v=modelViewMatrix*vec4(follow+p,1.);gl_Position=projectionMatrix*v;
gl_PointSize=clamp(pixel*speed/max(1.,-v.z),3.,63.);alpha=.32*smoothstep(1.,4.,-v.z);}`
const streakFragment = `varying float alpha;void main(){
vec2 uv=gl_PointCoord-.5; float a=(1.-smoothstep(.009,.049,abs(uv.x-.21*uv.y)))*(1.-smoothstep(.16,.5,abs(uv.y)));
gl_FragColor=vec4(.63,.81,.94,a*alpha);}`
class Ribbon {
  constructor(scene) {
    this.points = []
    this.g = new T.BufferGeometry()
    this.pos = new T.BufferAttribute(new Float32Array(84), 3)
    this.g.setAttribute('position', this.pos)
    let idx = []
    for (let i = 0; i < 26; i += 2) idx.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
    this.g.setIndex(idx)
    this.g.setDrawRange(0, 0)
    this.obj = glow(
      add(scene, this.g, new T.MeshBasicMaterial({ ...blend, side: T.DoubleSide, opacity: 0.61 })),
    )
    this.obj.frustumCulled = false
  }
  step(hero, sword, on) {
    if (!on || !sword) {
      this.obj.visible = false
      this.points = []
      return
    }
    const w = weapons[hero.equipped]
    this.obj.visible = true
    this.obj.material.color.set(w.color).multiplyScalar(1.35 + hero.tier * 0.83)
    this.points.unshift([
      sword.localToWorld(V(0, 0, w.length - w.width * (6.4 + hero.tier))),
      sword.localToWorld(V(0, 0.05, w.length)),
    ])
    this.points.length = Math.min(14, this.points.length)
    this.points.forEach(([a, b], i) => {
      this.pos.setXYZ(i * 2, ...a)
      this.pos.setXYZ(i * 2 + 1, ...b)
    })
    this.pos.needsUpdate = true
    this.g.setDrawRange(0, (this.points.length - 1) * 6)
  }
}
export class Effects {
  constructor(scene, world) {
    this.scene = scene
    this.world = world
    this.ghosts = []
    this.impact = 0
    this.clock = 0
    this.light = new T.PointLight(0xff4a16, 0, 8)
    scene.add(this.light)
    this.ribbons = [new Ribbon(scene), new Ribbon(scene)]
    const rain = new T.BufferGeometry()
    const arr = Float32Array.from({ length: 5100 * 3 }, (_, i) =>
      i % 3 === 1 ? Math.random() * 16 : Math.random() * 36 - 18,
    )
    rain.setAttribute('position', new T.BufferAttribute(arr, 3))
    rain.setAttribute(
      'speed',
      new T.BufferAttribute(
        Float32Array.from({ length: 5100 }, () => 14 + Math.random() * 10),
        1,
      ),
    )
    this.rain = new T.Points(
      rain,
      new T.ShaderMaterial({
        ...blend,
        uniforms: { follow: { value: V() }, clock: { value: 0 }, pixel: { value: 7 } },
        vertexShader: streakVertex,
        fragmentShader: streakFragment,
      }),
    )
    this.rain.frustumCulled = false
    scene.add(this.rain)
    this.splash = new T.InstancedMesh(
      new T.RingGeometry(0.74, 1, 10),
      new T.MeshBasicMaterial({ ...blend, opacity: 0.26, side: T.DoubleSide, color: 0x9ae0eb }),
      164,
    )
    this.splash.frustumCulled = false
    scene.add(this.splash)
    this.drops = Array.from({ length: 164 }, () => ({ life: 0, p: V() }))
    const path = new T.BufferGeometry()
    path.setAttribute('position', new T.BufferAttribute(new Float32Array(90), 3))
    this.arc = glow(
      new T.Line(path, new T.LineBasicMaterial({ color: new T.Color(2.7, 0.82, 0.11), ...blend })),
    )
    this.arc.frustumCulled = false
    this.arc.visible = false
    scene.add(this.arc)
    this.tmp = new T.Object3D()
    this.sparks = new T.InstancedMesh(
      new T.OctahedronGeometry(1),
      new T.MeshBasicMaterial({ ...blend }),
      420,
    )
    scene.add(glow(this.sparks))
    this.sparks.frustumCulled = false
    this.sparks.count = 0
    this.bits = Array.from({ length: 420 }, () => ({ p: V(), v: V(), t: 0, color: new T.Color() }))
    this.slot = 0
    this.sigils = Array.from({ length: 22 }, () => {
      const m = new T.ShaderMaterial({
        ...blend,
        side: T.DoubleSide,
        uniforms: { age: { value: 0 }, kind: { value: 0 }, color: { value: new T.Color() } },
        vertexShader:
          'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: slash,
      })
      const obj = glow(add(scene, magicGeo, m))
      obj.visible = false
      return obj
    })
  }
  apply(s) {
    this.density = [0, 0.28, 0.6, 1][s.rain]
    this.rain.geometry.setDrawRange(0, Math.floor(5100 * this.density))
    this.splash.count = Math.floor(164 * this.density)
  }
  clear() {
    for (const x of this.ghosts) this.dropGhost(x)
    this.ghosts.length = 0
    for (const x of this.sigils) x.visible = false
    this.impact = this.light.intensity = this.sparks.count = 0
    for (const b of this.bits) b.t = 0
    for (const r of this.ribbons) r.points.length = 0
    for (const drop of this.drops) drop.life = 0
  }
  ghost(actor) {
    if (this.ghosts.length > 4) {
      this.dropGhost(this.ghosts.shift())
    }
    const g = clone(actor.body),
      material = new T.MeshBasicMaterial({ ...blend, color: 0x057784, opacity: 0.35, side: T.DoubleSide })
    g.traverse((o) => {
      if (o.isMesh) {
        o.material = material
        o.castShadow = false
        o.layers.set(0)
      }
    })
    const group = new T.Group()
    group.add(g)
    group.position.copy(actor.pos)
    group.rotation.y = actor.facing
    this.scene.add(group)
    this.ghosts.push({ group, material, t: 0.3 })
  }
  dropGhost(e) {
    e.material.dispose()
    detach(e.group)
  }
  burst(p, color = 0xff9522, amount = 20, power = 0.45) {
    this.impact = Math.max(this.impact, power)
    this.light.position.copy(p)
    this.light.position.y += 1.7
    this.light.color.set(color)
    this.light.intensity = power * 73
    for (let i = 0; i < Math.round(amount * this.density); i++) {
      const bit = this.bits[this.slot++ % 420]
      bit.p.copy(p)
      bit.p.y += 1
      bit.v.set(Math.random() - 0.5, Math.random() * 0.84 - 0.13, Math.random() - 0.5).multiplyScalar(9)
      bit.t = 0.12 + Math.random() * 0.38
      bit.color.set(color).multiplyScalar(Math.random() * 3 + 1)
    }
  }
  ring(p, color, r = 2, life = 0.42, heading = null) {
    const obj = this.sigils.find((o) => !o.visible) || this.sigils[0]
    obj.visible = true
    obj.position.copy(p)
    obj.position.y += heading === null ? 0.134 : 0.86
    obj.rotation.set(-Math.PI * 0.5, 0, heading ?? 0)
    obj.userData = { life, t: life, r }
    obj.material.uniforms.kind.value = heading === null ? 1 : 0
    obj.material.uniforms.color.value.set(color)
  }
  tick(dt, hero, active, infused = false) {
    // Local lightning forks follow the hand, including mid-combo weapon swaps.
    const arc = this.arc
    arc.visible = infused
    if (infused) {
      const weapon = hero.weapons[0],
        attribute = arc.geometry.attributes.position
      for (let i = 0; i < attribute.count; i++) {
        const t = i / (attribute.count - 1),
          p = weapon.localToWorld(
            V(
              Math.sin(this.clock * 71 + i * 4) * 0.031,
              0.058 + Math.cos(i * 54 + this.clock * 56) * 0.047,
              weapons[hero.equipped].length * t,
            ),
          )
        attribute.setXYZ(i, p.x, p.y, p.z)
      }
      attribute.needsUpdate = true
    }
    this.clock += dt
    this.ribbons.forEach((r, i) => r.step(hero, hero.weapons[i], active))
    const u = this.rain.material.uniforms
    u.clock.value = this.clock
    u.follow.value.copy(hero.pos)
    u.pixel.value = innerHeight * 0.008
    this.impact = Math.max(0, this.impact - dt * 3.8)
    this.light.intensity *= Math.exp(-dt * 12)
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const g = this.ghosts[i]
      g.t -= dt
      g.material.opacity = Math.max(g.t, 0) * 1.3
      if (g.t <= 0) {
        this.ghosts.splice(i, 1)
        this.dropGhost(g)
      }
    }
    for (const m of this.sigils)
      if (m.visible) {
        const a = m.userData
        a.t -= dt
        const age = 1 - a.t / a.life
        m.material.uniforms.age.value = age
        m.scale.setScalar(a.r * (0.23 + 0.77 * Math.sqrt(age)))
        if (age >= 1) m.visible = false
      }
    let count = 0
    const m = this.tmp
    for (const b of this.bits)
      if (b.t > 0) {
        b.t -= dt
        b.p.addScaledVector(b.v, dt)
        b.v.y -= 15 * dt
        m.position.copy(b.p)
        m.lookAt(b.p.clone().add(b.v))
        m.scale.set(0.015, 0.015, 0.138).multiplyScalar(clamp(b.t * 6, 0, 1))
        m.updateMatrix()
        this.sparks.setColorAt(count, b.color)
        this.sparks.setMatrixAt(count++, m.matrix)
      }
    this.sparks.count = count
    if (count) {
      this.sparks.instanceMatrix.needsUpdate = true
      this.sparks.instanceColor.needsUpdate = true
    }
    for (let i = 0; i < this.splash.count; i++) {
      const d = this.drops[i]
      d.life -= dt
      if (d.life <= 0) {
        const x = hero.pos.x + Math.random() * 20 - 10,
          z = hero.pos.z + Math.random() * 20 - 10
        d.life = 0.11 + Math.random() * 0.3
        d.p.set(x, this.world.height(x, z) + 0.037, z)
      }
      m.position.copy(d.p)
      m.rotation.set(-Math.PI / 2, 0, 0)
      m.scale.setScalar(0.014 + 0.21 * (0.42 - d.life))
      m.updateMatrix()
      this.splash.setMatrixAt(i, m.matrix)
    }
    this.splash.instanceMatrix.needsUpdate = true
  }
}
