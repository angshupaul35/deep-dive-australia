import * as T from 'three'
import { sites } from './data'
const rad = Math.PI / 180
const vert = `
varying vec2 loc;
varying vec3 normalEye;
void main(){
 loc=uv;
 normalEye=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const frag = `
varying vec2 loc;
varying vec3 normalEye;
uniform sampler2D earth, coast, heights, clouds;
uniform float seconds;
void main(){
 vec3 n=normalize(normalEye);
 vec3 sun=normalize(vec3(-.44,.66,.75));
 float daylight=clamp(.39+.84*dot(n,sun),.16,1.12);
 float water=smoothstep(.18,.88,texture2D(coast,loc).r);
 vec3 albedo=texture2D(earth,loc).rgb;
 vec2 stepSize=vec2(.0006,.0012);
 float mountains=texture2D(heights,loc-stepSize).r-texture2D(heights,loc+stepSize).r;
 vec3 land=albedo*vec3(1.45,1.27,1.08)+vec3(.011,.024,.008)+mountains*.12;
 vec3 ocean=albedo*vec3(.5,.96,1.06)+vec3(.003,.036,.084);
 ocean+=vec3(.012,.072,.105)*pow(max(0.,dot(n,normalize(sun+vec3(0.,0.,1.)))),14.);
 vec3 surface=mix(land,ocean,water);
 vec2 divisions=loc*vec2(24.,12.);
 vec2 line=abs(fract(divisions+.5)-.5)/max(fwidth(divisions),vec2(.0001));
 float grid=1.-smoothstep(.0,.85,min(line.x,line.y));
 surface+=grid*vec3(.017,.046,.064)*(.2+.8*water);
 vec2 skyUV=loc-vec2(seconds*.00042,0.);
 float mist=texture2D(clouds,skyUV).a;
 float shadow=texture2D(clouds,skyUV+vec2(-.0007,.0014)).a;
 surface=mix(surface*(1.-.19*shadow),vec3(.86,.94,1.),min(.96,mist*1.28)*(.48+.52*water));
 float limb=1.-clamp(n.z,0.,1.);
 vec3 colour=surface*daylight+vec3(.01,.055,.09)*limb;
 colour+=vec3(.12,.59,.88)*(pow(limb,4.)*.56+pow(limb,14.)*.64)*(.51+daylight*.57);
 gl_FragColor=vec4(colour,1.);
 #include <colorspace_fragment>
}`
export async function planet(
  index: number,
  root: T.Group,
  resources: T.Texture[],
) {
  const loader = new T.TextureLoader()
  const [earth, coast, heights, clouds] = await Promise.all(
    ['blue.jpg', 'ocean-mask.jpg', 'bump.png', 'clouds.png'].map(
      async (file) => {
        const tex = await loader.loadAsync('/planet/' + file)
        tex.wrapS = T.RepeatWrapping
        tex.anisotropy = 4
        resources.push(tex)
        return tex
      },
    ),
  )
  earth.colorSpace = T.SRGBColorSpace
  const seconds = { value: 0 }
  const surface = new T.Mesh(
    new T.SphereGeometry(1, 160, 96),
    new T.ShaderMaterial({
      uniforms: {
        earth: { value: earth },
        coast: { value: coast },
        heights: { value: heights },
        clouds: { value: clouds },
        seconds,
      },
      vertexShader: vert,
      fragmentShader: frag,
    }),
  )
  root.add(surface)
  const rim = new T.Mesh(
    new T.SphereGeometry(1.138, 128, 96),
    new T.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: `
 varying vec3 normalEye;
 void main(){
 float r=length(normalize(normalEye).xy)*1.138;
 float a=exp(-max(0.,r-1.)*33.)*(1.-smoothstep(1.08,1.138,r));
 gl_FragColor=vec4(.17,.68,1.,a*.58);
 }`,
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  root.add(rim)
  // A luminous arc at the latitude of the northern reef belt.
  const ring = new T.Group()
  for (const [width, alpha] of [
    [0.0031, 0.96],
    [0.008, 0.21],
    [0.021, 0.055],
  ]) {
    const arc = new T.Mesh(
      new T.TorusGeometry(1.004, width, 8, 256),
      new T.MeshBasicMaterial({
        color: 0x54edff,
        transparent: true,
        opacity: alpha,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    arc.rotation.x = Math.PI / 2
    ring.add(arc)
  }
  ring.position.y = -0.265
  root.add(ring)
  const points = sites.map((v, j) => {
    const active = j === index
    const s = new T.Sprite(
      new T.SpriteMaterial({ transparent: true, depthWrite: false }),
    )
    const cv = document.createElement('canvas')
    cv.width = cv.height = 128
    const c = cv.getContext('2d')
    const accent = active ? '#ffad54' : '#40f6ff'
    const glow = c.createRadialGradient(64, 64, 10, 64, 64, 54)
    glow.addColorStop(0, accent + 'c0')
    glow.addColorStop(0.6, accent + '55')
    glow.addColorStop(1, accent + '00')
    c.fillStyle = glow
    c.fillRect(0, 0, 128, 128)
    c.beginPath()
    c.arc(64, 64, 24, 0, Math.PI * 2)
    c.lineWidth = 5
    c.strokeStyle = active ? 'white' : accent
    c.stroke()
    c.beginPath()
    c.arc(64, 64, 15, 0, Math.PI * 2)
    c.fillStyle = '#ffffff'
    c.fill()
    const tex = new T.CanvasTexture(cv)
    tex.colorSpace = T.SRGBColorSpace
    resources.push(tex)
    s.material.map = tex
    s.position.setFromSphericalCoords(
      1.014,
      (90 - Number(v[2])) * rad,
      (Number(v[3]) + 90) * rad,
    )
    s.scale.setScalar(active ? 0.133 : 0.086)
    s.renderOrder = active ? 5 : 4
    root.add(s)
    return s
  })
  const beacons = new T.Vector3()
  function choose(x: number, y: number, camera: T.Camera, tolerance: number) {
    let closest = tolerance,
      result = -1
    points.forEach((point, k) => {
      point.getWorldPosition(beacons)
      if (beacons.z <= 0) return
      beacons.project(camera)
      let distance = Math.hypot(beacons.x - x, beacons.y - y)
      if (distance < closest) {
        result = k
        closest = distance
      }
    })
    return result
  }
  return {
    choose,
    animate: (t: number) => {
      seconds.value = t
      points[index].scale.setScalar(0.133 + 0.014 * Math.sin(t * 2.1))
    },
  }
}
