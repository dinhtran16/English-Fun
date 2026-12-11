/**
 * Builds the mascot models in public/models/: mascot.glb (a round owl reading a book) and
 * mascot-<topic>.glb, the same owl with an item for each topic (chef's hat, graduation cap...).
 * Run: node scripts/make-mascot.mjs [topic ...]
 * Materials named "Accent" are recolored by the app to the selected topic's color.
 * Animations: "Idle" (loops) and "Hop" (played once to celebrate).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

// GLTFExporter reads Blobs with FileReader, which Node lacks.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = buf
      this.onloadend?.()
    })
  }
}

const mat = (name, color, roughness = 0.55, metalness = 0) => {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness })
  m.name = name
  return m
}
const M = {
  accent: mat('Accent', '#4f46e5'),
  belly: mat('Belly', '#fff7e6'),
  dark: mat('Eye', '#1f2333', 0.3),
  white: mat('Shine', '#ffffff', 0.2),
  beak: mat('Beak', '#f59e0b'),
  pages: mat('Pages', '#ffffff', 0.8),
  cloth: mat('Cloth', '#ffffff', 0.9),
  gold: mat('Gold', '#f2b705', 0.3, 0.6),
  red: mat('Red', '#e5484d', 0.45),
  cyan: mat('Cyan', '#22c3e6', 0.2),
  green: mat('Leaf', '#3fae5a', 0.6),
  brown: mat('Wood', '#9a6a3f', 0.7),
  straw: mat('Straw', '#e9c46a', 0.8),
  pink: mat('Pink', '#ff6b9a', 0.4),
  chick: mat('Chick', '#ffd43b', 0.6),
}

const q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)).toArray()

function mesh(parent, name, geo, m, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const o = new THREE.Mesh(geo, m)
  o.name = name
  o.position.set(...pos)
  o.rotation.set(...rot)
  o.scale.set(...scale)
  parent.add(o)
  return o
}
const sphere = (r, w = 20, h = 12) => new THREE.SphereGeometry(r, w, h)
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)
const cyl = (top, bottom, h, seg = 20) => new THREE.CylinderGeometry(top, bottom, h, seg)
const torus = (r, tube, arc = Math.PI * 2, seg = 32) => new THREE.TorusGeometry(r, tube, 8, seg, arc)

/** The owl itself. `tufts: false` for hats that would clash with the ear tufts. */
function buildOwl({ tufts = true } = {}) {
  const root = new THREE.Group()
  root.name = 'Mascot'
  const bird = new THREE.Group()
  bird.name = 'Bird'
  root.add(bird)

  mesh(bird, 'Body', sphere(1, 32, 20), M.accent, [0, 0, 0], [0, 0, 0], [1, 1.05, 0.92])
  mesh(bird, 'Belly', sphere(0.72, 28, 16), M.belly, [0, -0.18, 0.6], [0, 0, 0], [1, 1.05, 0.5])
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R'
    mesh(bird, `EyeWhite${k}`, sphere(0.27), M.white, [0.33 * s, 0.36, 0.78], [0, 0, 0], [1, 1.1, 0.6])
    mesh(bird, `Pupil${k}`, sphere(0.14, 16, 10), M.dark, [0.33 * s, 0.34, 0.93])
    mesh(bird, `Shine${k}`, sphere(0.045, 12, 8), M.white, [0.33 * s + 0.05, 0.4, 1.05])
    mesh(bird, `Wing${k}`, sphere(0.42), M.accent, [0.95 * s, -0.1, 0.1], [0, 0, 0.35 * s], [0.35, 0.8, 0.6])
    mesh(root, `Foot${k}`, sphere(0.17, 14, 8), M.beak, [0.35 * s, -1.02, 0.25], [0, 0, 0], [1.2, 0.45, 1.4])
    if (tufts) mesh(bird, `Tuft${k}`, new THREE.ConeGeometry(0.16, 0.42, 14), M.accent, [0.45 * s, 0.98, 0], [0, 0, -0.45 * s])
  }
  mesh(bird, 'Beak', new THREE.ConeGeometry(0.12, 0.28, 14), M.beak, [0, 0.14, 0.98], [Math.PI / 2 + 0.25, 0, 0])

  const book = new THREE.Group()
  book.name = 'Book'
  book.position.set(0, -0.42, 1.0)
  book.rotation.x = -0.55
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R'
    mesh(book, `Cover${k}`, box(0.62, 0.05, 0.78), M.accent, [0.3 * s, 0, 0], [0, 0, -0.18 * s])
    mesh(book, `Pages${k}`, box(0.56, 0.06, 0.7), M.pages, [0.29 * s, 0.045, 0], [0, 0, -0.18 * s])
  }
  bird.add(book)
  return { root, bird }
}

