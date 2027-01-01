import * as T from 'three'

// Sky color approaches the biome fog at the horizon, even when viewed from a summit.
export function daylight(horizon) {
  const m = new T.ShaderMaterial({
    depthWrite: false,
    side: T.BackSide,
    uniforms: { overcast: { value: null }, haze: { value: horizon }, clock: { value: 0 } },
    vertexShader:
      'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `
    varying vec3 v; uniform sampler2D overcast;uniform vec3 haze; uniform float clock;
    float hash(vec2 p){return fract(sin(dot(p,vec2(114.7,311.1)))*43758.5453);}
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(v);
      vec2 p=d.xz/max(.10,d.y+.08)*1.9+clock*vec2(.009,-.006);
      float n=.53*noise(p)+.27*noise(2.3*p)+.135*noise(p*5.)+.065*noise(p*12.);
      float light=max(0.,dot(d,normalize(vec3(-21.,29.,-13.))));
      vec3 sky=mix(haze*1.29,haze*.58,max(0.,d.y));
      vec2 uv=vec2(.5+atan(d.z,d.x)*.159155,.5+asin(clamp(d.y,0.,1.))*.31831);
      vec3 clouds=texture2D(overcast,uv).rgb;
      float lum=dot(clouds,vec3(.25,.6,.15));
      sky=mix(sky,vec3(.69,.79,.87)*clamp(lum*1.6,.25,2.7),.73);
      sky+=.18*smoothstep(.32,.82,n);
      sky+=vec3(1.35,1.1,.73)*(pow(light,16.)*.45+pow(light,220.)*.48);
      gl_FragColor=vec4(mix(haze,sky,smoothstep(-.05,.55,d.y)),1.);
    }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(268, 36, 18), m)
  sky.renderOrder = -100
  sky.frustumCulled = false
  return sky
}
