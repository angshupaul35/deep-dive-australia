import * as T from 'three'

// Dimensions are in the source photograph’s pixel space. Each component carries
// its own UVs so front and rear detail can sit on the same curved surface.
export function equipment(root: T.Group, photos: T.Texture[], id: number) {
  const [w, h] = [
    [1100, 1600],
    [1536, 1152],
    [1536, 1152],
    [1500, 1125],
    [1536, 1152],
    [1500, 1125],
    [1536, 1152],
    [960, 1630],
  ][id]
  const [cx, cy, scale] = [
    [550, 800, 800],
    [768, 576, 735],
    [770, 580, 538],
    [742, 560, 755],
    [768, 575, 737],
    [752, 567, 600],
    [764, 580, 690],
    [480, 813, 852],
  ][id]
  const vec = (x, y, z) => new T.Vector3(x, -y, z)
  const black = 0x202329,
    rubber = 0x33373c,
    silver = 0xb4bac0,
    gold = 0xe7ba2b
  function put(g: T.BufferGeometry, c = black, detail = 0, rear = false) {
    const p = g.attributes.position,
      uv = [],
      back = []
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = -p.getY(i)
      uv.push(x / w, 1 - y / h)
      let u = 1 - x / w,
        v = y / h
      if (id === 0) v = 0.019 + 0.956 * v
      if (id === 2) {
        u = 0.502 + (0.5 - x / w) * 1.14
        v = (y - 110) / 942
      }
      if (id === 3) {
        u = 1 - x / w
        v = (y - 110) / h
      }
      if (id === 5) {
        u = (1180 - x) / w
        v = (y - 18) / h
      }
      back.push(u, 1 - v)
    }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('reverseUV', new T.Float32BufferAttribute(back, 2))
    g.translate(-cx, cy, 0)
    g.scale(1 / scale, 1 / scale, 1 / scale)
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        front: { value: photos[0] },
        back: { value: photos[1] || photos[0] },
        base: { value: new T.Color(c) },
        detail: { value: detail },
        reverse: { value: rear ? 1 : 0 },
        metal: { value: c === silver ? 1 : 0 },
      },
      vertexShader: `
    attribute vec2 reverseUV;
    varying vec2 a,b;
    varying vec3 N;
    varying float side;
    void main(){
     a=uv;b=reverseUV;N=normalMatrix*normal;side=normal.z;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec2 a,b;
    varying vec3 N;
    varying float side;
    uniform vec3 base;
    uniform sampler2D front,back;
    uniform float detail,reverse,metal;
    void main(){
      vec3 n=normalize(N);
      if(n.z<0.) n=-n;
      vec4 tex=texture2D(front,a);
      float f=smoothstep(-.04,.33,side);
      if(side<0.&&reverse>.5){tex=texture2D(back,b);f=smoothstep(.0,.34,-side);}
      vec3 col=mix(base,tex.rgb,tex.a*detail*f);
      vec3 light=normalize(vec3(-.45,.8,.65));
      float key=max(dot(n,light),0.);
      float rim=pow(1.-n.z,3.);
      float shine=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),46.);
      col=col*(.61+.59*key)+vec3(.12,.23,.3)*rim+vec3(.067+.29*metal)*shine;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
    })
    root.add(new T.Mesh(g, material))
  }
  function tube(points: number[][], r: number, c = black, detail = 0) {
    put(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map(([x, y, z]) => vec(x, y, z))),
        64,
        r,
        16,
        false,
      ),
      c,
      detail,
    )
  }
  function disc(
    x,
    y,
    z,
    r,
    depth,
    c,
    detail = 0,
    rear = false,
    axis = 'z',
    stretch = 1,
  ) {
    const g = new T.CylinderGeometry(r, r, depth, 64)
    if (axis === 'z') g.rotateX(Math.PI / 2).scale(1, stretch, 1)
    if (axis === 'x') g.rotateZ(Math.PI / 2)
    put(g.translate(x, -y, z), c, detail, rear)
  }
  // Rounded, tapered sections. Optional offsets describe a curved centre line.
  function sections(
    rows: number[][],
    c = black,
    d = 1,
    rear = false,
    power = 1,
  ) {
    const verts = [],
      faces = [],
      count = 56
    const shape = (t) => Math.sign(t) * Math.pow(Math.abs(t), power)
    rows.forEach(([x, y, r, depth, z = 0], i) => {
      for (let j = 0; j < count; j++) {
        const a = (2 * Math.PI * j) / count
        verts.push(
          x + r * shape(Math.cos(a)),
          -y,
          z + depth * shape(Math.sin(a)),
        )
        if (!i) continue
        const k = i * count + j,
          l = i * count + ((j + 1) % count)
        faces.push(k - count, l - count, k, k, l - count, l)
      }
    })
    for (let j = 1; j < count - 1; j++) {
      const o = (rows.length - 1) * count
      faces.push(0, j + 1, j, o, o + j, o + j + 1)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    g.setIndex(faces)
    g.computeVertexNormals()
    put(g, c, d, rear)
  }
  if (id === 0) {
    sections(
      [
        [553, 266, 57, 57],
        [553, 317, 70, 70],
        [553, 348, 122, 122],
        [553, 389, 168, 168],
        [553, 440, 201, 201],
        [553, 495, 220, 220],
        [553, 1295, 220, 220],
        [553, 1320, 216, 216],
      ],
      silver,
      1,
      true,
    )
    sections(
      [
        [553, 1293, 229, 229],
        [553, 1307, 232, 232],
        [553, 1512, 230, 230],
        [553, 1544, 208, 208],
      ],
      black,
      0.88,
      true,
    )
    for (let a = 0; a < 8; a++) {
      let x = 553 + 227 * Math.cos((a * Math.PI) / 4),
        z = 227 * Math.sin((a * Math.PI) / 4)
      tube(
        [
          [x, 1410, z],
          [x, 1475, z],
          [x, 1546, z],
        ],
        13,
      )
    }
    disc(555, 187, 0, 48, 167, silver, 1, true, 'y')
    disc(554, 182, 0, 36, 204, silver, 1, true, 'x')
    disc(552, 110, 0, 50, 91, silver, 1, true)
    disc(552, 110, 49, 37, 10, black, 1)
    disc(552, 110, 56, 22, 6, 0xb08853, 1)
    disc(428, 180, 0, 60, 127, black, 0.85, true, 'x')
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6
      disc(
        429,
        180 + 59 * Math.sin(a),
        59 * Math.cos(a),
        6,
        112,
        rubber,
        0,
        false,
        'x',
      )
    }
  } else if (id === 1) {
    disc(760, 375, 0, 79, 358, silver, 1, false, 'y')
    for (const [y, r, h] of [
      [222, 55, 82],
      [293, 89, 49],
      [397, 84, 41],
      [517, 82, 63],
    ])
      disc(760, y, 0, r, h, black, 1, false, 'y')
    const hoses = [
      [
        [715, 372, -38],
        [475, 335, -52],
        [209, 448, -44],
        [219, 542, -13],
        [427, 585, 8],
        [694, 440, 56],
      ],
      [
        [691, 398, 0],
        [365, 462, 32],
        [170, 597, 42],
        [225, 711, 64],
        [429, 787, 88],
      ],
      [
        [817, 400, -27],
        [1169, 405, -73],
        [1210, 362, -60],
        [1149, 285, -10],
      ],
      [
        [820, 450, 0],
        [980, 480, 18],
        [1142, 500, 33],
        [1258, 492, 48],
      ],
      [
        [992, 793, 111],
        [810, 715, 112],
        [823, 618, 124],
        [1046, 568, 123],
        [1350, 654, 85],
        [1341, 815, 60],
      ],
    ]
    hoses.forEach((pts, i) =>
      tube(pts, i === 4 ? 24 : 21, i === 4 ? gold : black, 0.67),
    )
    for (const [x, y, z, c] of [
      [523, 815, 119, black],
      [1074, 814, 145, gold],
      [1267, 493, 56, black],
    ]) {
      const r = x > 1200 ? 69 : 126
      disc(x, y, z, r, 117, c, 1)
      disc(x, y, z + 61, r * 0.86, 12, black, 1)
      if (x < 1200) {
        tube(
          [
            [x, y - 84, z - 40],
            [x, y - 151, z - 76],
            [x + 76, y - 163, z - 97],
          ],
          44,
          rubber,
          0.7,
        )
        disc(x + 126, y, z, 45, 80, black, 1, false, 'x')
      }
    }
  } else if (id === 2) {
    sections(
      [
        [802, 183, 129, 65, -151],
        [802, 241, 184, 73, -148],
        [797, 549, 185, 78, -152],
        [782, 745, 232, 86, -150],
        [770, 916, 259, 90, -145],
      ],
      black,
      0.97,
      true,
      0.55,
    )
    for (const s of [-1, 1]) {
      const x = 771 + s * 253
      sections(
        [
          [x, 615, 73, 103],
          [x, 681, 113, 185],
          [x, 898, 111, 196],
          [x, 948, 84, 176],
        ],
        rubber,
        1,
        true,
        0.42,
      )
      const a = 751 + s * 183
      sections(
        [
          [a, 165, 52, 118, -38],
          [a, 204, 73, 172, -21],
          [a, 293, 60, 79, 121],
          [a - 46, 475, 59, 64, 171],
          [a - 40, 674, 44, 40, 173],
        ],
        black,
        1,
        true,
        0.54,
      )
      tube(
        [
          [a - 32, 212, -104],
          [a - 3, 157, 5],
          [a, 208, 146],
          [a - 42, 428, 202],
          [a - 41, 643, 210],
        ],
        38,
        black,
        0.85,
      )
      disc(x - 40, 832, 205, 38, 31, black, 1)
    }
    sections(
      [
        [673, 767, 206, 42, 186],
        [673, 878, 216, 43, 186],
      ],
      rubber,
      0.94,
      false,
      0.39,
    )
    sections(
      [
        [700, 394, 139, 19, 191],
        [700, 441, 139, 19, 191],
      ],
      black,
      1,
      false,
      0.35,
    )
    tube(
      [
        [1060, 215, -103],
        [995, 154, 15],
        [924, 248, 203],
        [868, 431, 246],
        [836, 606, 276],
      ],
      25,
      black,
      0.96,
    )
    disc(831, 605, 265, 44, 102, black, 1, false, 'y')
  } else if (id === 3) {
    tube(
      [
        [96, 461, 13],
        [168, 326, -200],
        [450, 229, -458],
        [1014, 193, -467],
        [1392, 303, -308],
        [1336, 529, -96],
        [993, 651, 15],
      ],
      54,
      black,
      0.6,
    )
    for (const [x, y, r] of [
      [274, 528, 222],
      [814, 628, 224],
    ]) {
      disc(x, y, 13, r, 201, black, 1, false, 'z', 1.18)
      disc(x, y, 116, r * 0.88, 33, 0x354147, 1, false, 'z', 1.17)
      const rim = new T.TorusGeometry(r, 23, 16, 72)
        .scale(1, 1.18, 1)
        .translate(x, -y, 120)
      put(rim, rubber, 0.82)
    }
    sections(
      [
        [525, 379, 128, 77, 69],
        [533, 532, 52, 83, 98],
        [526, 766, 146, 144, 138],
        [519, 886, 118, 99, 172],
      ],
      black,
      0.95,
      true,
      0.76,
    )
    tube(
      [
        [384, 378, 82],
        [500, 414, 85],
        [641, 437, 76],
      ],
      45,
      black,
      0.95,
    )
  } else if (id === 4) {
    for (const [x, y, end, bottom, z] of [
      [814, 282, 312, 817, -98],
      [1208, 356, 864, 955, 83],
    ]) {
      sections(
        [
          [x, y, 134, 59, z],
          [x - 47, y + 85, 147, 89, z],
          [x - 166, y + 225, 149, 56, z],
          [end + 62, bottom - 87, 170, 14, z],
          [end, bottom, 147, 13, z],
        ],
        rubber,
        0.96,
        false,
        0.55,
      )
      tube(
        [
          [x - 115, y + 36, z],
          [x - 16, y - 115, z - 57],
          [x + 68, y - 113, z - 53],
          [x + 129, y + 26, z],
        ],
        21,
        black,
        0.77,
      )
      for (const s of [-1, 1])
        tube(
          [
            [x + s * 114, y + 52, z + 17],
            [x - 157 + s * 135, y + 217, z + 21],
            [end + s * 139, bottom - 5, z + 12],
          ],
          13,
          black,
          0.5,
        )
      disc(x, y + 17, z + 40, 64, 10, 0x111419, 0.5, false, 'z', 0.56)
    }
  } else if (id === 5) {
    // A curved strap returns behind the case, leaving an open wrist loop.
    const band = []
    for (let i = 0; i <= 80; i++) {
      const a = 0.54 + ((Math.PI * 2 - 1.08) * i) / 80
      const x = 810 - 266 * Math.cos(a),
        y = 569 - 443 * Math.sin(a),
        z = -70 - 242 * (1 - Math.cos(a))
      band.push([x, y, 151, 38, z])
    }
    sections(band, black, 0.87, false, 0.34)
    disc(594, 558, -40, 309, 184, rubber, 0.97, true, 'z', 1.1)
    disc(594, 558, 55, 301, 28, silver, 1, false, 'z', 1.11)
    disc(594, 558, 72, 252, 18, black, 1, false, 'z', 1.1)
    for (const s of [1])
      for (const y of [393, 737])
        disc(593 + 278 * s, y, -23, 31, 54, silver, 0.9, false, 'x')
  } else if (id === 6) {
    const lamp = (along, r, d, c, detail = 1) => {
      const axis = new T.Vector3(0.88, 0.25, -0.56).normalize()
      const g = new T.CylinderGeometry(r, r, d, 64)
      g.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis),
      )
      const centre = vec(340, 686, 295).addScaledVector(axis, along)
      put(g.translate(...centre.toArray()), c, detail)
    }
    lamp(595, 123, 884, black)
    lamp(171, 200, 322, black)
    lamp(7, 194, 15, rubber)
    lamp(-3, 158, 11, silver)
    for (let j = 0; j < 5; j++)
      lamp(166 + j * 47, 206 - j * 9, 18, rubber, 0.76)
    lamp(980, 139, 62, black)
    tube(
      [
        [1170, 460, -205],
        [1368, 615, -64],
        [1226, 765, 34],
        [897, 862, 82],
        [902, 803, 87],
        [1230, 726, 21],
        [1374, 632, -15],
      ],
      14,
      black,
      0.87,
    )
  } else {
    sections(
      [
        [480, 24, 74, 79],
        [480, 64, 101, 84],
        [480, 136, 256, 127],
        [480, 238, 212, 145],
        [480, 431, 168, 114],
        [480, 563, 172, 123],
        [480, 691, 203, 132],
        [480, 795, 201, 136],
        [480, 841, 133, 94],
      ],
      black,
      1,
      false,
      0.81,
    )
    disc(480, 24, 0, 69, 5, 0x0d1012, 0, false, 'y')
    for (const s of [-1, 1]) {
      const x = (v: number) => 480 + s * v
      sections(
        [
          [x(205), 122, 22, 32],
          [x(233), 157, 65, 68],
          [x(250), 220, 80, 85],
          [x(278), 354, 65, 62],
          [x(299), 425, 57, 60],
          [x(315), 525, 62, 60],
          [x(347), 710, 39, 43],
          [x(347), 747, 38, 40],
        ],
        0x747577,
        0.99,
      )
      sections(
        [
          [x(98), 711, 106, 117],
          [x(111), 853, 112, 111],
          [x(124), 1010, 90, 96],
          [x(129), 1148, 74, 75],
          [x(142), 1284, 81, 82],
          [x(148), 1425, 61, 60],
          [x(159), 1561, 42, 44],
          [x(159), 1611, 42, 44],
        ],
        black,
        1,
      )
    }
  }
}