/** Round glasses over both eyes. */
function glasses(bird, frame = M.dark, lenses = null) {
  for (const s of [-1, 1]) {
    mesh(bird, `GlassRim${s}`, torus(0.25, 0.03), frame, [0.33 * s, 0.36, 0.99])
    if (lenses) mesh(bird, `Lens${s}`, cyl(0.24, 0.24, 0.02), lenses[s < 0 ? 0 : 1], [0.33 * s, 0.36, 1.0], [Math.PI / 2, 0, 0])
  }
  mesh(bird, 'GlassBridge', box(0.16, 0.03, 0.03), frame, [0, 0.4, 1.01])
}

/** A band around the top of the head. */
function headband(bird, m) {
  mesh(bird, 'Headband', torus(0.68, 0.07, Math.PI * 2, 40), m, [0, 0.76, 0], [Math.PI / 2, 0, 0], [1, 0.92, 1])
}

/** Each topic's extra item. Coordinates follow the owl above: head top at y≈1.05, front at z≈1. */
const ITEMS = {
  // Necktie and a briefcase
  work(bird, root) {
    mesh(bird, 'TieKnot', box(0.13, 0.1, 0.06), M.red, [0, -0.02, 0.97], [0.3, 0, 0])
    mesh(bird, 'Tie', new THREE.ConeGeometry(0.11, 0.32, 4), M.red, [0, -0.2, 0.96], [Math.PI + 0.3, Math.PI / 4, 0])
    const bag = new THREE.Group()
    bag.name = 'Briefcase'
    bag.position.set(1.12, -0.78, 0.35)
    bag.rotation.y = -0.5
    mesh(bag, 'CaseBody', box(0.5, 0.36, 0.16), M.brown)
    mesh(bag, 'CaseHandle', torus(0.08, 0.025, Math.PI), M.dark, [0, 0.18, 0])
    mesh(bag, 'CaseClasp', box(0.08, 0.05, 0.02), M.gold, [0, 0.08, 0.09])
    root.add(bag)
  },
  // Sun hat and a suitcase
  travel(bird, root) {
    const hat = new THREE.Group()
    hat.name = 'SunHat'
    hat.position.set(0, 0.95, 0)
    hat.rotation.set(-0.12, 0, 0.12)
    mesh(hat, 'Brim', cyl(0.82, 0.82, 0.04, 36), M.straw)
    mesh(hat, 'Crown', cyl(0.36, 0.44, 0.32, 28), M.straw, [0, 0.17, 0])
    mesh(hat, 'HatBand', cyl(0.445, 0.445, 0.09, 28), M.accent, [0, 0.07, 0])
    bird.add(hat)
    const sc = new THREE.Group()
    sc.name = 'Suitcase'
    sc.position.set(-1.15, -0.72, 0.3)
    sc.rotation.y = 0.5
    mesh(sc, 'SuitBody', box(0.42, 0.52, 0.2), M.accent)
    mesh(sc, 'SuitStripe', box(0.43, 0.08, 0.21), M.straw, [0, 0.05, 0])
    mesh(sc, 'SuitHandle', torus(0.08, 0.025, Math.PI), M.dark, [0, 0.26, 0])
    root.add(sc)
  },
  // Headphones
  technology(bird) {
    mesh(bird, 'HeadphoneBand', torus(1.04, 0.06, Math.PI, 40), M.dark, [0, 0.12, 0], [0, 0, 0])
    for (const s of [-1, 1]) {
      mesh(bird, `EarCup${s}`, cyl(0.24, 0.24, 0.16, 24), M.accent, [1.0 * s, 0.18, 0], [0, 0, Math.PI / 2])
      mesh(bird, `EarPad${s}`, cyl(0.2, 0.2, 0.06, 24), M.dark, [0.9 * s, 0.18, 0], [0, 0, Math.PI / 2])
    }
    mesh(bird, 'MicArm', cyl(0.025, 0.025, 0.55, 8), M.dark, [0.82, -0.05, 0.42], [0.9, 0, 0.5])
    mesh(bird, 'Mic', sphere(0.06, 12, 8), M.dark, [0.62, -0.2, 0.68])
  },
  // Sweatband with a red cross and a floating heart
  health(bird) {
    headband(bird, M.white)
    mesh(bird, 'CrossV', box(0.08, 0.22, 0.04), M.red, [0, 0.77, 0.66])
    mesh(bird, 'CrossH', box(0.22, 0.08, 0.04), M.red, [0, 0.77, 0.66])
    const heart = new THREE.Group()
    heart.name = 'Heart'
    heart.position.set(0.85, 1.05, 0.3)
    heart.rotation.z = -0.3
    mesh(heart, 'HeartL', sphere(0.11, 16, 10), M.red, [-0.07, 0, 0])
    mesh(heart, 'HeartR', sphere(0.11, 16, 10), M.red, [0.07, 0, 0])
    mesh(heart, 'HeartTip', new THREE.ConeGeometry(0.15, 0.2, 16), M.red, [0, -0.11, 0], [Math.PI, 0, 0])
    bird.add(heart)
  },
  // A mug of tea in one wing
  daily(bird) {
    const mug = new THREE.Group()
    mug.name = 'Mug'
    mug.position.set(1.08, -0.3, 0.45)
    mug.rotation.z = 0.15
    mesh(mug, 'MugBody', cyl(0.16, 0.15, 0.3, 24), M.cloth)
    mesh(mug, 'MugStripe', cyl(0.165, 0.16, 0.07, 24), M.accent, [0, 0.06, 0])
    mesh(mug, 'MugTea', cyl(0.14, 0.14, 0.02, 24), M.brown, [0, 0.14, 0])
    mesh(mug, 'MugHandle', torus(0.08, 0.025), M.cloth, [0.17, 0, 0])
    for (const [i, x] of [-0.05, 0.05].entries()) mesh(mug, `Steam${i}`, sphere(0.04, 10, 6), M.white, [x, 0.25 + i * 0.1, 0])
    bird.add(mug)
  },
  // Graduation cap and glasses
  education(bird) {
    const cap = new THREE.Group()
    cap.name = 'GradCap'
    cap.position.set(0, 0.98, 0)
    cap.rotation.set(-0.1, 0, 0.08)
    mesh(cap, 'CapBase', cyl(0.42, 0.46, 0.22, 28), M.dark)
    mesh(cap, 'Board', box(0.95, 0.05, 0.95), M.dark, [0, 0.13, 0], [0, Math.PI / 4, 0])
    mesh(cap, 'Button', sphere(0.05, 10, 6), M.accent, [0, 0.17, 0])
    mesh(cap, 'TasselCord', cyl(0.015, 0.015, 0.3, 6), M.accent, [0.5, 0.0, 0.18])
    mesh(cap, 'Tassel', cyl(0.04, 0.07, 0.14, 10), M.accent, [0.5, -0.18, 0.18])
    bird.add(cap)
    glasses(bird)
  },
  // Chef's hat
  food(bird) {
    const hat = new THREE.Group()
    hat.name = 'ChefHat'
    hat.position.set(0, 0.92, 0)
    hat.rotation.z = 0.08
    mesh(hat, 'HatBand', cyl(0.42, 0.45, 0.3, 28), M.cloth, [0, 0.12, 0])
    for (const [i, [x, z]] of [[0, 0], [0.25, 0.1], [-0.25, 0.1], [0.15, -0.22], [-0.15, -0.22]].entries()) {
      mesh(hat, `Puff${i}`, sphere(0.28, 18, 12), M.cloth, [x, 0.42, z])
    }
    bird.add(hat)
    mesh(bird, 'Spoon', cyl(0.03, 0.03, 0.6, 8), M.brown, [-1.05, -0.15, 0.45], [0.3, 0, 0.35])
    mesh(bird, 'SpoonHead', sphere(0.09, 12, 8), M.brown, [-1.15, 0.13, 0.55], [0, 0, 0], [1, 1.3, 0.5])
  },
  // Two shopping bags
  shopping(bird, root) {
    const bags = [
      ['BagA', 1.12, M.accent, 0],
      ['BagB', -1.12, M.straw, 1],
    ]
    for (const [name, x, m, i] of bags) {
      const bag = new THREE.Group()
      bag.name = name
      bag.position.set(x, -0.72, 0.35)
      bag.rotation.y = x > 0 ? -0.5 : 0.5
      mesh(bag, `${name}Body`, box(0.42, 0.48, 0.2), m)
      mesh(bag, `${name}Handle`, torus(0.11, 0.022, Math.PI), i ? M.accent : M.dark, [0, 0.24, 0])
      root.add(bag)
    }
  },
  // A baby chick next to the owl and a heart above
  family(bird, root) {
    const chick = new THREE.Group()
    chick.name = 'Chick'
    chick.position.set(-1.25, -0.78, 0.45)
    chick.rotation.y = 0.5
    mesh(chick, 'ChickBody', sphere(0.3, 20, 14), M.chick)
    for (const s of [-1, 1]) mesh(chick, `ChickEye${s}`, sphere(0.045, 10, 6), M.dark, [0.1 * s, 0.07, 0.26])
    mesh(chick, 'ChickBeak', new THREE.ConeGeometry(0.05, 0.1, 10), M.beak, [0, 0, 0.31], [Math.PI / 2, 0, 0])
    mesh(chick, 'ChickTuft', new THREE.ConeGeometry(0.05, 0.14, 10), M.chick, [0, 0.33, 0])
    root.add(chick)
    const heart = new THREE.Group()
    heart.name = 'Heart'
    heart.position.set(0, 1.45, 0)
    mesh(heart, 'HeartL', sphere(0.11, 16, 10), M.pink, [-0.07, 0, 0])
    mesh(heart, 'HeartR', sphere(0.11, 16, 10), M.pink, [0.07, 0, 0])
    mesh(heart, 'HeartTip', new THREE.ConeGeometry(0.15, 0.2, 16), M.pink, [0, -0.11, 0], [Math.PI, 0, 0])
    bird.add(heart)
  },
  // Headband, a trophy and a ball
  sports(bird, root) {
    headband(bird, M.red)
    const cup = new THREE.Group()
    cup.name = 'Trophy'
    cup.position.set(-1.12, -0.25, 0.45)
    cup.rotation.z = -0.15
    mesh(cup, 'TrophyCup', cyl(0.2, 0.1, 0.26, 24), M.gold, [0, 0.18, 0])
    for (const s of [-1, 1]) mesh(cup, `TrophyEar${s}`, torus(0.07, 0.02), M.gold, [0.2 * s, 0.2, 0])
    mesh(cup, 'TrophyStem', cyl(0.035, 0.035, 0.14, 10), M.gold, [0, -0.01, 0])
    mesh(cup, 'TrophyBase', box(0.22, 0.08, 0.16), M.dark, [0, -0.11, 0])
    bird.add(cup)
    const ball = new THREE.Group()
    ball.name = 'Ball'
    ball.position.set(1.15, -0.8, 0.45)
    mesh(ball, 'BallBody', sphere(0.25, 20, 14), M.white)
    for (const [i, p] of [[0, 0, 0.24], [0.2, 0.12, 0.08], [-0.2, 0.12, 0.08], [0, 0.24, -0.05]].entries()) {
      mesh(ball, `BallPatch${i}`, sphere(0.075, 10, 6), M.dark, p, [0, 0, 0], [1, 1, 0.5])
    }
    root.add(ball)
  },
  // 3D glasses and a music note
  entertainment(bird) {
    glasses(bird, M.white, [M.red, M.cyan])
    const note = new THREE.Group()
    note.name = 'MusicNote'
    note.position.set(0.95, 0.95, 0.2)
    note.rotation.z = -0.2
    mesh(note, 'NoteHead', sphere(0.11, 14, 10), M.accent, [0, 0, 0], [0, 0, 0.4], [1.3, 1, 0.8])
    mesh(note, 'NoteStem', cyl(0.025, 0.025, 0.45, 8), M.accent, [0.12, 0.22, 0])
    mesh(note, 'NoteFlag', box(0.16, 0.06, 0.03), M.accent, [0.19, 0.42, 0], [0, 0, -0.5])
    bird.add(note)
  },
  // A sprout on the head and a potted plant
  environment(bird, root) {
    mesh(bird, 'Stem', cyl(0.025, 0.03, 0.3, 8), M.green, [0, 1.15, 0])
    mesh(bird, 'LeafL', sphere(0.14, 14, 8), M.green, [-0.13, 1.32, 0], [0, 0, 0.6], [1.2, 0.45, 0.7])
    mesh(bird, 'LeafR', sphere(0.14, 14, 8), M.green, [0.13, 1.32, 0], [0, 0, -0.6], [1.2, 0.45, 0.7])
    const pot = new THREE.Group()
    pot.name = 'Plant'
    pot.position.set(1.15, -0.85, 0.4)
    mesh(pot, 'Pot', cyl(0.2, 0.15, 0.28, 20), M.accent)
    mesh(pot, 'Soil', cyl(0.18, 0.18, 0.02, 20), M.brown, [0, 0.14, 0])
    for (const [i, a] of [-0.6, 0, 0.6].entries()) {
      mesh(pot, `PlantLeaf${i}`, sphere(0.13, 12, 8), M.green, [Math.sin(a) * 0.12, 0.3 + (i === 1 ? 0.08 : 0), 0], [0, 0, -a], [0.6, 1.3, 0.5])
    }
    root.add(pot)
  },
  // A piggy bank and a stack of gold coins
  money(bird, root) {
    const pig = new THREE.Group()
    pig.name = 'PiggyBank'
    pig.position.set(1.15, -0.72, 0.4)
    pig.rotation.y = -0.6
    mesh(pig, 'PigBody', sphere(0.3, 20, 14), M.pink, [0, 0, 0], [0, 0, 0], [1.2, 1, 1])
    mesh(pig, 'PigSnout', cyl(0.1, 0.1, 0.08, 16), M.pink, [0, 0, 0.34], [Math.PI / 2, 0, 0])
    for (const s of [-1, 1]) {
      mesh(pig, `PigNostril${s}`, sphere(0.022, 8, 6), M.dark, [0.035 * s, 0, 0.385])
      mesh(pig, `PigEye${s}`, sphere(0.035, 10, 6), M.dark, [0.12 * s, 0.1, 0.27])
      mesh(pig, `PigEar${s}`, new THREE.ConeGeometry(0.07, 0.12, 10), M.pink, [0.14 * s, 0.27, 0.08], [0, 0, -0.4 * s])
    }
    for (const [i, [x, z]] of [[-0.18, -0.14], [0.18, -0.14], [-0.18, 0.14], [0.18, 0.14]].entries()) {
      mesh(pig, `PigLeg${i}`, cyl(0.05, 0.05, 0.12, 10), M.pink, [x, -0.28, z])
    }
    mesh(pig, 'PigSlot', box(0.16, 0.02, 0.04), M.dark, [0, 0.3, 0])
    mesh(pig, 'PigCoin', cyl(0.1, 0.1, 0.03, 20), M.gold, [0, 0.38, 0], [0, 0, Math.PI / 2])
    root.add(pig)
    const stack = new THREE.Group()
    stack.name = 'Coins'
    stack.position.set(-1.1, -0.28, 0.5)
    for (let i = 0; i < 4; i++) mesh(stack, `Coin${i}`, cyl(0.15, 0.15, 0.05, 24), M.gold, [(i % 2) * 0.02, i * 0.055, 0])
    bird.add(stack)
  },
  // Safety goggles, a flask of blue liquid and an atom above the head
  science(bird) {
    glasses(bird, M.accent, [M.cyan, M.cyan])
    const flask = new THREE.Group()
    flask.name = 'Flask'
    flask.position.set(1.1, -0.3, 0.45)
    flask.rotation.z = 0.2
    mesh(flask, 'FlaskBody', new THREE.ConeGeometry(0.22, 0.32, 24), M.white, [0, 0, 0])
    mesh(flask, 'FlaskLiquid', new THREE.ConeGeometry(0.2, 0.18, 24), M.cyan, [0, -0.07, 0])
    mesh(flask, 'FlaskNeck', cyl(0.06, 0.06, 0.18, 14), M.white, [0, 0.24, 0])
    mesh(flask, 'FlaskRim', torus(0.065, 0.02), M.white, [0, 0.33, 0], [Math.PI / 2, 0, 0])
    for (const [i, y] of [0.45, 0.58].entries()) mesh(flask, `Bubble${i}`, sphere(0.035 - i * 0.008, 10, 6), M.cyan, [0.02 * (i ? -1 : 1), y, 0])
    bird.add(flask)
    const atom = new THREE.Group()
    atom.name = 'Atom'
    atom.position.set(0, 1.32, 0)
    mesh(atom, 'Nucleus', sphere(0.09, 14, 10), M.red)
    for (const [i, rot] of [[Math.PI / 2, 0, 0], [Math.PI / 2, Math.PI / 3, 0], [Math.PI / 2, -Math.PI / 3, 0]].entries()) {
      const ring = new THREE.Group()
      ring.name = `Orbit${i}`
      ring.rotation.set(0, rot[1], 0)
      mesh(ring, `OrbitRing${i}`, torus(0.28, 0.018, Math.PI * 2, 40), M.accent, [0, 0, 0], [0.35, 0, 0], [1, 0.45, 1])
      mesh(ring, `Electron${i}`, sphere(0.035, 10, 6), M.cyan, [0.28, 0, 0])
      atom.add(ring)
    }
    bird.add(atom)
  },
}
const NO_TUFTS = new Set(['travel', 'education', 'food'])

