import * as T from 'three'
// Each anatomical station specifies a longitudinal pixel, two silhouette edges,
// half thickness and (optionally) the centre's distance from the sagittal plane.
// UVs refer to the unmodified reference photographs. Depth and hidden surfaces
// are artist estimates. Symmetrical appendages share the same reference patch.
type Row = number[]
const pi = Math.PI
function sample(rows: Row[], u: number) {
  const k = u * (rows.length - 1),
    i = Math.min(rows.length - 2, Math.floor(k)),
    t = k - i
  return rows[i].map((_, j) => {
    const a = rows[Math.max(i - 1, 0)][j] || 0,
      b = rows[i][j] || 0,
      c = rows[i + 1][j] || 0,
      d = rows[Math.min(i + 2, rows.length - 1)][j] || 0
    return (
      b +
      0.5 *
        t *
        (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
    )
  })
}
const vs = `
varying vec2 tex;
varying vec3 normalV;
varying vec3 local;
varying vec3 axes;
uniform float time;
uniform int kind;
attribute vec3 joint;
void main(){
 vec3 p=position;
 local=position;
 axes=normal;
 tex=uv;
 float a=joint.x,b=joint.y,c=joint.z;
 float u=smoothstep(-.55,1.04,p.x);
 if(kind==0){
   p.y+=a*.17*sin(time*1.55-b*1.4);
   p.z+=a*c*.045*cos(time*1.55-b*1.4);
 }else if(kind==1){
   p.y+=a*.142*sin(time*1.8-b*2.1);
   p.z+=a*.225*cos(time*1.8-b*2.1);
 }else if(kind==6){
   float phase=1.95*time;
   p.x+=.038*a*sin(phase-4.*b+c);
   p.z+=.053*a*cos(phase-3.*b+c);
   p.x+=(p.x-.225)*.052*(1.-a)*cos(phase);
   p.y+=.025*(1.-a)*sin(phase);
 }else if(kind==7){
   p.y+=a*.062*sin(time*1.86-5.*b+c);
   p.z+=a*.087*cos(time*1.35-3.*b+c);
   p.x+=a*.023*sin(time*1.4-4.*b+c);
 }else{
   float wave=time*((kind==4||kind==8)?3.95:2.45)-p.x*3.2;
   if(kind==5){p.y+=u*u*.142*sin(wave);}
   else{p.z+=u*u*.185*sin(wave);}
   p.z+=a*c*.048*sin(time*2.96-1.5*b);
 }
 normalV=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fs = `
varying vec2 tex;
varying vec3 normalV;
varying vec3 local;
varying vec3 axes;
uniform float time;
uniform sampler2D skin;
uniform sampler2D opposite;
uniform sampler2D underside;
uniform vec3 base;
uniform int kind;
void main(){
 vec4 s=texture2D(skin,tex);
 // Follow the nearby skin colour where a rounded edge extends beyond the photograph.
 if(s.a<.55){
 vec4 best=s;
 for(int i=1;i<=6;i++){
 float r=float(i)*.006;
 vec4 right=texture2D(skin,tex+vec2(r,0.));
 vec4 left=texture2D(skin,tex-vec2(r,0.));
 vec4 top=texture2D(skin,tex+vec2(0.,r));
 vec4 bottom=texture2D(skin,tex-vec2(0.,r));
 if(right.a>best.a)best=right;
 if(left.a>best.a)best=left;
 if(top.a>best.a)best=top;
 if(bottom.a>best.a)best=bottom;
 if(best.a>.87)break;
 }
 s=best;
 }
 vec3 col=mix(base,s.rgb,smoothstep(.12,.75,s.a));
 // Blend in a second pair of texture projections at grazing angles.
 // A small area of the mantle provides continuous detail around the arms.
 if(kind==7){
 vec3 slope=abs(normalize(axes));
 vec3 repeats=1.-abs(fract(local*2.5)*2.-1.);
 vec2 corner=vec2(.675,.768);
 vec2 extent=vec2(.102,.086);
 vec3 fromX=texture2D(skin,corner+extent*repeats.zy).rgb;
 vec3 fromY=texture2D(skin,corner+extent*repeats.xz).rgb;
 vec3 other=mix(fromY,fromX,smoothstep(.2,.8,slope.x));
 col=mix(col,other,(1.-smoothstep(.08,.58,slope.z))*.92);
 }
 // Secondary images are registered to the local model, independent of camera position.
 if(kind==0){
   vec4 farSide=texture2D(opposite,vec2(1.-tex.x,tex.y));
   col=mix(col,farSide.rgb,farSide.a*smoothstep(.0,.13,-local.z));
   vec2 bellyUV=vec2(.5+.45*local.z,.52-.48*local.x);
   vec4 belly=texture2D(underside,bellyUV);
   float ventral=smoothstep(.02,.19,.16-local.y)*smoothstep(.05,.34,local.x+.63);
   col=mix(col,belly.rgb,belly.a*ventral*.86);
 }
 if(kind==1){
   vec4 right=texture2D(opposite,vec2(1.-tex.x,tex.y));
   col=mix(col,right.rgb,right.a*smoothstep(-.22,.3,local.x));
   vec4 below=texture2D(underside,vec2(.5+.46*local.x+.17*local.y,.52-.28*local.x+.71*local.y));
   vec3 pale=mix(vec3(.34,.51,.59),below.rgb,below.a);
   col=mix(col,pale,1.-smoothstep(-.24,.18,axes.z));
 }
 if(kind==7){
   vec4 suckers=texture2D(underside,vec2(tex.x,.025+.95*tex.y));
   col=mix(col,suckers.rgb,suckers.a*smoothstep(.04,.58,axes.z));
 }
 vec3 n=normalize(normalV);
 if(n.z<0.) n=-n;
 vec3 key=normalize(vec3(-.34,.82,.69));
 float m=max(0.,dot(n,key));
 float rim=pow(1.-max(0.,n.z),3.);
 float shine=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),45.);
 float pool=sin(local.x*8.+time*.61+sin(local.z*13.-time*.51))+sin(local.z*11.+local.y*9.+time*.75);
 float light=pow(max(0.,pool*.5),6.)*max(n.y,.0);
 col*=.74+.42*m;
 col+=vec3(.04,.085,.103)*rim+vec3(.87,.99,1.)*(shine*.038+light*.065);
 if(kind==6)col+=vec3(.048,.022,.012);
 gl_FragColor=vec4(col,kind==6?.75+.22*rim:1.);
 #include <colorspace_fragment>
}`
export function animal(
  root: T.Group,
  skin: T.Texture,
  n: number,
  photos: T.Texture[],
) {
  const { width: w, height: h } = skin.image as HTMLImageElement,
    scale = 2 / Math.max(w, h),
    time = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: {
      skin: { value: skin },
      opposite: { value: photos[n === 0 ? 2 : 1] || skin },
      underside: { value: photos[n === 1 ? 2 : 1] || skin },
      time,
      kind: { value: n },
      base: {
        value: new T.Color(
          [
            0x786840, 0x193755, 0x25486b, 0x778087, 0xd57319, 0x697e91,
            0xec9d92, 0xb34428, 0xf9b737,
          ][n],
        ),
      },
    },
    vertexShader: vs,
    fragmentShader: fs,
    side: T.DoubleSide,
    transparent: n === 6,
  })
  // Continuous elliptical cross sections with smoothed normals around each ring.
  function surface(
    length: number,
    sides: number,
    fn: (u: number, a: number) => number[],
  ) {
    const verts = [],
      uv = [],
      inds = [],
      joints = []
    for (let i = 0; i <= length; i++)
      for (let j = 0; j < sides; j++) {
        const [x, y, z, tx, ty, weight = 0, phase = 0, hand = 0] = fn(
          i / length,
          (2 * pi * j) / sides,
        )
        verts.push((x - w / 2) * scale, (h / 2 - y) * scale, z * scale)
        uv.push(tx / w, 1 - ty / h)
        joints.push(weight, phase, hand)
        if (i === length) continue
        const k = i * sides + j,
          l = i * sides + ((j + 1) % sides)
        inds.push(k, l, k + sides, l, l + sides, k + sides)
      }
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setAttribute('joint', new T.Float32BufferAttribute(joints, 3))
    geo.setIndex(inds)
    geo.computeVertexNormals()
    root.add(new T.Mesh(geo, material))
  }
  function loft(
    rows: Row[],
    vertical = false,
    mirror = 1,
    motion = 0,
    shift = 0,
  ) {
    const data = rows.map(([i, a, b, d, z = 0]) => [i, a, b, d, z])
    surface(Math.max(32, data.length * 6), 48, (u, v) => {
      const [p, l, r, d, z] = sample(data, u)
      const cap = Math.min(1, Math.sqrt(Math.min(u, 1 - u) * data.length * 6))
      const q = (l + r) / 2 + (r - l) * 0.5 * Math.cos(v) * cap
      let x = vertical ? q : p,
        y = vertical ? p : q,
        depth = (z + Math.max(1, d) * Math.sin(v) * cap) * mirror
      return [x + shift * u, y, depth, x, y, motion * u * u, u, mirror]
    })
  }
  function pair(rows: Row[], vertical = true, amount = 1, shift = 0) {
    loft(rows, vertical, 1, amount)
    loft(rows, vertical, -1, amount, shift)
  }
  // Bent tapered tubes follow a spline through the original arm, horn and tail landmarks.
  function limb(rows: Row[], phase: number, amp = 1) {
    const data = rows.map(([x, y, z, r, thick = r]) => [x, y, z, r, thick])
    surface(rows.length * 9, 24, (u, v) => {
      const [x, y, z, r, thick] = sample(data, u)
      const a = sample(data, Math.max(0, u - 0.002)),
        b = sample(data, Math.min(1, u + 0.002))
      const t = Math.atan2(b[1] - a[1], b[0] - a[0])
      const f = Math.min(1, Math.sqrt(Math.min(u, 1 - u) * 80)),
        radius = Math.max(0, r) * Math.cos(v) * f
      const xx = x - Math.sin(t) * radius,
        yy = y + Math.cos(t) * radius
      return [
        xx,
        yy,
        z + thick * Math.sin(v) * f,
        xx,
        yy,
        amp * u * u,
        u,
        phase,
      ]
    })
  }
  if (n === 0) {
    // Green turtle. Elevated carapace, neck, head, two pairs of paddle-shaped flippers.
    loft([
      [364, 209, 310, 25],
      [472, 121, 440, 190],
      [609, 51, 512, 324],
      [787, 19, 554, 409],
      [962, 16, 541, 437],
      [1142, 65, 519, 380],
      [1315, 163, 467, 292],
      [1433, 270, 421, 183],
      [1488, 353, 374, 14],
    ])
    loft([
      [23, 177, 196, 3],
      [43, 108, 229, 74],
      [116, 66, 290, 130],
      [227, 46, 331, 155],
      [338, 65, 349, 143],
      [418, 119, 369, 145],
      [516, 205, 440, 171],
      [642, 289, 458, 115],
    ])
    pair(
      [
        [305, 706, 807, 60, 211],
        [339, 721, 802, 62, 261],
        [398, 685, 935, 90, 315],
        [483, 689, 1054, 113, 405],
        [585, 760, 1141, 99, 515],
        [692, 874, 1248, 80, 605],
        [806, 1023, 1364, 58, 670],
        [885, 1164, 1418, 35, 704],
        [929, 1307, 1382, 10, 718],
      ],
      true,
      0.9,
      -160,
    )

    pair(
      [
        [1300, 414, 439, 56, 154],
        [1432, 387, 518, 84, 220],
        [1559, 424, 558, 52, 302],
        [1646, 502, 584, 27, 358],
        [1661, 539, 556, 7, 377],
      ],
      false,
      0.28,
      -38,
    )
  } else if (n === 1) {
    // Continuous disc. Sweep from left to right along the span and
    // interpolate the two edges of the dorsal image independently.
    const stations = [
      [0, 107, 235, 119, 142, 10, 17, 191],
      [0.12, 129, 385, 168, 247, 56, 61, 124],
      [0.34, 247, 556, 303, 315, 106, 134, 43],
      [0.55, 413, 755, 544, 395, 196, 215, 7],
      [0.72, 560, 826, 861, 422, 242, 249, 0],
      [0.86, 749, 790, 1029, 541, 186, 207, 21],
      [0.95, 1024, 745, 1261, 556, 117, 131, 82],
      [0.99, 1313, 655, 1419, 489, 59, 70, 145],
      [1, 1494, 453, 1499, 434, 8, 12, 190],
    ]
    surface(124, 54, (u, v) => {
      const [, fx, fy, bx, by, front, back, rise] = sample(stations, u)
      const span = 2 * u - 1,
        t = 0.5 + 0.5 * Math.cos(v)
      const chord = t * (front + back) - front
      const x = 728 + 714 * span + 0.37 * chord
      const y = 559 + 158 * span - 0.82 * chord - 0.69 * rise
      const thick =
        (13 + 96 * Math.exp(-span * span * 14)) *
        Math.sqrt(Math.max(0, 1 - span * span))
      const z = 0.39 * chord + rise + thick * Math.sin(v)
      const a = Math.max(0, (Math.abs(span) - 0.18) / 0.82)
      return [x, y, z, fx + (bx - fx) * t, fy + (by - fy) * t, a * a, a, 0]
    })
    // Articulated cephalic fins and a fine trailing tail.
    for (const sign of [-1, 1]) {
      const x = 656 + sign * 154,
        y = 699 + sign * 37
      limb(
        [
          [x + 25, y - 60, -38, 41],
          [x, y - 8, -65, 70],
          [x + sign * 15 - 27, y + 60, -96, 46],
          [x - sign * 23 - 49, y + 122, -88, 27],
          [x - sign * 80 - 52, y + 145, -63, 5],
        ],
        0,
        0.12,
      )
    }
    limb(
      [
        [775, 420, 72, 32],
        [805, 386, 84, 26],
        [865, 287, 132, 12],
        [955, 207, 158, 7],
        [1115, 98, 206, 1],
      ],
      0,
      0.11,
    )
    loft([
      [731, 355, 407, 30, 109],
      [799, 306, 393, 45, 121],
      [842, 311, 379, 14, 122],
    ])
    // The disc and the swept tubes have opposite vertex winding.
    for (const part of root.children.slice(1) as T.Mesh[]) {
      const normal = part.geometry.getAttribute('normal')
      for (let j = 0; j < normal.count; j++)
        normal.setXYZ(j, -normal.getX(j), -normal.getY(j), -normal.getZ(j))
    }
  } else if (n === 2 || n === 3) {
    const whale = n === 2
    loft(
      whale
        ? [
            [23, 520, 540, 18],
            [74, 469, 614, 159],
            [215, 401, 687, 239],
            [424, 324, 736, 269],
            [609, 254, 731, 265],
            [822, 218, 679, 228],
            [1056, 222, 591, 178],
            [1230, 272, 508, 145],
            [1448, 348, 449, 79],
            [1554, 365, 417, 48],
            [1609, 377, 404, 14],
          ]
        : [
            [33, 516, 528, 8],
            [95, 470, 572, 64],
            [213, 417, 605, 103],
            [367, 363, 681, 165],
            [526, 314, 696, 206],
            [727, 280, 704, 222],
            [879, 274, 687, 210],
            [1078, 325, 650, 176],
            [1244, 382, 577, 103],
            [1382, 420, 556, 78],
            [1490, 468, 527, 41],
            [1553, 485, 509, 16],
          ],
    )
    if (!whale)
      loft([
        [208, 638, 646, 12],
        [256, 624, 663, 64],
        [407, 608, 681, 139],
        [539, 570, 684, 116],
        [635, 608, 644, 40],
      ])
    loft(
      whale
        ? [
            [83, 1171, 1199, 4],
            [127, 1114, 1229, 14],
            [219, 1026, 1233, 29],
            [276, 974, 1253, 46],
          ]
        : [
            [69, 1014, 1036, 5],
            [122, 946, 1043, 14],
            [195, 889, 1038, 25],
            [265, 830, 1058, 41],
            [322, 788, 1096, 48],
          ],
      true,
    )
    loft(
      whale
        ? [
            [274, 1382, 1404, 4],
            [336, 1295, 1435, 21],
            [380, 1292, 1432, 24],
          ]
        : [
            [352, 1387, 1401, 5],
            [404, 1313, 1412, 25],
            [452, 1321, 1449, 24],
          ],
      true,
    )
    loft(
      whale
        ? [
            [99, 1738, 1751, 2],
            [187, 1661, 1698, 10],
            [272, 1577, 1654, 19],
            [359, 1480, 1623, 32],
            [402, 1514, 1618, 43],
            [504, 1555, 1632, 22],
            [616, 1644, 1656, 3],
          ]
        : [
            [214, 1731, 1744, 3],
            [291, 1648, 1701, 12],
            [376, 1556, 1653, 21],
            [478, 1460, 1597, 41],
            [538, 1492, 1593, 34],
            [625, 1561, 1625, 17],
            [690, 1636, 1648, 3],
          ],
      true,
    )
    pair(
      whale
        ? [
            [505, 863, 978, 56, 110],
            [570, 888, 955, 43, 171],
            [624, 880, 1067, 66, 233],
            [721, 1033, 1214, 53, 376],
            [806, 1187, 1327, 29, 466],
            [839, 1272, 1311, 5, 503],
          ]
        : [
            [538, 780, 869, 42, 126],
            [587, 810, 874, 35, 168],
            [623, 796, 930, 49, 217],
            [681, 931, 1064, 42, 301],
            [768, 1132, 1228, 28, 411],
            [812, 1273, 1283, 4, 448],
          ],
      true,
      0.6,
      -290,
    )
    pair(
      whale
        ? [
            [512, 1112, 1211, 21, 48],
            [550, 1161, 1259, 16, 77],
            [570, 1231, 1276, 6, 99],
          ]
        : [
            [577, 1163, 1293, 22, 50],
            [623, 1209, 1320, 23, 101],
            [647, 1314, 1342, 3, 146],
          ],
      true,
      0.15,
      -88,
    )
    if (!whale)
      loft(
        [
          [536, 1325, 1416, 26],
          [610, 1391, 1419, 9],
        ],
        true,
      )
  } else if (n === 4 || n === 8) {
    const clown = n === 4
    loft(
      clown
        ? [
            [86, 481, 536, 10],
            [129, 421, 585, 77],
            [237, 321, 661, 148],
            [392, 217, 728, 204],
            [550, 159, 758, 214],
            [729, 187, 747, 187],
            [871, 175, 727, 155],
            [1043, 287, 671, 107],
            [1179, 398, 601, 61],
            [1278, 415, 596, 39],
          ]
        : [
            [27, 671, 699, 4],
            [84, 661, 712, 27],
            [223, 628, 731, 45],
            [327, 501, 782, 78],
            [489, 283, 871, 109],
            [680, 158, 878, 135],
            [824, 117, 872, 140],
            [988, 101, 836, 109],
            [1090, 367, 752, 83],
            [1150, 484, 637, 50],
            [1241, 498, 604, 30],
          ],
    )
    loft(
      clown
        ? [
            [1192, 417, 589, 35],
            [1284, 375, 636, 24],
            [1439, 301, 697, 24],
            [1521, 317, 664, 14],
            [1570, 383, 596, 11],
            [1587, 470, 509, 3],
          ]
        : [
            [1209, 495, 598, 26],
            [1272, 461, 642, 16],
            [1361, 369, 730, 14],
            [1386, 396, 714, 13],
            [1417, 493, 609, 6],
          ],
    )
    loft(
      clown
        ? [
            [30, 675, 745, 3],
            [72, 602, 794, 10],
            [143, 541, 835, 21],
            [219, 489, 874, 34],
          ]
        : [
            [51, 932, 1075, 3],
            [97, 819, 1196, 12],
            [193, 684, 1262, 19],
            [307, 952, 1255, 24],
            [436, 1040, 1190, 23],
            [492, 1091, 1165, 18],
          ],
      true,
    )
    if (clown)
      loft(
        [
          [141, 1033, 1107, 6],
          [202, 896, 1180, 19],
          [308, 986, 1234, 26],
          [382, 1114, 1188, 18],
        ],
        true,
      )
    loft(
      clown
        ? [
            [614, 935, 1121, 40],
            [716, 871, 1185, 26],
            [768, 956, 1142, 18],
            [792, 1007, 1081, 9],
          ]
        : [
            [609, 1039, 1151, 19],
            [733, 996, 1241, 26],
            [860, 836, 1254, 29],
            [946, 927, 1191, 13],
            [977, 1038, 1124, 4],
          ],
      true,
    )
    pair(
      clown
        ? [
            [714, 478, 608, 50, 34],
            [794, 465, 708, 25, 65],
            [878, 606, 742, 15, 87],
            [910, 696, 709, 3, 93],
          ]
        : [
            [861, 594, 739, 29, 28],
            [958, 622, 810, 17, 51],
            [1061, 738, 885, 6, 87],
          ],
      true,
      0.36,
      -75,
    )
    pair(
      clown
        ? [
            [538, 527, 586, 37, 155],
            [553, 537, 604, 23, 190],
            [637, 497, 675, 21, 235],
            [743, 439, 695, 25, 270],
            [821, 482, 631, 16, 292],
            [844, 520, 573, 4, 304],
          ]
        : [
            [604, 646, 702, 35, 101],
            [631, 650, 709, 20, 126],
            [719, 583, 783, 16, 148],
            [806, 534, 768, 14, 183],
            [910, 525, 741, 9, 198],
            [987, 577, 692, 5, 205],
          ],
      false,
      1,
    )
  } else if (n === 5) {
    loft([
      [29, 672, 696, 6],
      [77, 623, 723, 54],
      [145, 575, 724, 78],
      [238, 442, 708, 117],
      [417, 391, 727, 170],
      [623, 322, 745, 214],
      [841, 314, 701, 194],
      [1005, 343, 600, 134],
      [1152, 329, 466, 98],
      [1266, 288, 347, 44],
      [1311, 293, 309, 4],
    ])
    loft(
      [
        [146, 854, 883, 4],
        [205, 787, 864, 18],
        [301, 694, 877, 31],
        [361, 641, 931, 41],
      ],
      true,
    )
    pair(
      [
        [607, 611, 683, 48, 113],
        [662, 622, 694, 36, 155],
        [734, 654, 789, 46, 242],
        [827, 777, 888, 34, 331],
        [881, 887, 948, 17, 405],
        [891, 930, 948, 5, 422],
      ],
      true,
      0.66,
      -356,
    )
    loft([
      [1135, 232, 243, 10, -221],
      [1171, 223, 285, 16, -198],
      [1255, 244, 314, 29, -65],
      [1322, 231, 305, 30, 56],
      [1455, 222, 273, 15, 201],
      [1503, 201, 219, 4, 236],
    ])
  } else if (n === 6) {
    loft(
      [
        [24, 681, 725, 25],
        [52, 557, 844, 134],
        [107, 472, 917, 235],
        [178, 409, 973, 303],
        [277, 348, 1025, 338],
        [359, 418, 1038, 278],
        [433, 729, 1030, 123],
        [485, 935, 984, 24],
      ],
      true,
    )
    for (let j = 0; j < 6; j++) {
      const z = (j - 2.5) * 57,
        x = (j - 2.5) * 45
      limb(
        [
          [679 + x, 259, z, 58],
          [715 + x, 429, z, 65],
          [661 + x, 649, z * 1.5, 80],
          [527 + x * 1.4, 862, z * 1.6, 68],
          [425 + x * 1.5, 1025, z * 1.9, 41],
          [293 + x * 1.6, 1224 - (j % 2) * 96, z * 2, 27],
          [206 + x * 1.4, 1348 - j * 12, z * 2.4, 2],
        ],
        j,
        0.92,
      )
    }
    for (let j = 0; j < 18; j++) {
      let t = j / 17,
        x = 402 + 582 * t,
        z = Math.sin(j * 2.41) * 246
      limb(
        [
          [x, 222 + t * 210, z, 10],
          [x - 6, 440 + t * 142, z * 1.12, 8],
          [x - 96, 609 + t * 154, z * 1.03, 6],
          [x - 258, 803 + t * 154, z * 1.22, 5],
          [x - 353, 1036 + 138 * Math.sin(j), z * 1.22, 4],
          [x - 422, 1198 + 178 * Math.sin(j), z, 1],
        ],
        j,
        0.89,
      )
    }
  } else {
    loft([
      [685, 265, 378, 72],
      [752, 182, 426, 148],
      [897, 145, 407, 149],
      [1000, 116, 422, 153],
      [1120, 158, 363, 119],
      [1180, 244, 301, 35],
    ])
    loft([
      [429, 483, 535, 26],
      [548, 420, 593, 97],
      [687, 349, 680, 158],
      [801, 249, 613, 196],
      [903, 287, 465, 130],
      [957, 339, 382, 49],
    ])
    const arms = [
      [
        [682, 451, -30, 82],
        [465, 489, -72, 77],
        [250, 332, -117, 40],
        [83, 336, -177, 28],
        [59, 302, -196, 22],
        [111, 285, -219, 15],
        [103, 300, -232, 5],
      ],
      [
        [698, 460, -84, 75],
        [503, 404, -154, 63],
        [442, 284, -228, 36],
        [485, 224, -264, 27],
        [519, 242, -286, 17],
        [497, 252, -300, 4],
      ],
      [
        [666, 550, -104, 87],
        [479, 605, -195, 64],
        [405, 602, -225, 46],
        [425, 552, -234, 30],
        [556, 548, -245, 18],
        [591, 598, -290, 3],
      ],
      [
        [770, 476, 85, 107],
        [637, 645, 180, 84],
        [476, 757, 230, 74],
        [302, 747, 302, 67],
        [158, 887, 368, 63],
        [74, 923, 391, 38],
        [46, 822, 412, 26],
        [91, 795, 421, 21],
        [109, 831, 430, 7],
      ],
      [
        [812, 449, 161, 103],
        [863, 653, 237, 82],
        [981, 869, 284, 71],
        [1162, 956, 342, 56],
        [1294, 893, 400, 47],
        [1254, 776, 459, 44],
        [1177, 781, 474, 28],
        [1180, 834, 486, 20],
        [1223, 830, 496, 6],
      ],
      [
        [859, 411, 66, 82],
        [985, 615, 87, 66],
        [1199, 651, 131, 70],
        [1347, 603, 217, 54],
        [1377, 492, 259, 48],
        [1295, 447, 272, 36],
        [1258, 507, 281, 25],
        [1309, 521, 296, 15],
        [1296, 497, 308, 6],
      ],
      [
        [863, 435, -10, 75],
        [1044, 546, -60, 52],
        [1143, 496, -128, 45],
        [1274, 341, -192, 43],
        [1392, 232, -232, 35],
        [1371, 150, -254, 28],
        [1328, 165, -263, 18],
        [1352, 176, -273, 5],
      ],
      [
        [747, 523, 52, 82],
        [672, 672, 58, 65],
        [572, 758, 83, 53],
        [466, 779, 117, 42],
        [394, 745, 130, 18],
        [363, 744, 167, 5],
      ],
    ]
    arms.forEach((arm, i) => limb(arm, i * 1.68, 0.92))
  }
  return (t: number) => {
    time.value = t
    root.position.y = Math.sin(t * 1.18) * 0.029
    root.rotation.z = 0.014 * Math.sin(t * 0.88)
  }
}