function animations() {
  const idle = new THREE.AnimationClip('Idle', 2.4, [
    new THREE.VectorKeyframeTrack('Bird.position', [0, 1.2, 2.4], [0, 0, 0, 0, 0.06, 0, 0, 0, 0]),
    new THREE.QuaternionKeyframeTrack('Bird.quaternion', [0, 1.2, 2.4], [...q(0, 0, -0.04), ...q(0, 0, 0.04), ...q(0, 0, -0.04)]),
  ])
  const hop = new THREE.AnimationClip('Hop', 0.9, [
    new THREE.VectorKeyframeTrack('Mascot.position', [0, 0.12, 0.4, 0.7, 0.9], [0, 0, 0, 0, -0.08, 0, 0, 0.7, 0, 0, -0.05, 0, 0, 0, 0]),
    new THREE.VectorKeyframeTrack('Mascot.scale', [0, 0.12, 0.4, 0.7, 0.9], [1, 1, 1, 1.08, 0.9, 1.08, 0.95, 1.08, 0.95, 1.06, 0.92, 1.06, 1, 1, 1]),
    // One full turn in the air, in thirds so each step interpolates the right way round.
    new THREE.QuaternionKeyframeTrack('Mascot.quaternion', [0, 0.12, 0.31, 0.5, 0.7, 0.9], [
      ...q(0, 0, 0), ...q(0, 0, 0), ...q(0, (2 * Math.PI) / 3, 0), ...q(0, (4 * Math.PI) / 3, 0), ...q(0, 0, 0), ...q(0, 0, 0),
    ]),
    new THREE.QuaternionKeyframeTrack('WingL.quaternion', [0, 0.25, 0.45, 0.65, 0.9], [...q(0, 0, -0.35), ...q(0, 0, -1.1), ...q(0, 0, -0.35), ...q(0, 0, -1.1), ...q(0, 0, -0.35)]),
    new THREE.QuaternionKeyframeTrack('WingR.quaternion', [0, 0.25, 0.45, 0.65, 0.9], [...q(0, 0, 0.35), ...q(0, 0, 1.1), ...q(0, 0, 0.35), ...q(0, 0, 1.1), ...q(0, 0, 0.35)]),
  ])
  return [idle, hop]
}

function exportGlb(file, topic) {
  const { root, bird } = buildOwl({ tufts: !NO_TUFTS.has(topic) })
  if (topic) ITEMS[topic](bird, root)
  const scene = new THREE.Scene()
  scene.add(root)
  return new Promise((resolve, reject) =>
    new GLTFExporter().parse(
      scene,
      (glb) => {
        writeFileSync(file, Buffer.from(glb))
        console.log(`${file}: ${Math.round(glb.byteLength / 1024)} KB`)
        resolve()
      },
      reject,
      { binary: true, animations: animations() },
    ),
  )
}

// Pass topic ids to rebuild only those models (e.g. `node scripts/make-mascot.mjs money science`).
const only = process.argv.slice(2)
mkdirSync('public/models', { recursive: true })
if (!only.length) await exportGlb('public/models/mascot.glb', null)
for (const topic of only.length ? only : Object.keys(ITEMS)) await exportGlb(`public/models/mascot-${topic}.glb`, topic)
